import type { ComponentType } from 'react'
import type { DisplayMode } from '@/lib/ipc'
import { useSettings } from '@/stores/settings'
import { Group } from '../appearance/controls'
import { MODES } from '../DisplayModePicker'
import { DockFields } from './DockFields'
import {
  HubFields,
  NotchModeFields,
  OrbFields,
  TaskbarFields,
  TrayFields,
  VoiceFields,
} from './ModeFields'

const SECTIONS: Record<DisplayMode, { hint: string; Fields: ComponentType }> = {
  notch: {
    hint: 'Onde ele fica no topo, como abre, o visual dele fechado, o que aparece na pílula e os avisos.',
    Fields: NotchModeFields,
  },
  tray: { hint: 'O painel que abre ao clicar no ícone perto do relógio.', Fields: TrayFields },
  taskbar: {
    hint: 'O widget dentro da barra do Windows e o painel que ele abre.',
    Fields: TaskbarFields,
  },
  orb: { hint: 'A bolha flutuante e o painel que abre ao lado dela.', Fields: OrbFields },
  dock: { hint: 'A aba na borda da tela e o painel que desliza dela.', Fields: DockFields },
  hub: { hint: 'A janela grande, com o rosto do Ekko e o painel completo.', Fields: HubFields },
  'voice-only': {
    hint: 'A cápsula que aparece só quando você chama o Ekko.',
    Fields: VoiceFields,
  },
}

/** The options of the mode picked above; swaps as soon as the mode changes. */
export function ModeSettings() {
  const mode = useSettings((s) => s.settings.displayMode)
  const { hint, Fields } = SECTIONS[mode]
  const label = MODES.find((m) => m.id === mode)?.label ?? mode
  return (
    <Group key={mode} title={`Personalizar · ${label}`} hint={hint}>
      <Fields />
    </Group>
  )
}
