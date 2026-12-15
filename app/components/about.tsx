import Image from 'next/image'
import { Rocket, Target, Puzzle } from 'lucide-react'

/* ── DATOS ──*/
const values = [
  { icon: Rocket, title: 'Velocidad con Calidad', text: 'Desarrollo eficaz con buenas prácticas, tests y arquitectura clara y fácilmente escalable.' },
  { icon: Target, title: 'Automatización con Impacto', text: 'Integraciones, flujos y bots que eliminan trabajo manual y mejoran la eficiencia.' },
  { icon: Puzzle, title: 'Full-stack', text: 'Diseño, desarrollo y despliegue. Una solución completa de principio a fin.' },
]

export function About() {
  return (
    <div className="rd"> 
      <section className="section" id="sobre-mi">
        <div className="about">

          <div className="rv">
            <div className="portrait" data-tilt="6">
              <div className="face">
                <Image
                  src="/Assets/me.jpg"
                  alt="Iván Moreno"
                  fill
                  sizes="(max-width: 900px) 80vw, 380px"
                  className="object-cover"
                  style={{ objectPosition: '50% 25%' }}
                />
                <em>Iván Moreno</em> {/* el pie con el nombre */}
              </div>
            </div>
          </div>

          <div className="about-copy rv" style={{ ['--d' as string]: '.1s' }}>
            <p className="eyebrow">Sobre mí</p>
            <h2>Soy Iván Moreno, desarrollador Full-Stack de 20 años</h2>
            <p>
              Me especializo en desarrollar soluciones sólidas y preparadas para crecer, con un enfoque en hacer las cosas
              bien y sin atajos, siempre mejorando mi forma de trabajar. Mi objetivo es aportar valor real a cada proyecto.
            </p>
            <p>
              He trabajado en desarrollo móvil con Flutter, en backend con Java y Spring Boot, y también en frontend con
              tecnologías como React y Angular. Me gusta construir proyectos completos, desde la interfaz hasta la lógica
              del servidor, y diseño{' '}
              {/* {' '} fuerza un espacio visible */}
              <span style={{ color: 'var(--fg)' }}>soluciones que simplifican y agilizan el trabajo.</span>
            </p>
            <p>
              Me considero alguien que aprende rápido, que cuida el detalle y que busca siempre soluciones prácticas. Mi
              objetivo es crear software que siempre funcione, que escale fácilmente y que realmente aporte utilidad.
            </p>
          </div>
        </div>

        <div className="values">
          {values.map((v, i) => (
            <div className="rv" key={v.title} style={{ ['--d' as string]: i * 0.1 + 's' }}>
              <div className="card spot" data-tilt="5">
                <span className="ic">
                  <v.icon aria-hidden="true" />
                </span>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}