import { Coffee } from 'lucide-react'
import { useNow } from '@/surfaces/shared/useNow'
import { awakeLabel } from './awake'
import { stopAwake, useAwake } from './store'

/** Room the chip takes in the pill (see notch/layout.ts). */
export const AWAKE_CHIP_W = 34

/** Coffee cup on the closed pill while the PC is kept awake; a click turns it off. */
export function AwakeChip() {
  const state = useAwake()
  const now = useNow(state.on && state.untilMs !== null, 30_000)
  if (!state.on) return null
  const label = `PC acordado, ${awakeLabel(state, now)}. Clique para deixar dormir`
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.stopPropagation()
        stopAwake()
      }}
      className="mr-2 grid size-6 shrink-0 place-items-center rounded-full bg-accent/15 text-accent transition-colors hover:bg-accent/25"
    >
      <Coffee className="size-3.5" aria-hidden />
    </button>
  )
}
