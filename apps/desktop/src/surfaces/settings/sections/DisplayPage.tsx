import { DisplayModePicker } from '../DisplayModePicker'
import { Field } from '../Field'
import { ModeSettings } from '../modes/ModeSettings'
import { MonitorField } from '../NotchFields'
import { PageFrame } from './GeneralControls'

/** Where Ekko lives on the screen: the mode, the monitor and that mode's own options. */
export function DisplayPage() {
  return (
    <PageFrame
      title="Modo de exibição"
      subtitle="Onde o Ekko fica na sua tela e como cada modo se comporta. Tudo muda na hora, sem reiniciar."
    >
      <Field
        title="Modo"
        hint="Como ele aparece: no topo, na barra de tarefas, perto do relógio, flutuando ou de lado. As opções do modo escolhido ficam logo abaixo."
      >
        <DisplayModePicker />
      </Field>
      <MonitorField />
      <ModeSettings />
    </PageFrame>
  )
}
