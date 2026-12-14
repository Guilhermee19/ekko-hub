// Mirrors crates/ekko-core/src/awake.rs + services/awake.rs ("Manter acordado").

export const AWAKE_CHANGED = 'ekko://awake/changed'

export interface AwakeState {
  on: boolean
  /** When it turns itself off; null = until turned off. */
  untilMs: number | null
}

export const AWAKE_OFF: AwakeState = { on: false, untilMs: null }

type Unlisten = () => void

export interface AwakeBackend {
  awakeState(): Promise<AwakeState>
  /** Keeps the PC and the screen awake; `minutes: null` = until turned off. */
  awakeStart(minutes: number | null): Promise<AwakeState>
  awakeStop(): Promise<AwakeState>
  /** Only Windows for now. */
  awakeSupported(): Promise<boolean>
  onAwakeChanged(cb: (s: AwakeState) => void): Promise<Unlisten>
}
