import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import { AWAKE_CHANGED, type AwakeBackend, type AwakeState } from './awakeTypes'

export const tauriAwake: AwakeBackend = {
  awakeState: () => invoke('awake_state'),
  awakeStart: (minutes) => invoke('awake_start', { minutes }),
  awakeStop: () => invoke('awake_stop'),
  awakeSupported: () => invoke('awake_supported'),
  onAwakeChanged: (cb) => listen<AwakeState>(AWAKE_CHANGED, (e) => cb(e.payload)),
}
