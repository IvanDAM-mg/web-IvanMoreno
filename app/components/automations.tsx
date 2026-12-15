import { AutomationWorkflow } from '@/app/components/automation-workflow'

export function Automations() {
  return (
    <div className="rd">
      <section className="section" id="automatizaciones">
        <div className="sec-head rv">
          <p className="eyebrow">Automatizaciones</p>
          <h2>Lo repetitivo se va, tus procesos siguen y tú ganas tiempo</h2>
          <p>Sistemas que ejecutan tareas, mueven datos y mantienen tu negocio en marcha sin que tú tengas que hacerlo.</p>
        </div>

        <AutomationWorkflow />
      </section>
    </div>
  )
}