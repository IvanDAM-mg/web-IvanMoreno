'use client'

import { motion } from 'framer-motion'
import { Reveal, SectionHeading } from '@/app/components/reveal'
import {
  Smartphone,
  LayoutTemplate,
  Server,
  Database,
  Wrench,
  Workflow,
} from 'lucide-react'

const CDN = 'https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons'

type Tech = { slug: string; name: string; invert?: boolean }

type Group = {
  label: string
  icon: typeof Smartphone
  items: Tech[]
}

const groups: Group[] = [
  {
    label: 'Móvil',
    icon: Smartphone,
    items: [
      { slug: 'flutter', name: 'Flutter' },
      { slug: 'dart', name: 'Dart' },
      { slug: 'kotlin', name: 'Kotlin' },
      { slug: 'android-studio', name: 'Android Studio' },
    ],
  },
  {
    label: 'Interfaz',
    icon: LayoutTemplate,
    items: [
      { slug: 'react', name: 'React' },
      { slug: 'nextjs', name: 'Next.js', invert: true },
      { slug: 'angular', name: 'Angular' },
      { slug: 'html5', name: 'HTML5' },
      { slug: 'css3', name: 'CSS3' },
      { slug: 'javascript', name: 'JavaScript' },
      { slug: 'typescript', name: 'TypeScript' },
      { slug: 'bootstrap', name: 'Bootstrap' },
    ],
  },
  {
    label: 'Backend',
    icon: Server,
    items: [
      { slug: 'spring-boot', name: 'Spring' },
      { slug: 'java', name: 'Java' },
      { slug: 'python', name: 'Python' },
      { slug: 'csharp', name: 'C#' },
    ],
  },
  {
    label: 'Base de datos',
    icon: Database,
    items: [
      { slug: 'postgresql', name: 'PostgreSQL' },
      { slug: 'mysql', name: 'MySQL' },
      { slug: 'odoo', name: 'Odoo' },
    ],
  },
  {
    label: 'Herramientas',
    icon: Wrench,
    items: [
      { slug: 'git', name: 'Git' },
      { slug: 'github', name: 'GitHub', invert: true },
      { slug: 'visual-studio-code', name: 'VS Code' },
      { slug: 'intellij-idea', name: 'IntelliJ IDEA' },
      { slug: 'postman', name: 'Postman' },
      { slug: 'netbeans', name: 'NetBeans' },
      { slug: 'unity', name: 'Unity' },
      { slug: 'gnome-terminal', name: 'Terminal' },
    ],
  },
  {
    label: 'Automatización',
    icon: Workflow,
    items: [{ slug: 'n8n', name: 'n8n' }],
  },
]

function LogoChip({ item, index }: { item: Tech; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      whileHover={{ y: -4 }}
      className="group flex flex-col items-center gap-2"
    >
      <div className="grid size-14 place-items-center rounded-2xl border border-border bg-secondary/60 p-3 transition-all duration-300 group-hover:border-primary/60 group-hover:bg-secondary group-hover:shadow-[0_8px_30px_-8px_var(--color-primary)]">
        <img
          src={`${CDN}/${item.slug}/default.svg`}
          alt={item.name}
          width={32}
          height={32}
          loading="lazy"
          className={`size-8 object-contain ${item.invert ? 'dark:invert' : ''}`}
        />
      </div>
      <span className="text-[11px] font-medium text-muted-foreground transition-colors group-hover:text-foreground">
        {item.name}
      </span>
    </motion.div>
  )
}

export function Technologies() {
  return (
    <section id="tecnologias" className="relative py-28">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          eyebrow="Tecnologías"
          title="Mi stack de trabajo"
          description="Mi stack de trabajo como desarrollador full stack."
        />

        <div className="overflow-hidden rounded-3xl border border-border bg-card/40">
          {groups.map((g, i) => (
            <Reveal key={g.label} delay={i * 0.06}>
              <div
                className={`flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:gap-8 ${
                  i !== groups.length - 1 ? 'border-b border-border' : ''
                }`}
              >
                <div className="flex items-center gap-3 sm:w-52 sm:shrink-0">
                  <span className="grid size-9 place-items-center rounded-lg bg-primary/15 text-primary">
                    <g.icon className="size-5" />
                  </span>
                  <h3 className="font-heading font-semibold">{g.label}</h3>
                </div>
                <div className="flex flex-wrap gap-4 sm:gap-6">
                  {g.items.map((item, idx) => (
                    <LogoChip key={item.slug} item={item} index={idx} />
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
