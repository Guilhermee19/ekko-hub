import { create } from 'zustand'
import { AWAKE_OFF, backend, type AwakeState } from '@/lib/ipc'

// "Manter acordado": the backend owns it; every window mirrors the state.

interface AwakeStore extends AwakeState {
  supported: boolean
}

export const useAwake = create<AwakeStore>(() => ({ ...AWAKE_OFF, supported: true }))

const report = (err: unknown) => console.warn('[ekko] manter acordado', err)
const receive = (s: AwakeState) => useAwake.setState(s)

export function startAwake(minutes: number | null) {
  backend.awakeStart(minutes).then(receive, report)
}

export function stopAwake() {
  backend.awakeStop().then(receive, report)
}

backend.onAwakeChanged(receive).catch(report)
backend.awakeState().then(receive, report)
backend.awakeSupported().then((supported) => useAwake.setState({ supported }), report)
