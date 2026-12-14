import { Coffee, Moon } from 'lucide-react'
import type { PaletteCommand } from '@/features/palette/catalog'
import { useAssistant } from '@/stores/assistant'
import { AWAKE_PRESETS } from './awake'
import { startAwake, stopAwake } from './store'

const KEYWORDS = ['acordado', 'cafe', 'dormir', 'suspender', 'tela', 'apagar', 'caffeine']
const toast = (text: string) => useAssistant.getState().set({ toast: text })

/** "Manter acordado" in the command palette. */
export function awakeCommands(): PaletteCommand[] {
  return [
    ...AWAKE_PRESETS.map((p): PaletteCommand => ({
      id: `awake-${p.minutes ?? 'on'}`,
      group: 'actions',
      label:
        p.minutes === null
          ? 'Manter o PC acordado até eu desligar'
          : `Manter o PC acordado por ${p.label}`,
      keywords: KEYWORDS,
      icon: Coffee,
      run: () => {
        startAwake(p.minutes)
        toast(p.minutes === null ? 'PC acordado até você desligar' : `PC acordado por ${p.label}`)
      },
    })),
    {
      id: 'awake-off',
      group: 'actions',
      label: 'Deixar o PC dormir de novo',
      keywords: KEYWORDS,
      icon: Moon,
      run: () => {
        stopAwake()
        toast('O PC pode dormir de novo')
      },
    },
  ]
}
