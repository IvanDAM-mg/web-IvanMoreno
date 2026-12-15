'use client'

import { useOnce } from '../../lib/rd/use-once'
import { initLab } from '../../lib/rd/lab'
import { PHONE_SCREENS } from '../../lib/rd/phone-screens'

/* DATOS */
const projects = [
  {
    title: 'ZIO AUTOS',
    short: 'ZIO AUTOS',
    stack: 'Flutter · Firebase · Unity',
    description:
      'ZIO Autos nació de una idea simple, crear la aplicación sobre el mundo del motor que yo mismo echaba en falta. Un único código para Android e iOS, funciones que no existen en otras apps del sector y una base pensada para crecer, y esto es solo el principio.',
    tags: ['Flutter', 'REST API`S', 'Firebase', 'Unity', '3D', 'IA', 'Reconocimiento de Imágenes'],
    logo: '/Assets/ZioSinMarcaLogo.png',
    c1: '#6b3dff',
    c2: '#a58bff',
  },
  {
    title: 'NutriFlow',
    short: 'NutriFlow',
    stack: 'Kotlin · Android Studio',
    description:
      'Esta app de dietas nació de una idea simple tener un sitio donde organizar lo que comes sin complicarte la vida. Desarrollada en Kotlin, convierte cada alimento en un dato útil y calcula automáticamente las kcal totales de platos, menús y dietas. Todo está conectado. Una forma clara y sencilla de entender tu alimentación sin perderte en números.',
    tags: ['Kotlin', 'Android Studio'],
    logo: '/Assets/NutriFlowLogo.png',
    c1: '#b02bd6',
    c2: '#ff7ae0',
  },
  {
    title: 'Chatbot AlicIA',
    short: 'AlicIA',
    stack: 'n8n · WhatsApp Business',
    description:
      'AlicIA es un chatbot de WhatsApp desarrollado por mí en mi instancia dentro de Ordinaly Software, pensado para ayudar a las empresas a gestionar mejor la acumulación de mensajes. El sistema entiende conversaciones de forma natural, analiza archivos, imágenes y vídeos, y se adapta al comportamiento del usuario para responder con claridad. Cuando la conversación termina, genera un informe automático y lo envía por correo a un responsable real, para que pueda revisar exactamente lo que el cliente ha comentado.',
    tags: ['n8n', 'WhatsApp Business', 'Facebook Business'],
    logo: '/Assets/AlicIALogo.png',
    c1: '#3b36c9',
    c2: '#8fb0ff',
  },
]

/* Funciones para no repetir lo mismo en todos los proyectos */
const gradient = (p: (typeof projects)[number]) => `linear-gradient(135deg, ${p.c1}, ${p.c2})`
const logoStyle = (p: (typeof projects)[number]) => ({
  backgroundImage: `url(${p.logo})`,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
})

/* COMPONENTE
   La parte que anima al movil es el componente lab.ts */
export function Projects() {
  // useOnce = "ejecuta esto una vez".
  // initLab() devuelve una función de limpieza y useOnce se encarga de llamarla al salir.
  useOnce(() => initLab())

  return (
    <div className="rd">
      <section className="section" id="proyectos">
        <div className="sec-head rv">
          <p className="eyebrow">Proyectos</p>
          <h2>Cosas que he construido</h2>
          <p>Una selección de proyectos donde diseño, desarrollo y despliegue se juntan.</p>
        </div>

        <div className="lab rv" id="lab">
          <div className="lab-copy">
            <div className="lab-pane on" id="paneHome">
              <p className="eyebrow">Toca una app</p>
              <p>Abre cualquier app del móvil y mírala en acción. Cuando termina, vuelve al inicio para que elijas otra.</p>
              <ul className="applist">
                {projects.map((p, i) => (
                  <li key={p.title}>
                    {/* data-i = posición del proyecto (0, 1, 2). lab.ts la lee para saber cuál abrir. */}
                    <button type="button" data-i={i}>
                      <i style={{ ['--g' as string]: gradient(p), ...logoStyle(p) }} />
                      <span><b>{p.title}</b><small>{p.stack}</small></span>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Un panel por proyecto: id="pane0", "pane1"... lab.ts los muestra con esos ids. */}
            {projects.map((p, i) => (
              <article key={p.title} className="lab-pane" id={'pane' + i} aria-label={p.title}>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <ul className="tags">
                  {p.tags.map((t) => <li key={t}>{t}</li>)}
                </ul>
                <button className="btn sm" type="button" data-back>← Volver al móvil</button>
              </article>
            ))}
          </div>

          <div className="phone-wrap">
            <div className="halo" aria-hidden="true"><i /><i /><i /><b /><b /></div>
            <div className="phone-float">
              <div className="phone3d" id="phone">
                <div className="phone-body">
                  <span className="notch" />
                  <div className="screens" id="screens">
                    <div className="status" aria-hidden="true"><span>9:41</span><span>5G ▮▮▮</span></div>

                    <div className="home" id="home">
                      <div className="apps">
                        {projects.map((p, i) => (
                          // data-c1 / data-c2: los colores viajan en el HTML y lab.ts los lee al abrir la app.
                          <button key={p.title} className="app" type="button" data-i={i} data-c1={p.c1} data-c2={p.c2} aria-label={'Abrir ' + p.title}>
                            <span className="icon" style={{ ['--g' as string]: gradient(p), ...logoStyle(p) }} />
                            <em>{p.short}</em>
                          </button>
                        ))}
                      </div>
                      <p className="tap">Toca una app</p>
                    </div>

                    {/* Las "películas" de cada app. Son HTML ya escrito (lib/rd/phone-screens.ts)
                        display:contents hace que este <div> no afecte al diseño. */}
                    <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: PHONE_SCREENS }} />

                    <div className="appprog" aria-hidden="true"><i id="appprog" /></div>
                    <button className="homebar" id="homebar" type="button" aria-label="Volver al inicio del móvil" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}