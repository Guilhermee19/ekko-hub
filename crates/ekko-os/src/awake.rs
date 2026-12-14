//! Keeps the PC and the display awake (SetThreadExecutionState).
//!
//! The request belongs to the calling thread and lasts until that thread clears it or
//! exits, so one long-lived thread must make every call.

/// True when the OS took the request. Off is always honored.
pub fn hold(on: bool) -> bool {
    #[cfg(windows)]
    {
        use windows::Win32::System::Power::{
            ES_CONTINUOUS, ES_DISPLAY_REQUIRED, ES_SYSTEM_REQUIRED, SetThreadExecutionState,
        };
        let flags = if on {
            ES_CONTINUOUS | ES_SYSTEM_REQUIRED | ES_DISPLAY_REQUIRED
        } else {
            ES_CONTINUOUS
        };
        // SAFETY: plain flag call; returns 0 on failure.
        let previous = unsafe { SetThreadExecutionState(flags) };
        !on || previous.0 != 0
    }
    #[cfg(not(windows))]
    {
        !on
    }
}

/// Whether this OS supports it at all.
pub const SUPPORTED: bool = cfg!(windows);
