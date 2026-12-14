import type { AwakeState } from '@/lib/ipc'

/** Choices in the card and the palette; null = until turned off. */
export const AWAKE_PRESETS: { minutes: number | null; label: string }[] = [
  { minutes: 30, label: '30 min' },
  { minutes: 60, label: '1 h' },
  { minutes: 120, label: '2 h' },
  { minutes: null, label: 'Até desligar' },
]

const hhmm = (ms: number) =>
  new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

/** "Desligado", "até você desligar", "mais 25 min", "até 15:30". */
export function awakeLabel(s: AwakeState, now: number): string {
  if (!s.on) return 'Desligado'
  if (s.untilMs === null) return 'até você desligar'
  const min = Math.max(1, Math.ceil((s.untilMs - now) / 60_000))
  return min < 60 ? `mais ${min} min` : `até ${hhmm(s.untilMs)}`
}
