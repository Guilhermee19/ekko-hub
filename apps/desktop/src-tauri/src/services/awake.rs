//! "Manter acordado": one long-lived thread owns the OS request (it belongs to the
//! thread that made it) and drops it when the time is up or the user turns it off.

use std::sync::Mutex;
use std::sync::mpsc::{self, RecvTimeoutError, Sender};
use std::thread;
use std::time::Duration;

use ekko_core::awake::Awake;
use ekko_integrations::now_ms;
use tauri::{AppHandle, Emitter, Manager};

/// `Awake` (camelCase) whenever it turns on, off or changes its end.
pub const AWAKE_CHANGED: &str = "ekko://awake/changed";
/// Nothing to wait for: look again now and then anyway.
const IDLE: Duration = Duration::from_secs(60);

pub struct AwakeService {
    state: Mutex<Awake>,
    wake: Mutex<Sender<()>>,
}

impl AwakeService {
    pub fn get(&self) -> Awake {
        *self.state.lock().expect("awake lock")
    }
}

pub fn spawn(app: &AppHandle) {
    let (tx, rx) = mpsc::channel();
    app.manage(AwakeService {
        state: Mutex::new(Awake::default()),
        wake: Mutex::new(tx),
    });
    let app = app.clone();
    thread::spawn(move || {
        let mut held = false;
        loop {
            let now = now_ms();
            let service = app.state::<AwakeService>();
            let mut state = service.get();
            if state.expired(now) {
                state = Awake::default();
                *service.state.lock().expect("awake lock") = state;
                let _ = app.emit(AWAKE_CHANGED, state);
            }
            let want = state.active(now);
            if want != held {
                held = ekko_os::awake::hold(want) && want;
                if want && !held {
                    eprintln!("[ekko] manter acordado: o Windows recusou o pedido");
                }
            }
            let wait = state.until_ms.filter(|_| want).map_or(IDLE, |until| {
                Duration::from_millis(u64::try_from(until - now).unwrap_or(0)).min(IDLE)
            });
            match rx.recv_timeout(wait) {
                Ok(()) | Err(RecvTimeoutError::Timeout) => {}
                Err(RecvTimeoutError::Disconnected) => {
                    ekko_os::awake::hold(false);
                    return;
                }
            }
        }
    });
}

/// `minutes: None` = until turned off; `on: false` lets the PC sleep again.
pub fn set(app: &AppHandle, on: bool, minutes: Option<u32>) -> Awake {
    let state = if on {
        Awake::start(now_ms(), minutes)
    } else {
        Awake::default()
    };
    let service = app.state::<AwakeService>();
    *service.state.lock().expect("awake lock") = state;
    let _ = service.wake.lock().expect("wake lock").send(());
    let _ = app.emit(AWAKE_CHANGED, state);
    state
}
