import { Coffee } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useNow } from '@/surfaces/shared/useNow'
import { AWAKE_PRESETS, awakeLabel } from './awake'
import { startAwake, stopAwake, useAwake } from './store'

/** Início card: keep the PC and the screen awake for a while, or until turned off. */
export function AwakeCard({ editing }: { editing: boolean }) {
  const state = useAwake()
  const now = useNow(state.on && state.untilMs !== null, 30_000)
  const chip =
    'rounded-full border px-2 py-0.5 text-[11px] transition-colors focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none'

  return (
    <div className="flex h-full min-w-0 flex-col gap-1.5 overflow-hidden rounded-xl border border-border-soft bg-surface p-3">
      <span className="flex min-w-0 items-center gap-1.5 text-muted">
        <Coffee className={cn('size-3.5 shrink-0', state.on && 'text-accent')} aria-hidden />
        <span className="label-hud truncate">Manter acordado</span>
      </span>
      <span className={cn('truncate text-[15px] font-semibold', state.on && 'text-accent')}>
        {state.on ? 'Ligado' : 'Desligado'}
      </span>
      {!state.supported ? (
        <span className="text-[11px] text-muted">Por enquanto só no Windows.</span>
      ) : state.on ? (
        <span className="flex min-w-0 items-center justify-between gap-2">
          <span className="truncate text-[11px] text-muted">{awakeLabel(state, now)}</span>
          <button
            type="button"
            disabled={editing}
            onClick={stopAwake}
            className={cn(chip, 'border-border-soft text-content hover:border-danger/50')}
          >
            Desligar
          </button>
        </span>
      ) : (
        <span className="flex flex-wrap gap-1">
          {AWAKE_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              disabled={editing}
              onClick={() => startAwake(p.minutes)}
              className={cn(
                chip,
                'border-border-soft text-muted hover:border-accent/40 hover:text-content',
              )}
            >
              {p.label}
            </button>
          ))}
        </span>
      )}
    </div>
  )
}
