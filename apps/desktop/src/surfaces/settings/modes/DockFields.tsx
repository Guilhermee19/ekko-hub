import { backend, MODES_LIMITS as L } from '@/lib/ipc'
import { useSettings } from '@/stores/settings'
import { Button, Segmented } from '@/ui/primitives'
import { percent, SliderRow } from '../appearance/controls'
import { Field } from '../Field'
import { GlowField, patchMode, SIZE_OPTIONS, useModes } from './controls'

const PRESETS = [
  { label: 'Topo', offset: 0.15 },
  { label: 'Meio', offset: 0.5 },
  { label: 'Base', offset: 0.85 },
]

const ms = (v: number) => (v === 0 ? 'sem' : `${v} ms`)

/** The side dock: edge, tab position, how it opens, panel width and the tab's look. */
export function DockFields() {
  const dock = useModes().dock
  const side = useSettings((s) => s.settings.dockSide)
  return (
    <>
      <Field title="Posição" hint="Em qual borda o dock fica e a altura da aba nela.">
        <div className="flex flex-col items-start gap-3">
          <Segmented
            value={side}
            options={[
              { value: 'left', label: 'Esquerda' },
              { value: 'right', label: 'Direita' },
            ]}
            onChange={(v) => void backend.setDockSide(v)}
          />
          <SliderRow
            label="Altura da aba"
            value={dock.offset}
            min={0}
            max={1}
            step={0.01}
            format={percent}
            onChange={(offset) => patchMode('dock', { offset })}
          />
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <Button
                key={p.label}
                variant="subtle"
                onClick={() => patchMode('dock', { offset: p.offset })}
              >
                {p.label}
              </Button>
            ))}
          </div>
        </div>
      </Field>
      <Field title="Como abrir" hint="Com o mouse em cima da aba, ou só quando você clicar nela.">
        <div className="flex flex-col items-start gap-3">
          <Segmented
            value={dock.openOn}
            options={[
              { value: 'hover', label: 'Passar o mouse' },
              { value: 'click', label: 'Clicar' },
            ]}
            onChange={(openOn) => patchMode('dock', { openOn })}
          />
          {dock.openOn === 'hover' && (
            <SliderRow
              label="Atraso do hover"
              value={dock.hoverDelayMs}
              min={0}
              max={800}
              step={20}
              format={(v) => `${v} ms`}
              onChange={(hoverDelayMs) => patchMode('dock', { hoverDelayMs })}
            />
          )}
          <SliderRow
            label="Animação de abrir"
            value={dock.openMs}
            min={0}
            max={1000}
            step={50}
            format={ms}
            onChange={(openMs) => patchMode('dock', { openMs })}
          />
        </div>
      </Field>
      <Field title="Tamanho do painel" hint="Largura do dock quando ele desliza para fora.">
        <Segmented
          value={dock.size}
          options={SIZE_OPTIONS}
          onChange={(size) => patchMode('dock', { size })}
        />
      </Field>
      <Field
        title="Em repouso"
        hint="Mínimo vira só uma linha fina na borda quando não tem nada acontecendo."
      >
        <Segmented
          value={dock.idle}
          options={[
            { value: 'tab', label: 'Aba' },
            { value: 'minimal', label: 'Mínimo' },
          ]}
          onChange={(idle) => patchMode('dock', { idle })}
        />
      </Field>
      <Field title="Tamanho da aba" hint="A aba com os olhos do Ekko, fechada na borda.">
        <SliderRow
          label="Tamanho"
          value={dock.tabScale}
          min={L.dockTabScale[0]}
          max={L.dockTabScale[1]}
          step={0.05}
          format={percent}
          onChange={(tabScale) => patchMode('dock', { tabScale })}
        />
      </Field>
      <GlowField />
    </>
  )
}
