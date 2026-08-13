'use client'

import Image from 'next/image'
import { Reveal, SectionHeading } from '@/app/components/reveal'
import { TiltCard } from '@/app/components/tilt-card'
import { Rocket, Target, Puzzle } from 'lucide-react'

const values = [
  {
    icon: Rocket,
    title: 'Velocidad con Calidad',
    text: 'Desarrollo eficaz con buenas prácticas, tests y arquitectura clara y fácilmente escalable.',
  },
  {
    icon: Target,
    title: 'Automatización con Impacto',
    text: 'Integraciones, flujos y bots que eliminan trabajo manual y mejoran la eficiencia.',
  },
  {
    icon: Puzzle,
    title: 'Full-stack',
    text: 'Diseño, desarrollo y despliegue. Una solución completa de principio a fin.',
  },
]

export function About() {
  return (
    <section id="sobre-mi" className="relative py-28">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          eyebrow="Sobre mí"
          title=""
          description=""
        />
        <div className="grid gap-12 lg:grid-cols-2">
          <div className="flex justify-center items-center">
            <Reveal>
              <TiltCard className="mx-auto max-w-sm" intensity={8}>
                <div className="overflow-hidden rounded-2xl border border-border bg-card">
                  <Image
                    src="/Assets/me.jpg"
                    alt="Retrato del programador trabajando"
                    width={640}
                    height={720}
                    className="h-full w-full object-cover"
                    priority
                  />
                </div>
              </TiltCard>
            </Reveal>
          </div>
          <div className="flex flex-col justify-start">
            <Reveal>
              <h2 className="text-3xl font-heading font-bold text-foreground">
                Soy Iván Moreno, desarrollador Full-Stack de 19 años
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                Me especializo en desarrollar soluciones sólidas y preparadas para crecer,
                con un enfoque en hacer las cosas bien y sin atajos, siempre mejorando mi forma de trabajar.
                Mi objetivo es aportar valor real a cada proyecto.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
                He trabajado en desarrollo móvil con Flutter, en backend con Java
                y Spring Boot, y también en frontend con tecnologías como React y
                Angular. Me gusta construir proyectos completos, desde la interfaz
                hasta la lógica del servidor, y diseño{' '}
                <span className="text-foreground">soluciones que simplifican y agilizan el trabajo.</span>
              </p>
            </Reveal>

            <Reveal delay={0.2}>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                Me considero alguien que aprende rápido, que cuida el detalle y que busca siempre
                soluciones prácticas. Mi objetivo es crear software que siempre funcione, que escale fácilmente
                y que realmente aporte utilidad.
              </p>
            </Reveal>

          </div>
        </div>
        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {values.map((v, i) => (
            <Reveal key={v.title} delay={0.15 + i * 0.08}>
              <div className="flex gap-4 rounded-xl border border-border bg-card/50 p-4 transition-colors hover:border-primary/50">
                <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary/15 text-primary">
                  <v.icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-heading font-semibold">{v.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {v.text}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

      </div>
    </section>
  )
}
