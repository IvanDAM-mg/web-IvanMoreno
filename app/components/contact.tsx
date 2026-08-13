'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Reveal, SectionHeading } from '@/app/components/reveal'
import { Mail, MapPin, Send, Check, Phone, Loader2 } from 'lucide-react'

export function Contact() {
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const form = e.currentTarget
    const formData = new FormData(form)

    const payload = {
      name: formData.get('name'),
      email: formData.get('email'),
      message: formData.get('message'),
    }

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (res.ok && data.ok) {
        setSent(true)
        form.reset()
        setTimeout(() => setSent(false), 4000)
      } else {
        console.error('Error en el envío:', data)
        alert(
          data.error?.message ||
            'Hubo un error al enviar el mensaje. Revisa la consola.'
        )
      }
    } catch (err) {
      console.error('Error de red:', err)
      alert('Error de conexión al enviar el mensaje.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="contacto" className="relative py-28">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-0 mx-auto h-80 max-w-4xl rounded-full bg-primary/10 blur-[130px]" />
      <div className="relative mx-auto max-w-5xl px-6">
        <SectionHeading
          eyebrow="Contacto"
          title="Contacta directamente conmigo"
          description="¿Buscas un desarrollador para tu proyecto? Puedo ayudarte. Respondo en menos de 24 horas."
        />

        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <div className="flex h-full flex-col gap-4">
              <a
                href="mailto:imorenogiles3@gmail.com"
                className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-primary/15 text-primary">
                  <Mail className="size-5" />
                </span>
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="font-medium">imorenogiles3@gmail.com</p>
                </div>
              </a>

              <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5">
                <span className="grid size-11 place-items-center rounded-xl bg-primary/15 text-primary">
                  <MapPin className="size-5" />
                </span>
                <div>
                  <p className="text-xs text-muted-foreground">Ubicación</p>
                  <p className="font-medium">España</p>
                </div>
              </div>

              <a
                href="tel:+34684164451"
                className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-primary/15 text-primary">
                  <Phone className="size-5" />
                </span>
                <div>
                  <p className="text-xs text-muted-foreground">Teléfono</p>
                  <p className="font-medium">+34 684 16 44 51</p>
                </div>
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-border bg-card p-6 sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label htmlFor="name" className="text-sm text-muted-foreground">
                    Nombre
                  </label>
                  <input
                    id="name"
                    name="name"
                    required
                    placeholder="Tu nombre"
                    className="rounded-xl border border-border bg-secondary/40 px-4 py-3 text-sm outline-none transition-colors focus:border-primary"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className="text-sm text-muted-foreground">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    placeholder="tu@email.com"
                    className="rounded-xl border border-border bg-secondary/40 px-4 py-3 text-sm outline-none transition-colors focus:border-primary"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2">
                <label htmlFor="message" className="text-sm text-muted-foreground">
                  Mensaje
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={5}
                  placeholder="Cuéntame en qué puedo ayudarte..."
                  className="resize-none rounded-xl border border-border bg-secondary/40 px-4 py-3 text-sm outline-none transition-colors focus:border-primary"
                />
              </div>

              <motion.button
                type="submit"
                whileTap={{ scale: 0.97 }}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-medium text-primary-foreground transition-transform hover:scale-[1.02] disabled:opacity-70"
                disabled={sent || loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="size-5 animate-spin" /> Enviando...
                  </>
                ) : sent ? (
                  <>
                    <Check className="size-5" /> ¡Mensaje enviado!
                  </>
                ) : (
                  <>
                    <Send className="size-5" /> Enviar mensaje
                  </>
                )}
              </motion.button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  )
}