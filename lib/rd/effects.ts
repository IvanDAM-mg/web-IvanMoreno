// @ts-nocheck
import { $, $$, clamp } from './util'

export function initEffects() {
  /* matchMedia pregunta al navegador por características del dispositivo:
     · FINE: ¿tiene ratón de verdad? (en móvil no hay "hover", así que los efectos de ratón sobran)
     · RM:   ¿el usuario pidió "reducir movimiento" en su sistema? (accesibilidad: lo respetamos) */
  const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches

  /* Lista de funciones para DESHACER cada listener. `on` registra el evento y apunta cómo quitarlo.
     Al salir de la página se ejecutan todas (ver return del final) para no dejar basura. */
  const offs = []
  const on = (t, e, f, o) => {
    t.addEventListener(e, f, o)
    offs.push(() => t.removeEventListener(e, f, o))
  }

  /* ── 1. REVEAL ──
     IntersectionObserver avisa cuando un elemento entra en pantalla (sin escuchar el scroll a mano,
     que sería más lento). Al entrar le ponemos la clase "in"; el CSS (.rv / .rv.in) hace la transición
     de transparente a visible. unobserve: una vez visible no hay que vigilarlo más.
     threshold .12 = basta con ver el 12 %; rootMargin -6 % = espera a que suba un poco del borde inferior.
     Si el navegador es muy viejo y no tiene IntersectionObserver, se muestran todos directamente. */
  const io =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          (es) => {
            es.forEach((e) => {
              if (e.isIntersecting) {
                e.target.classList.add('in')
                io.unobserve(e.target)
              }
            })
          },
          { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
        )
      : null
  const watch = (el) => {
    if (io) io.observe(el)
    else el.classList.add('in')
  }
  $$('.rd .rv').forEach(watch)

  /* Red de seguridad: si React vuelve a crear elementos .rv DESPUÉS de arrancar (pasa en desarrollo cuando
     guardas un archivo y Next recarga el componente), esos elementos nuevos no estarían vigilados y se
     quedarían semitransparentes y borrosos para siempre. MutationObserver avisa de que se añadió HTML
     nuevo a la página, y así vigilamos también los .rv nuevos. */
  const mo = new MutationObserver((muts) => {
    muts.forEach((m) =>
      m.addedNodes.forEach((n) => {
        if (n.nodeType !== 1) return
        if (n.matches && n.matches('.rd .rv')) watch(n)
        if (n.querySelectorAll) n.querySelectorAll('.rv').forEach(watch)
      })
    )
  })
  mo.observe(document.body, { childList: true, subtree: true })

  /* Los efectos de ratón solo si hay ratón Y el usuario no pidió menos movimiento. */
  if (FINE && !RM) {
    /* ── 2. TILT ──
       En cada movimiento calculamos dónde está el cursor DENTRO de la tarjeta como fracción 0–1 (px, py).
       (px - .5) vale -0.5 en el borde izquierdo y +0.5 en el derecho → lo multiplicamos por el ángulo máximo.
       No giramos el elemento aquí: solo guardamos variables CSS (--rx, --ry) y el CSS hace el
       `transform: rotateX(var(--rx)) rotateY(var(--ry))`. JS calcula, CSS pinta. */
    $$('.rd [data-tilt]').forEach((el) => {
      const max = parseFloat(el.getAttribute('data-tilt')) || 8 // data-tilt="6" → máx 6°
      on(el, 'pointermove', (e) => {
        const r = el.getBoundingClientRect()
        const px = (e.clientX - r.left) / r.width
        const py = (e.clientY - r.top) / r.height
        el.style.setProperty('--rx', ((0.5 - py) * max * 2).toFixed(2) + 'deg')
        el.style.setProperty('--ry', ((px - 0.5) * max * 2).toFixed(2) + 'deg')
      })
      on(el, 'pointerleave', () => {
        el.style.setProperty('--rx', '0deg')
        el.style.setProperty('--ry', '0deg')
      })
    })

    /* ── 3. MAGNETIC ──
       El botón se desplaza hacia el cursor: distancia al centro × 0.22 (horizontal) y × 0.3 (vertical).
       Al salir el cursor, quitamos el transform y vuelve a su sitio (la transición la pone el CSS). */
    $$('.rd [data-mag]').forEach((el) => {
      on(el, 'pointermove', (e) => {
        const r = el.getBoundingClientRect()
        const dx = (e.clientX - r.left - r.width / 2) * 0.22
        const dy = (e.clientY - r.top - r.height / 2) * 0.3
        el.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)'
      })
      on(el, 'pointerleave', () => {
        el.style.transform = ''
      })
    })

    /* ── 4. MÓVIL ──
       Igual que el tilt, pero el ratón se mide en TODA la zona alrededor (.phone-wrap), no solo sobre el
       móvil. clamp limita el valor a [-1, 1] para que no gire de más cuando el cursor está lejos. */
    const ph = $('#phone')
    const pw = $('.rd .phone-wrap')
    if (ph && pw) {
      on(pw, 'pointermove', (e) => {
        const r = ph.getBoundingClientRect()
        const px = (e.clientX - (r.left + r.width / 2)) / (r.width * 1.6)
        const py = (e.clientY - (r.top + r.height / 2)) / (r.height * 1.2)
        ph.style.setProperty('--rx', (-clamp(py, -1, 1) * 10).toFixed(2) + 'deg')
        ph.style.setProperty('--ry', (clamp(px, -1, 1) * 16).toFixed(2) + 'deg')
      })
      on(pw, 'pointerleave', () => {
        ph.style.setProperty('--rx', '0deg')
        ph.style.setProperty('--ry', '0deg')
      })
    }
  }

  /* ── 5. SPOT ──
     Guarda la posición del cursor en --mx / --my (en píxeles dentro de la tarjeta). El CSS pone un
     radial-gradient centrado en esas variables: eso es el "foco de luz" que sigue al ratón. */
  $$('.rd .spot').forEach((el) => {
    on(el, 'pointermove', (e) => {
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', e.clientX - r.left + 'px')
      el.style.setProperty('--my', e.clientY - r.top + 'px')
    })
  })

  /* Limpieza: quita todos los listeners y desconecta el observador. */
  return () => {
    offs.forEach((f) => f())
    if (io) io.disconnect()
    mo.disconnect()
  }
}