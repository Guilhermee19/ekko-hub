//! "Manter acordado" from the panel, the palette and the notch.

use ekko_core::awake::Awake;
use tauri::{AppHandle, State};

use crate::services::awake::{self, AwakeService};

#[tauri::command]
pub fn awake_state(state: State<'_, AwakeService>) -> Awake {
    state.get()
}

/// `minutes: None` = until turned off.
#[tauri::command]
pub fn awake_start(app: AppHandle, minutes: Option<u32>) -> Awake {
    awake::set(&app, true, minutes)
}

#[tauri::command]
pub fn awake_stop(app: AppHandle) -> Awake {
    awake::set(&app, false, None)
}

/// False on systems where Ekko can't hold the PC awake (only Windows for now).
#[tauri::command]
pub fn awake_supported() -> bool {
    ekko_os::awake::SUPPORTED
}
