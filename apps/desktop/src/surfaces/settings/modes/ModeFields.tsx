import { backend, MODES_LIMITS as L } from '@/lib/ipc'
import { Button, Segmented } from '@/ui/primitives'
import { percent, SliderRow, ToggleRow } from '../appearance/controls'
import { NotchLookField } from '../appearance/NotchLookField'
import { PillFields } from '../appearance/PillFields'
import { Field } from '../Field'
import {
  AlertTimeField,
  NotchIdleField,
  NotchOpenField,
  NotchPositionField,
  NotchSizeField,
} from '../NotchFields'
import { GlowField, PanelSizeField, patchMode, useModes } from './controls'

// One block of fields per display mode (the dock has its own file).

export function NotchModeFields() {
  return (
    <>
      <NotchPositionField />
      <NotchOpenField />
      <NotchSizeField />
      <NotchIdleField />
      <NotchLookField />
      <PillFields />
      <AlertTimeField />
    </>
  )
}

export function OrbFields() {
  const orb = useModes().orb
  return (
    <>
      <Field title="Bolha" hint="O tamanho dela e o quanto some quando não tem nada acontecendo.">
        <div className="flex flex-col gap-2.5">
          <SliderRow
            label="Tamanho"
            value={orb.scale}
            min={L.orbScale[0]}
            max={L.orbScale[1]}
            step={0.05}
            format={percent}
            onChange={(scale) => patchMode('orb', { scale })}
          />
          <SliderRow
            label="Opacidade parada"
            value={orb.idleOpacity}
            min={L.orbIdleOpacity[0]}
            max={L.orbIdleOpacity[1]}
            step={0.05}
            format={percent}
            onChange={(idleOpacity) => patchMode('orb', { idleOpacity })}
          />
        </div>
      </Field>
      <Field title="Posição" hint="Arraste a bolha para onde quiser; ela lembra o lugar.">
        <Button variant="subtle" onClick={() => void backend.resetOrbPosition()}>
          Voltar para o canto
        </Button>
      </Field>
      <PanelSizeField />
      <GlowField />
    </>
  )
}

export function TaskbarFields() {
  const taskbar = useModes().taskbar
  return (
    <>
      <Field title="Widget" hint="O espaço que ele ocupa na barra do Windows e o que mostra.">
        <SliderRow
          label="Largura"
          value={taskbar.width}
          min={L.taskbarWidth[0]}
          max={L.taskbarWidth[1]}
          step={10}
          format={(v) => `${v} px`}
          onChange={(width) => patchMode('taskbar', { width })}
        />
        <div className="mt-2 max-w-md divide-y divide-border-soft">
          <ToggleRow
            label="Música tocando"
            hint="A capa e o nome da música tomam o lugar do Ekko."
            checked={taskbar.showMusic}
            onChange={(showMusic) => patchMode('taskbar', { showMusic })}
          />
          {taskbar.showMusic && (
            <ToggleRow
              label="Controles da música"
              hint="Voltar, tocar e avançar ao lado da música."
              checked={taskbar.showControls}
              onChange={(showControls) => patchMode('taskbar', { showControls })}
            />
          )}
        </div>
      </Field>
      <PanelSizeField />
      <GlowField />
    </>
  )
}

export function TrayFields() {
  return <PanelSizeField />
}

export function HubFields() {
  const hub = useModes().hub
  return (
    <>
      <Field title="Janela" hint="A Central é uma janela comum: dá para mover e redimensionar.">
        <div className="max-w-md divide-y divide-border-soft">
          <ToggleRow
            label="Rosto do Ekko"
            hint="O rosto grande à esquerda. Sem ele, o painel ocupa a janela toda."
            checked={hub.showFace}
            onChange={(showFace) => patchMode('hub', { showFace })}
          />
          <ToggleRow
            label="Sempre na frente"
            hint="Fica por cima das outras janelas."
            checked={hub.alwaysOnTop}
            onChange={(alwaysOnTop) => patchMode('hub', { alwaysOnTop })}
          />
        </div>
      </Field>
      <GlowField />
    </>
  )
}

export function VoiceFields() {
  const voice = useModes().voice
  return (
    <>
      <Field title="Posição" hint="Onde a cápsula aparece quando você chama o Ekko.">
        <Segmented
          value={voice.position}
          options={[
            { value: 'top', label: 'Em cima' },
            { value: 'bottom', label: 'Embaixo' },
          ]}
          onChange={(position) => patchMode('voice', { position })}
        />
      </Field>
      <Field title="Tempo na tela" hint="Quanto tempo a cápsula fica depois que o Ekko se cala.">
        <SliderRow
          label="Some depois de"
          value={voice.hideAfterSeconds}
          min={L.voiceHideAfterSeconds[0]}
          max={L.voiceHideAfterSeconds[1]}
          step={1}
          format={(v) => `${v} s`}
          onChange={(hideAfterSeconds) => patchMode('voice', { hideAfterSeconds })}
        />
      </Field>
    </>
  )
}
