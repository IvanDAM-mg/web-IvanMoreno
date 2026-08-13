'use client'

import { Reveal, SectionHeading } from '@/app/components/reveal'
import { AutomationWorkflow } from '@/app/components/automation-workflow'
import { TiltCard } from '@/app/components/tilt-card'
import { Workflow, Bot, Mail, Database, Clock, GitBranch } from 'lucide-react'

const automations = [
  {
    icon: Workflow,
    title: 'Workflows a medida',
    text: 'Conecto tus herramientas favoritas para que los datos fluyan solos entre ellas.',
  },
  {
    icon: Bot,
    title: 'Bots inteligentes',
    text: 'Bots de Telegram, Slack o Discord que responden y ejecutan tareas por ti.',
  },
  {
    icon: Mail,
    title: 'Emails automáticos',
    text: 'Secuencias y notificaciones que se disparan según eventos de tu negocio.',
  },
  {
    icon: Database,
    title: 'Scraping y ETL',
    text: 'Extraigo, transformo y cargo datos de forma programada y fiable.',
  },
  {
    icon: Clock,
    title: 'Tareas programadas',
    text: 'Cron jobs y procesos recurrentes que corren sin que tengas que pensar en ellos.',
  },
  {
    icon: GitBranch,
    title: 'CI/CD',
    text: 'Despliegues automáticos con tests para que publicar sea un clic.',
  },
]

export function Automations() {
  return (
    <section id="automatizaciones" className="relative py-28">
      <div className="pointer-events-none absolute inset-x-0 top-1/2 -z-0 mx-auto h-72 max-w-3xl -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]" />
      <div className="relative mx-auto max-w-6xl px-6">
        <SectionHeading
          eyebrow="Automatizaciones"
          title="Lo repetitivo se va, tus procesos siguen y tú ganas tiempo"
          description="Sistemas que ejecutan tareas, mueven datos y mantienen tu negocio en marcha sin que tú tengas que hacerlo."
        />
         <AutomationWorkflow />
      </div>
    </section>
  )
}
