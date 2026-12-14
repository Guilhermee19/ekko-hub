import type { Unlisten } from './types'
import { AWAKE_CHANGED, AWAKE_OFF, type AwakeBackend, type AwakeState } from './awakeTypes'

// Gallery stand-in: same state and expiry, no OS effect.

export function mockAwake(deps: {
  on: (event: string, cb: (payload: unknown) => void) => Promise<Unlisten>
  fire: (event: string, payload: unknown) => void
}): AwakeBackend {
  let state: AwakeState = AWAKE_OFF
  let timer: ReturnType<typeof setTimeout> | undefined
  const set = (next: AwakeState) => {
    clearTimeout(timer)
    state = next
    if (next.untilMs !== null) timer = setTimeout(() => set(AWAKE_OFF), next.untilMs - Date.now())
    deps.fire(AWAKE_CHANGED, state)
    return Promise.resolve(state)
  }
  return {
    awakeState: () => Promise.resolve(state),
    awakeStart: (minutes) =>
      set({ on: true, untilMs: minutes === null ? null : Date.now() + minutes * 60_000 }),
    awakeStop: () => set(AWAKE_OFF),
    awakeSupported: () => Promise.resolve(true),
    onAwakeChanged: (cb) => deps.on(AWAKE_CHANGED, (p) => cb(p as AwakeState)),
  }
}
