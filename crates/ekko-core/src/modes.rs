//! Customization of every display mode but the notch (that one lives in `notch.rs`).

use serde::{Deserialize, Serialize};

use crate::notch::NotchOpen;

/// Size of the panel a mode opens: the dock's slide-out and the shared popover.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum PanelSize {
    Compact,
    #[default]
    Normal,
    Large,
}

impl PanelSize {
    /// Popover (tray, orb, taskbar), logical px.
    pub fn popover(self) -> (f64, f64) {
        match self {
            PanelSize::Compact => (360.0, 520.0),
            PanelSize::Normal => (400.0, 580.0),
            PanelSize::Large => (460.0, 660.0),
        }
    }

    /// Dock strip width, logical px (the height follows the work area).
    pub fn dock_width(self) -> f64 {
        match self {
            PanelSize::Compact => 340.0,
            PanelSize::Normal => 400.0,
            PanelSize::Large => 480.0,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum DockIdle {
    /// Tab with Ekko's eyes.
    #[default]
    Tab,
    /// Thin line on the edge; grows into the tab when something happens.
    Minimal,
}

#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct DockSettings {
    /// Tab center along the edge, as a fraction of the height (0.5 = middle).
    pub offset: f64,
    pub size: PanelSize,
    pub open_on: NotchOpen,
    pub hover_delay_ms: u32,
    /// Slide animation, ms.
    pub open_ms: u32,
    pub idle: DockIdle,
    /// Tab size multiplier.
    pub tab_scale: f64,
}

impl DockSettings {
    pub const MAX_HOVER_DELAY_MS: u32 = 1000;
    pub const MAX_OPEN_MS: u32 = 1000;
    pub const TAB_SCALE: (f64, f64) = (0.8, 1.5);

    pub fn sanitized(mut self) -> Self {
        self.offset = unit(self.offset, 0.5);
        self.hover_delay_ms = self.hover_delay_ms.min(Self::MAX_HOVER_DELAY_MS);
        self.open_ms = self.open_ms.min(Self::MAX_OPEN_MS);
        self.tab_scale = within(self.tab_scale, Self::TAB_SCALE, 1.0);
        self
    }
}

impl Default for DockSettings {
    fn default() -> Self {
        Self {
            offset: 0.5,
            size: PanelSize::default(),
            open_on: NotchOpen::default(),
            hover_delay_ms: 120,
            open_ms: 300,
            idle: DockIdle::default(),
            tab_scale: 1.0,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct OrbSettings {
    /// Bubble size multiplier (the window grows with it).
    pub scale: f64,
    /// Opacity while nothing happens and the mouse is away.
    pub idle_opacity: f64,
}

impl OrbSettings {
    pub const SCALE: (f64, f64) = (0.7, 1.5);
    pub const IDLE_OPACITY: (f64, f64) = (0.3, 1.0);
    /// Window side at scale 1, logical px.
    pub const WINDOW: f64 = 96.0;

    pub fn sanitized(mut self) -> Self {
        self.scale = within(self.scale, Self::SCALE, 1.0);
        self.idle_opacity = within(self.idle_opacity, Self::IDLE_OPACITY, 1.0);
        self
    }

    pub fn window(self) -> f64 {
        (Self::WINDOW * self.scale).round()
    }
}

impl Default for OrbSettings {
    fn default() -> Self {
        Self {
            scale: 1.0,
            idle_opacity: 1.0,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct TaskbarSettings {
    /// Widget width, logical px.
    pub width: u32,
    /// The song playing takes the widget over.
    pub show_music: bool,
    /// Previous / play / next next to the song.
    pub show_controls: bool,
}

impl TaskbarSettings {
    pub const WIDTH: (u32, u32) = (180, 420);

    pub fn sanitized(mut self) -> Self {
        self.width = self.width.clamp(Self::WIDTH.0, Self::WIDTH.1);
        self
    }
}

impl Default for TaskbarSettings {
    fn default() -> Self {
        Self {
            width: 280,
            show_music: true,
            show_controls: true,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct HubSettings {
    /// Ekko's big face on the left of the panel.
    pub show_face: bool,
    pub always_on_top: bool,
}

impl Default for HubSettings {
    fn default() -> Self {
        Self {
            show_face: true,
            always_on_top: false,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum VoicePosition {
    Top,
    #[default]
    Bottom,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct VoiceSettings {
    pub position: VoicePosition,
    /// How long the capsule stays after Ekko goes quiet.
    pub hide_after_seconds: u8,
}

impl VoiceSettings {
    pub const HIDE_AFTER_SECONDS: (u8, u8) = (2, 15);

    pub fn sanitized(mut self) -> Self {
        let (lo, hi) = Self::HIDE_AFTER_SECONDS;
        self.hide_after_seconds = self.hide_after_seconds.clamp(lo, hi);
        self
    }
}

impl Default for VoiceSettings {
    fn default() -> Self {
        Self {
            position: VoicePosition::default(),
            hide_after_seconds: 4,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct ModesSettings {
    pub dock: DockSettings,
    pub orb: OrbSettings,
    pub taskbar: TaskbarSettings,
    pub hub: HubSettings,
    pub voice: VoiceSettings,
    /// Popover opened from the tray icon, the orb and the taskbar widget.
    pub panel_size: PanelSize,
}

impl ModesSettings {
    /// Values coming from the UI are clamped so a bad file can't hide a surface.
    pub fn sanitized(mut self) -> Self {
        self.dock = self.dock.sanitized();
        self.orb = self.orb.sanitized();
        self.taskbar = self.taskbar.sanitized();
        self.voice = self.voice.sanitized();
        self
    }
}

fn unit(v: f64, fallback: f64) -> f64 {
    within(v, (0.0, 1.0), fallback)
}

fn within(v: f64, (lo, hi): (f64, f64), fallback: f64) -> f64 {
    if v.is_finite() {
        v.clamp(lo, hi)
    } else {
        fallback
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn sanitized_clamps_out_of_range_values() {
        let modes = ModesSettings {
            dock: DockSettings {
                offset: -2.0,
                hover_delay_ms: 99_999,
                open_ms: 99_999,
                tab_scale: f64::NAN,
                ..Default::default()
            },
            orb: OrbSettings {
                scale: 9.0,
                idle_opacity: 0.0,
            },
            taskbar: TaskbarSettings {
                width: 5,
                ..Default::default()
            },
            voice: VoiceSettings {
                hide_after_seconds: 200,
                ..Default::default()
            },
            ..Default::default()
        }
        .sanitized();
        assert_eq!(modes.dock.offset, 0.0);
        assert_eq!(modes.dock.hover_delay_ms, DockSettings::MAX_HOVER_DELAY_MS);
        assert_eq!(modes.dock.open_ms, DockSettings::MAX_OPEN_MS);
        assert_eq!(modes.dock.tab_scale, 1.0);
        assert_eq!(modes.orb.scale, OrbSettings::SCALE.1);
        assert_eq!(modes.orb.idle_opacity, OrbSettings::IDLE_OPACITY.0);
        assert_eq!(modes.taskbar.width, TaskbarSettings::WIDTH.0);
        assert_eq!(modes.voice.hide_after_seconds, 15);
    }

    #[test]
    fn defaults_survive_sanitizing() {
        assert_eq!(
            ModesSettings::default().sanitized(),
            ModesSettings::default()
        );
    }

    #[test]
    fn missing_fields_fall_back_to_defaults() {
        let parsed: ModesSettings =
            serde_json::from_str(r#"{"dock":{"size":"large"},"panelSize":"compact"}"#).unwrap();
        assert_eq!(parsed.dock.size, PanelSize::Large);
        assert_eq!(parsed.dock.hover_delay_ms, 120);
        assert_eq!(parsed.panel_size, PanelSize::Compact);
        assert_eq!(parsed.orb, OrbSettings::default());
    }

    #[test]
    fn orb_window_grows_with_the_scale() {
        let orb = OrbSettings {
            scale: 1.5,
            ..Default::default()
        };
        assert_eq!(orb.window(), 144.0);
        assert_eq!(OrbSettings::default().window(), OrbSettings::WINDOW);
    }
}
