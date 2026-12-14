//! Text in an image with the OCR built into Windows (Windows.Media.Ocr): offline, in
//! the languages of the user's Windows profile.

use std::path::Path;

#[derive(Debug, thiserror::Error)]
pub enum OcrError {
    #[error("ler texto de imagem só funciona no Windows")]
    Unsupported,
    #[error("nenhum idioma de reconhecimento de texto instalado no Windows")]
    NoLanguage,
    #[error("não deu para ler o texto: {0}")]
    Failed(String),
}

/// Lines of text found in the image (PNG, JPG, BMP…), one per line; empty = none.
pub fn read_text(path: &Path) -> Result<String, OcrError> {
    #[cfg(windows)]
    {
        win::read_text(path)
    }
    #[cfg(not(windows))]
    {
        let _ = path;
        Err(OcrError::Unsupported)
    }
}

/// Trims each line and drops the empty ones.
pub fn join_lines(lines: impl IntoIterator<Item = String>) -> String {
    lines
        .into_iter()
        .map(|l| l.trim().to_owned())
        .filter(|l| !l.is_empty())
        .collect::<Vec<_>>()
        .join("\n")
}

#[cfg(windows)]
mod win {
    use std::path::Path;

    use windows::Graphics::Imaging::{
        BitmapAlphaMode, BitmapDecoder, BitmapPixelFormat, BitmapTransform, ColorManagementMode,
        ExifOrientationMode,
    };
    use windows::Media::Ocr::OcrEngine;
    use windows::Storage::{FileAccessMode, StorageFile};
    use windows::core::HSTRING;

    use super::{OcrError, join_lines};

    fn failed(e: windows::core::Error) -> OcrError {
        OcrError::Failed(e.message())
    }

    pub fn read_text(path: &Path) -> Result<String, OcrError> {
        let engine =
            OcrEngine::TryCreateFromUserProfileLanguages().map_err(|_| OcrError::NoLanguage)?;
        // StorageFile wants an absolute path with backslashes.
        let path = path.to_string_lossy().replace('/', "\\");
        let file = StorageFile::GetFileFromPathAsync(&HSTRING::from(path))
            .and_then(|op| op.join())
            .map_err(failed)?;
        let stream = file
            .OpenAsync(FileAccessMode::Read)
            .and_then(|op| op.join())
            .map_err(failed)?;
        let decoder = BitmapDecoder::CreateAsync(&stream)
            .and_then(|op| op.join())
            .map_err(failed)?;

        // The engine refuses images bigger than its limit: scale those down.
        let (w, h) = (
            decoder.PixelWidth().map_err(failed)?,
            decoder.PixelHeight().map_err(failed)?,
        );
        let max = OcrEngine::MaxImageDimension().map_err(failed)?;
        let transform = BitmapTransform::new().map_err(failed)?;
        if w.max(h) > max {
            let scale = f64::from(max) / f64::from(w.max(h));
            transform
                .SetScaledWidth(((f64::from(w) * scale) as u32).max(1))
                .map_err(failed)?;
            transform
                .SetScaledHeight(((f64::from(h) * scale) as u32).max(1))
                .map_err(failed)?;
        }
        let bitmap = decoder
            .GetSoftwareBitmapTransformedAsync(
                BitmapPixelFormat::Bgra8,
                BitmapAlphaMode::Premultiplied,
                &transform,
                ExifOrientationMode::IgnoreExifOrientation,
                ColorManagementMode::DoNotColorManage,
            )
            .and_then(|op| op.join())
            .map_err(failed)?;

        let result = engine
            .RecognizeAsync(&bitmap)
            .and_then(|op| op.join())
            .map_err(failed)?;
        let lines = result.Lines().map_err(failed)?;
        let text = lines
            .into_iter()
            .filter_map(|line| line.Text().ok())
            .map(|t| t.to_string_lossy());
        Ok(join_lines(text))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn joins_trimmed_lines() {
        let lines = ["  Olá ", "", "mundo", "   "].map(String::from);
        assert_eq!(join_lines(lines), "Olá\nmundo");
        assert_eq!(join_lines(Vec::<String>::new()), "");
    }

    /// Needs Windows with an OCR language; run by hand with `--ignored`.
    #[test]
    #[ignore]
    #[cfg(windows)]
    fn reads_a_real_image() {
        let path = std::env::var("EKKO_OCR_SAMPLE").expect("EKKO_OCR_SAMPLE=caminho de um PNG");
        let text = read_text(Path::new(&path)).unwrap();
        eprintln!("{text}");
        assert!(!text.is_empty());
    }
}
