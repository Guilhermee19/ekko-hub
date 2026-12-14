import { backend, type ModesSettings, type PanelSize } from '@/lib/ipc'
import { useSettings } from '@/stores/settings'
import { Segmented } from '@/ui/primitives'
import { GlowControls } from '../appearance/NotchLookField'
import { Field } from '../Field'

// Shared bits for the per-mode sections of "Modo de exibição". Every control applies live.

type ModeKey = 'dock' | 'orb' | 'taskbar' | 'hub' | 'voice'

export const useModes = () => useSettings((s) => s.settings.modes)

/** Merges into the freshest settings, so fast slider ticks never resurrect old values. */
export function patchModes(patch: Partial<ModesSettings>) {
  const modes = useSettings.getState().settings.modes
  void backend.setModes({ ...modes, ...patch })
}

export function patchMode<K extends ModeKey>(key: K, patch: Partial<ModesSettings[K]>) {
  const modes = useSettings.getState().settings.modes
  void backend.setModes({ ...modes, [key]: { ...modes[key], ...patch } })
}

export const SIZE_OPTIONS: { value: PanelSize; label: string }[] = [
  { value: 'compact', label: 'Compacto' },
  { value: 'normal', label: 'Normal' },
  { value: 'large', label: 'Grande' },
]

/** Popover shared by the tray icon, the bubble and the taskbar widget. */
export function PanelSizeField() {
  const panelSize = useModes().panelSize
  return (
    <Field
      title="Tamanho do painel"
      hint="O painel que abre ao clicar. É o mesmo na bandeja, na bolha e na barra de tarefas."
    >
      <Segmented
        value={panelSize}
        options={SIZE_OPTIONS}
        onChange={(size) => patchModes({ panelSize: size })}
      />
    </Field>
  )
}

/** The light and outline every notch-styled surface shares. */
export function GlowField() {
  return (
    <Field
      title="Brilho e contorno"
      hint="A luz de baixo e o contorno do Ekko. Valem para todos os modos."
    >
      <div className="flex flex-col gap-2.5">
        <GlowControls />
      </div>
    </Field>
  )
}
