//! "Manter acordado": keeps the PC and the screen from sleeping for a while, or until
//! turned off. Not saved: a restart lets the PC sleep again.

use serde::Serialize;

const MINUTE_MS: i64 = 60_000;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Awake {
    pub on: bool,
    /// Unix ms when it turns itself off; None = until turned off.
    pub until_ms: Option<i64>,
}

impl Awake {
    /// One day at most for a timed hold.
    pub const MAX_MINUTES: u32 = 24 * 60;

    /// `minutes: None` = until turned off.
    pub fn start(now_ms: i64, minutes: Option<u32>) -> Self {
        Self {
            on: true,
            until_ms: minutes
                .map(|m| now_ms + i64::from(m.clamp(1, Self::MAX_MINUTES)) * MINUTE_MS),
        }
    }

    pub fn active(&self, now_ms: i64) -> bool {
        self.on && self.until_ms.is_none_or(|until| now_ms < until)
    }

    /// On, but its time is up.
    pub fn expired(&self, now_ms: i64) -> bool {
        self.on && !self.active(now_ms)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const NOW: i64 = 1_800_000_000_000;

    #[test]
    fn timed_hold_ends_by_itself() {
        let a = Awake::start(NOW, Some(30));
        assert_eq!(a.until_ms, Some(NOW + 30 * MINUTE_MS));
        assert!(a.active(NOW + 29 * MINUTE_MS));
        assert!(!a.active(NOW + 30 * MINUTE_MS));
        assert!(a.expired(NOW + 30 * MINUTE_MS));
    }

    #[test]
    fn open_hold_and_off() {
        let a = Awake::start(NOW, None);
        assert!(a.active(NOW + 1_000 * MINUTE_MS));
        assert!(!a.expired(NOW + 1_000 * MINUTE_MS));
        assert!(!Awake::default().active(NOW));
        assert!(!Awake::default().expired(NOW));
    }

    #[test]
    fn minutes_are_clamped_and_serialized() {
        assert_eq!(Awake::start(NOW, Some(0)).until_ms, Some(NOW + MINUTE_MS));
        let day = Awake::start(NOW, Some(99_999)).until_ms.unwrap();
        assert_eq!(day, NOW + 24 * 60 * MINUTE_MS);
        let json = serde_json::to_value(Awake::start(NOW, None)).unwrap();
        assert_eq!(json["on"], true);
        assert!(json["untilMs"].is_null());
    }
}
