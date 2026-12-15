'use client'

import { Fragment, useEffect, useState } from 'react'

//Palabras y degradado si o no
const WORDS: [string, boolean][] = [
  ['Construyo', false], ['software', false], ['útil', false], ['y', false],
  ['automatizo', true], ['lo', true], ['que', true], ['te', true], ['quita', true], ['tiempo.', true],
]

// El código que se "escribe" solo en la tarjeta. Cada trozo lleva el nombre de su color:
   //kw = palabra clave, var = variable, pr = propiedad, st = string, op = símbolos, bo = booleano.
type Tok = [string, string] 
const LINES: Tok[][] = [
  [['kw', 'const '], ['var', 'aboutMe'], ['op', ' = {']],
  [['op', '  '], ['pr', 'nombre'], ['op', ': '], ['st', '"Iván Moreno"'], ['op', ',']],
  [['op', '  '], ['pr', 'rol'], ['op', ': '], ['st', '"Full-stack & Automation"'], ['op', ',']],
  [['op', '  '], ['pr', 'stack'], ['op', ': ['], ['st', '"complete"'], ['op', '],']],
  [['op', '  '], ['pr', 'automate'], ['op', ': '], ['bo', 'true']],
  [['op', '}']],
]

//PARA EL CUADRO DE COMANDO
/* Total de caracteres a escribir (+1 por cada salto de línea).
   reduce() recorre la lista acumulando un valor: aquí, una suma. */
const TOTAL = LINES.reduce((a, l) => a + l.reduce((b, t) => b + t[1].length, 0) + 1, 0)

//COMPONENTE TypedCode 
function TypedCode() {
  // "n" = cuántos caracteres llevamos escritos. "setN" es la única forma de cambiarlo.
  const [n, setN] = useState(0)

  useEffect(() => {
    // Si el usuario tiene activado "reducir movimiento" en su sistema, mostramos todo ya.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(TOTAL); return }

    let iv: ReturnType<typeof setInterval>
    const to = setTimeout(() => {
      iv = setInterval(() => setN((v) => {
        if (v >= TOTAL) { clearInterval(iv); return v }
        return v + 1
      }), 34)
    }, 900)

    // Importante: si no paras los timers, seguirían corriendo y gastando memoria.
    return () => { clearTimeout(to); clearInterval(iv) }
  }, [])

  // Aquí construimos lo que se ve: recorremos las líneas y pintamos solo "n" caracteres.
  let left = n // caracteres que aún podemos pintar
  const rows: React.ReactNode[] = []
  for (let i = 0; i < LINES.length && left > 0; i++) {
    const parts: React.ReactNode[] = []
    for (const t of LINES[i]) {
      if (left <= 0) break
      parts.push(<span key={parts.length} className={'t-' + t[0]}>{t[1].slice(0, left)}</span>)
      left -= t[1].length
    }
    // El cursor parpadeante va al final de la última línea que se está escribiendo.
    const last = left <= 0 || i === LINES.length - 1
    rows.push(<div key={i}>{parts}{last && <span className="caret" />}</div>)
    left -= 1 // el salto de línea también cuenta como un "carácter"
  }
  if (!rows.length) rows.push(<div key="c"><span className="caret" /></div>) // Al inicio solo esta el cursor

  return (
    <pre className="code" aria-label="const aboutMe con nombre Iván Moreno, rol Full-stack y Automation, stack complete y automate true">
      {rows}
    </pre>
  )
}

/* COMPONENTE Hero 
   Esto es lo que importas en page.tsx.
  Las animaciones están en CSS (redesign.css) y aquí solo ponemos "className".
 */
export function Hero() {
  return (
    // "rd" es la clase "paraguas" de todo el rediseño. En redesign.css
    <div className="rd">
      <header className="hero" id="inicio"> {/* el id es donde apunta el enlace del navbar */}
        <div className="hero-copy">

          <p className="eyebrow hin" style={{ ['--d' as string]: '.05s' }}>
            <span className="dot" />Developer and Automation Engineer
          </p>

          <h1 aria-label="Construyo software útil y automatizo lo que te quita tiempo.">
            {WORDS.map(([w, g], i) => (
              <Fragment key={w}>
                {/* La clase "w" tiene overflow:hidden: es una "ventana" donde la palabra sube desde abajo. */}
                <span className="w" aria-hidden="true" style={{ ['--i' as string]: i }}>
                  <span className={g ? 'grad' : undefined} style={{ ['--i' as string]: i }}>{w}</span>
                </span>
                {' '} {/*El espacio va fuera de la "ventana", porque si no se juntan las palabras*/}
              </Fragment>
            ))}
          </h1>

          <p className="lead hin" style={{ ['--d' as string]: '.9s' }}>
            Desarrollador de Software Multiplataforma con experiencia en desarrollo móvil, backend y automatización.
          </p>

          <div className="cta hin" style={{ ['--d' as string]: '1.05s' }}>
            <a className="btn primary" href="#proyectos" data-mag>Ver proyectos</a>
            <a className="btn" href="#contacto" data-mag>Contactar</a>
          </div>

          <div className="socials hin" style={{ ['--d' as string]: '1.2s' }}>
            {/* target="_blank" abre en pestaña nueva. rel="noopener noreferrer" es obligatorio
                por seguridad: evita que la página abierta pueda controlar la tuya.
                EVITA ATAQUE LLAMADO: tabnabbing */}
            <a href="https://github.com/IvanDAM-mg" target="_blank" rel="noopener noreferrer">
              {/* fill="currentColor": el icono toma el color del texto (así cambia con :hover). */}
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5A11.5 11.5 0 0 0 .5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" /></svg>
              GitHub
            </a>
            <a href="https://www.linkedin.com/in/ivan-moreno-giles-499a49386/" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" /></svg>
              LinkedIn
            </a>
          </div>
        </div>

        {/*Bocadillos que estan encima y abajo del codigo*/}

        <div className="hero-art hin" style={{ ['--d' as string]: '.5s' }}>
         
          <div className="code-card" data-tilt="7">
            <div className="code-bar"><i /><i /><i /><span>aboutMe.ts</span></div>
            <TypedCode />
          </div>

          <div className="float f2">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z" /></svg>
            <div><b>Automatizaciones Reales</b><small>Ahorro de tiempo asegurado</small></div>
          </div>
          <div className="float f1">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 2 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 17 9 5 9-5" /></svg>
            <div><b>Arquitectura limpia</b><small>Escalable desde el día uno</small></div>
          </div>
        </div>
      </header>
    </div>
  )
}

/* RECORDAR
   • Estado (useState) = datos que cambian y obligan a repintar. Constantes (WORDS, LINES) = datos fijos.
   • Efecto (useEffect) = "haz esto cuando el componente aparezca" y "límpialo cuando desaparezca". */