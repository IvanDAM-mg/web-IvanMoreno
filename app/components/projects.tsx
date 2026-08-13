'use client'

import Image from 'next/image'
import { Reveal, SectionHeading } from '@/app/components/reveal'
import { TiltCard } from '@/app/components/tilt-card'
import { ArrowUpRight, Link2 } from 'lucide-react'

const projects = [
  {
    title: 'ZIO AUTOS',
    description:
      'ZIO Autos nació de una idea simple, crear la aplicación sobre el mundo del motor que yo mismo echaba en falta. Un único código para Android e iOS, funciones que no existen en otras apps del sector y una base pensada para crecer, y esto es solo el principio.',
    image: '/Assets/ZioSinMarcaLogo.png',
    tags: ['Flutter', 'REST API`S', 'Firebase', 'Unity', '3D', 'IA', 'Reconocimiento de Imágenes'],
    featured: true,
  },
  {
    title: 'NutriFlow',
    description:
      'Esta app de dietas nació de una idea simple tener un sitio donde organizar lo que comes sin complicarte la vida. Desarrollada en Kotlin, convierte cada alimento en un dato útil y calcula automáticamente las kcal totales de platos, menús y dietas. Todo está conectado. Una forma clara y sencilla de entender tu alimentación sin perderte en números.',
    image: '/Assets/NutriFlowLogo.png',
    tags: ['Kotlin', 'Android Studio'],
  },
  {
    title: 'Chatbot AlicIA',
    description:
      'AlicIA es un chatbot de WhatsApp desarrollado por mí en mi instancia dentro de Ordinaly Software, pensado para ayudar a las empresas a gestionar mejor la acumulación de mensajes. El sistema entiende conversaciones de forma natural, analiza archivos, imágenes y vídeos, y se adapta al comportamiento del usuario para responder con claridad. Cuando la conversación termina, genera un informe automático y lo envía por correo a un responsable real, para que pueda revisar exactamente lo que el cliente ha comentado.',
    image: '/Assets/AlicIALogo.png',
    tags: ['n8n', 'WhatsApp Business', 'Facebook Business'],
  },
]

export function Projects() {
  return (
    <section id="proyectos" className="relative py-28">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          eyebrow="Proyectos"
          title="Cosas que he construido"
          description="Una selección de proyectos donde diseño, desarrollo y despliegue se juntan."
        />

        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((p, i) => (
            <Reveal
              key={p.title}
              delay={i * 0.08}
              className={p.featured ? 'md:col-span-2' : ''}
            >
              <TiltCard intensity={6} className="h-full">
                <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/50 md:flex-row md:data-[featured=false]:flex-col"
                  data-featured={p.featured ? 'true' : 'false'}
                >
                  <div
                    className={`relative overflow-hidden ${
                      p.featured ? 'md:w-1/2' : ''
                    }`}
                  >
                    <Image
                      src={p.image || '/placeholder.svg'}
                      alt={`Captura del proyecto ${p.title}`}
                      width={800}
                      height={500}
                      className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105 md:h-full"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card/70 to-transparent" />
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="font-heading text-xl font-semibold">
                        {p.title}
                      </h3>
                    </div>
                    <p className="mt-3 flex-1 text-pretty text-sm text-muted-foreground leading-relaxed">
                      {p.description}
                    </p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {p.tags.map((t) => (
                        <li
                          key={t}
                          className="rounded-full border border-border bg-secondary/50 px-3 py-1 text-xs text-muted-foreground"
                        >
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
