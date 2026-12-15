'use client'

import { useRef } from 'react'
import { useOnce } from '@/lib/rd/use-once' // hook que ejecuta el motor una sola vez y lo limpia al salir

export function AutomationWorkflow() {
  /* CARGA PEREZOSA: el motor 3D pesa mucho (incluye Three.js). Solo lo descargamos cuando el usuario
     está a punto de llegar a esta sección (IntersectionObserver con 600 px de margen), no al abrir la web.
     `import('@/lib/rd/workflow')` es un import dinámico: devuelve una promesa y el navegador baja el
     archivo en ese momento. */
  const rootRef = useRef<HTMLDivElement>(null)
  useOnce(() => {
    const el = rootRef.current
    if (!el) return
    let off: (() => void) | undefined
    let dead = false
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return
        io.disconnect() // una vez cargado no hace falta seguir vigilando
        import('@/lib/rd/workflow').then((m) => {
          if (!dead) off = m.initWorkflow()
        })
      },
      { rootMargin: '600px 0px' }
    )
    io.observe(el)
    return () => {
      dead = true
      io.disconnect()
      off?.()
    }
  })

  return (
    <div className="door-card" ref={rootRef}>
      {/* Marco clicable. Es un <div> con role="button" + tabIndex={0} para que funcione también con teclado y
          lectores de pantalla (aria-label describe qué hace). El motor le añade el listener de clic/Enter.
          IMPORTANTE: los id (doorFrame, doorStage, doorCanvas, stageClose, runBtn, console) son el
          "contrato" con workflow.ts; si los cambias aquí, hay que cambiarlos allí. */}
      <div className="door-frame" id="doorFrame" role="button" tabIndex={0} aria-label="Entrar al nodo Automatizaciones">
        {/* El escenario: pequeño en reposo; al abrir, el motor lo estira a pantalla completa (position:fixed). */}
        <div className="door-stage" id="doorStage">
          {/* Aquí dibuja Three.js. Un <canvas> es un lienzo de píxeles: su contenido NO lo gestiona React. */}
          <canvas id="doorCanvas" />

          {/* Aviso por si el navegador no tiene WebGL; el motor lo muestra solo si falla al crear el renderer. */}
          <p className="nogl">Esta vista necesita WebGL, que tu navegador no tiene activado.</p>

          {/* Capa visible en reposo: etiqueta "en vivo" y pista para pulsar. Los svg usan
              strokeWidth/strokeLinecap (camelCase) porque en JSX los atributos SVG se escriben así,
              no como en HTML (stroke-width). aria-hidden: el icono es decorativo. */}
          <div className="door-ui">
            <span className="live"><span className="dot" />Workflow en vivo</span>
            <span className="hint">
              Pulsa para entrar
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            </span>
          </div>

          {/* HUD = interfaz que aparece SOLO cuando estás dentro (el CSS lo oculta en reposo). */}
          <div className="hud">
            <div className="hud-top">
              <h3>Workflow</h3>
              {/* type="button": evita que el botón se comporte como "enviar formulario" si algún día
                  lo metes dentro de un <form>. Buena costumbre en todo botón que no envía nada. */}
              <button className="btn sm" id="stageClose" type="button">Cerrar</button>
            </div>
            <div className="hud-bottom">
              <div className="hud-row">
                <button className="btn primary" id="runBtn" type="button">▶ Start</button>
                {/* role="log" + aria-live="polite": los lectores de pantalla leen cada línea nueva que el
                    motor añade, sin interrumpir. Es la versión "texto" de los captions de tu antiguo TIMELINE. */}
                <div className="console" id="console" role="log" aria-live="polite">
                  <p className="ln idle"><span>❯</span>Pulsa en el nodo Start para ejecutar el workflow.</p>
                </div>
              </div>
              <p className="hud-foot">Automatizaciones que trabajan por ti.</p>
            </div>
          </div>
        </div>
      </div>

      {/* El lema bajo la tarjeta (antes salía al terminar el timeline; ahora es fijo). */}
      <p className="auto-cap">Automatizaciones que trabajan por ti.</p>
    </div>
  )
}