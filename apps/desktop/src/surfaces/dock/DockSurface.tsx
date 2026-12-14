import { useState } from 'react'
import { backend } from '@/lib/ipc'
import { cn } from '@/lib/cn'
import { useAssistant } from '@/stores/assistant'
import { useSettings } from '@/stores/settings'
import { useSeason } from '@/features/season/useSeason'
import { EkkoEyes } from '@/ui/EkkoEyes'
import { PanelShell } from '../panel/PanelShell'
import { useSystemHud } from '@/features/hud/useSystemHud'
import { EkkoBar } from '../shared/EkkoBar'
import {
  useEscape,
  useHitRect,
  useOverlayHover,
  useSummon,
  useWindowFocus,
} from '../shared/useOverlay'
import { useElementSize } from '../shared/useViewport'

const TAB = { w: 34, h: 96 }
/** "Mínimo": the tab shrinks to this line while nothing happens. */
const LINE_W = 6

/**
 * Edge dock: a small tab glued to the screen edge; hovering (or clicking, by setting)
 * slides the panel out. Window is a transparent full-height strip, so only the
 * tab/panel take the mouse. A click or summon keeps it open until blur or Esc.
 */
export function DockSurface() {
  const { ref, w: width, h: height } = useElementSize<HTMLDivElement>()
  const right = useSettings((s) => s.settings.dockSide === 'right')
  const dock = useSettings((s) => s.settings.modes.dock)
  const phase = useAssistant((s) => s.phase)
  const quiet = useAssistant((s) => s.phase === 'idle' && !s.activity && !s.toast)
  const { hovered, bind } = useOverlayHover({
    enterDelay: dock.hoverDelayMs,
    enabled: dock.openOn === 'hover',
  })
  const [held, setHeld] = useState(false)
  const open = hovered || held
  const season = useSeason()
  const toggleHeld = () => {
    setHeld((h) => !h)
    void backend.focusSelf()
  }

  const line = dock.idle === 'minimal' && quiet
  const tab = {
    w: line ? LINE_W : Math.round(TAB.w * dock.tabScale),
    h: Math.round(TAB.h * dock.tabScale),
  }
  const tabY = Math.round(Math.max(0, height - tab.h) * dock.offset)
  useHitRect(
    open
      ? { x: 0, y: 0, w: width, h: height }
      : { x: right ? width - tab.w : 0, y: tabY, w: tab.w, h: tab.h },
  )
  useSummon(toggleHeld)
  useSystemHud()
  useEscape(() => setHeld(false))
  useWindowFocus((focused) => !focused && setHeld(false))

  return (
    <div ref={ref} {...bind} className="no-select relative h-full w-full overflow-hidden">
      <button
        type="button"
        aria-label="Abrir o Ekko"
        onClick={toggleHeld}
        style={{ top: tabY, height: tab.h, width: tab.w }}
        data-season={season ?? undefined}
        className={cn(
          'ekko-glow absolute grid cursor-pointer place-items-center transition-[opacity,width]',
          right ? 'right-0 rounded-l-2xl' : 'left-0 rounded-r-2xl',
          open && 'opacity-0',
        )}
      >
        {!line && (
          <span style={{ zoom: dock.tabScale }}>
            <EkkoEyes phase={phase} className="h-3 w-[26px]" />
          </span>
        )}
      </button>
      <aside
        style={{ transitionDuration: `${dock.openMs}ms` }}
        className={cn(
          'ekko-shell absolute inset-y-2 flex w-[calc(100%-8px)] flex-col overflow-hidden',
          'transition-transform ease-out-soft',
          right ? 'right-0 rounded-r-none' : 'left-0 rounded-l-none',
          open ? 'translate-x-0' : right ? 'translate-x-full' : '-translate-x-full',
        )}
      >
        <EkkoBar className="border-b border-border-soft" />
        <PanelShell layout="compact" className="min-h-0 flex-1" />
      </aside>
    </div>
  )
}
