'use client'

import { motion } from 'framer-motion'
import { ArrowDown, Link2, AtSign, Sparkles } from 'lucide-react'
{/* Los motions sirve solamente para las animaciones */}

const floatTransition = (d: number) => ({
  duration: 6 + d,
  repeat: Infinity,
  repeatType: 'reverse' as const,
  ease: 'easeInOut' as const,
})

export function Hero() {
  return (
    <section
      id="inicio"
      className="relative flex min-h-screen items-center overflow-hidden pt-28 pb-20"
    >
      {/* Bolas moradas (La de arriba y la de abajo) */}
      <motion.div
        aria-hidden
        animate={{ x: [0, 40, 0], y: [0, -30, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-24 -left-24 size-[32rem] rounded-full bg-primary/25 blur-[120px]"
      />
      <motion.div
        aria-hidden
        animate={{ x: [0, -50, 0], y: [0, 40, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -bottom-32 right-0 size-[28rem] rounded-full bg-accent/20 blur-[120px]"
      />
      <div className="grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-6 font-heading text-5xl font-bold leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-7xl"
          >
            Construyo <span className="text-gradient">software útil</span> y{' '}
            <span className="text-gradient">automatizo</span> lo que te quita <span className="text-gradient">tiempo</span>.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-6 max-w-xl text-pretty text-lg text-muted-foreground leading-relaxed"
          >
            Desarrollador de Software Multiplataforma con experiencia en desarrollo móvil, backend y automatización.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <a
              href="#proyectos"
              className="rounded-xl bg-primary px-6 py-3 font-medium text-primary-foreground transition-transform hover:scale-105"
            >
              Ver proyectos
            </a>
            <a
              href="#contacto"
              className="rounded-xl border border-border bg-secondary/40 px-6 py-3 font-medium text-foreground transition-colors hover:bg-secondary"
            >
              Contactar
            </a>
            <div className="flex gap-2">
              {/* GitHub */}
              <a
                href="https://github.com/IvanDAM-mg"
                aria-label="GitHub"
                className="grid size-11 place-items-center rounded-xl border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {/* Logo GitHub) */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 .5C5.73.5.5 5.74.5 12.02c0 5.1 3.29 9.43 7.86 10.96.58.11.79-.25.79-.56v-2.17c-3.2.7-3.87-1.55-3.87-1.55-.53-1.35-1.3-1.71-1.3-1.71-1.06-.73.08-.72.08-.72 1.17.08 1.78 1.2 1.78 1.2 1.04 1.78 2.73 1.27 3.4.97.1-.75.41-1.27.74-1.56-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.2-3.1-.12-.29-.52-1.45.11-3.02 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 2.9-.39c.98 0 1.97.13 2.9.39 2.2-1.49 3.17-1.18 3.17-1.18.63 1.57.23 2.73.11 3.02.75.81 1.2 1.84 1.2 3.1 0 4.43-2.69 5.41-5.25 5.69.42.36.8 1.08.8 2.18v3.23c0 .31.21.68.8.56A10.52 10.52 0 0 0 23.5 12C23.5 5.74 18.27.5 12 .5z" />
                </svg>
              </a>
              {/* LinkedIn */}
              <a
                href="https://www.linkedin.com/in/ivan-moreno-giles-499a49386/"
                aria-label="LinkedIn"
                className="grid size-11 place-items-center rounded-xl border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {/* Logo LinkedIn*/}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M4.98 3.5C4.98 4.88 3.86 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8h4V24h-4V8zm7.5 0h3.8v2.2h.1c.5-.9 1.7-2.2 3.7-2.2 4 0 4.7 2.6 4.7 6V24h-4v-7.8c0-1.9-.1-4.3-2.6-4.3-2.6 0-3 2-3 4.1V24h-4V8z" />
                </svg>
              </a>
            </div>

          </motion.div>
        </div>

        {/* floating 3D code card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotateY: -12 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: 'easeOut' }}
          className="relative hidden lg:block [perspective:1200px]"
        >
          <motion.div
            animate={{ y: [0, -14, 0] }}
            transition={floatTransition(0)}
            className="glow-purple relative rounded-2xl border border-border bg-card/80 p-5 backdrop-blur-xl [transform:rotateY(-10deg)_rotateX(6deg)]"
          >
            <div className="mb-4 flex items-center gap-1.5">
              <span className="size-3 rounded-full bg-destructive/70" />
              <span className="size-3 rounded-full bg-accent/70" />
              <span className="size-3 rounded-full bg-primary/70" />
              <span className="ml-3 text-xs text-muted-foreground">
                aboutMe.ts
              </span>
            </div>
            {/*Codigo del inicio*/}
            <pre className="font-mono text-[13px] leading-relaxed text-muted-foreground">
              <code>
                {`const aboutMe = {
                  nombre: "Iván Moreno",
                  rol: "Full-stack & Automation",
                  stack: ["complete"],
                  automate: true
                  }
                `}
              </code>
            </pre>
          </motion.div>

          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={floatTransition(1.5)}
            className="absolute -bottom-6 -left-8 rounded-xl border border-border bg-card px-4 py-3 backdrop-blur-xl"
          >
            <p className="font-heading text-sm font-semibold">Automatizaciones Reales</p>
            <p className="text-xs text-muted-foreground">Ahorro de tiempo asegurado</p>
          </motion.div>

          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={floatTransition(2.5)}
            className="absolute -top-6 -right-6 rounded-xl border border-primary/40 bg-primary/10 px-4 py-3 backdrop-blur-xl"
          >
            <p className="font-heading text-sm font-semibold text-primary">
              Arquitectura limpia
            </p>
            <p className="text-xs text-muted-foreground">Escalable desde el día uno</p>
          </motion.div>
        </motion.div>
      </div>

      <a
        href="#sobre-mi"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-muted-foreground"
        aria-label="Bajar"
      >
        <motion.span
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.6, repeat: Infinity }}
          className="block"
        >
          <ArrowDown className="size-5" />
        </motion.span>
      </a>
    </section>
  )
}
