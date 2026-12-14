use ekko_core::ModesSettings;
use tauri::{AppHandle, Manager};

use super::settings::broadcast;
use crate::display;
use crate::state::AppState;

/// Dock, orb, taskbar, hub, voice and popover customization; the surface on screen
/// follows right away.
#[tauri::command]
pub fn set_modes(app: AppHandle, modes: ModesSettings) -> Result<(), String> {
    let settings = app
        .state::<AppState>()
        .update(|s| s.modes = modes.sanitized());
    broadcast(&app, &settings);
    display::refresh(&app).map_err(|e| e.to_string())
}

/// Sends the orb back to its default corner.
#[tauri::command]
pub fn reset_orb_position(app: AppHandle) -> Result<(), String> {
    let settings = app.state::<AppState>().update(|s| s.orb_position = None);
    broadcast(&app, &settings);
    display::refresh(&app).map_err(|e| e.to_string())
}
