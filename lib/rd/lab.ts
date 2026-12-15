import { $, $$, ribbonState } from '../rd/util'

/* ═══════════════════════════════════════════════════════════════════════════
     1. Escucha clics en los iconos / botones.
     2. Al abrir una app: expande su "ventana" desde el icono, cambia el panel de texto,
        tiñe el fondo con los colores del proyecto y lanza el GUION de esa app.
     3. Aparece el CSS
     4. Al acabar el tiempo (data-dur) vuelve a la pantalla de inicio.
   ════════════════════════════════════════════════════════════════════════════ */

export function initLab(): () => void {
  const lab = $('#lab') as HTMLElement
  const screens = $('#screens') as HTMLElement
  const wins = $$('.win') as HTMLElement[]                 // una "ventana" por app
  const apps = $$('.app') as HTMLElement[]                 // los iconos del móvil
  const panes = $$('.lab-pane') as HTMLElement[]           
  const bar = $('#appprog') as HTMLElement                 
  const homebar = $('#homebar') as HTMLElement             

  /* Elementos de animacion NutriFlow */
  const kc = $('#kc') as HTMLElement | null
  const ring = $('#ring') as SVGElement | null
  const RING_LEN = 251.3                                    // longitud del círculo (2·π·40)
  let kcNow = 0                                             

  const DEFAULT_COLORS = ['#6b3dff', '#a58bff']             

  /*  Estado  */
  let current = -1                                          
  let timers: number[] = []                                 

  /* Para poder quitar los listeners al salir de la página (limpieza). */
  const cleanups: Array<() => void> = []
  function on(target: EventTarget, event: string, fn: EventListener) {
    target.addEventListener(event, fn)
    cleanups.push(() => target.removeEventListener(event, fn))
  }

  /* Muestra el panel de texto con ese id y oculta los demás.*/
  function showPane(id: string) {
    panes.forEach((p) => p.classList.toggle('on', p.id === id))
  }
//Hace que el numero vaya subiendo suavemente
  function countTo(from: number, to: number, ms: number) {
    if (!kc) return
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / ms)
      const eased = 1 - Math.pow(1 - t, 3)
      kc.textContent = String(Math.round(from + (to - from) * eased))
      if (t < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }

  function onShow(el: HTMLElement, win: HTMLElement) {
    if (el.dataset.kc) {
      const to = parseInt(el.dataset.kc, 10)
      countTo(kcNow, to, 700)
      kcNow = to
    }
    if (el.dataset.ring && ring) {
      ring.style.strokeDashoffset = String(RING_LEN * (1 - parseFloat(el.dataset.ring)))
    }
    if (el.dataset.flag) win.classList.add('f-' + el.dataset.flag)
  }
  function onHide(el: HTMLElement, win: HTMLElement) {
    if (el.dataset.flag) win.classList.remove('f-' + el.dataset.flag)
  }

  /* Al salir resetea esa pantalla y la vuelve a dejar a 0 (NutriFlow)*/
  function resetWin(win: HTMLElement) {
    ($$('[data-at]', win) as HTMLElement[]).forEach((el) => el.classList.remove('on'))
    win.classList.remove('f-typing')
    if (win.id === 'win1' && kc && ring) {                  
      kc.textContent = '0'
      kcNow = 0
      ring.style.strokeDashoffset = String(RING_LEN)
    }
  }

  /* Todas las ventanas duran 10 segundos */
  function startScript(win: HTMLElement) {
    const duration = parseFloat(win.dataset.dur || '10')    

    ;($$('[data-at]', win) as HTMLElement[]).forEach((el) => {
      const showAt = parseFloat(el.dataset.at!) * 1000      
      const hideAt = el.dataset.off ? parseFloat(el.dataset.off) * 1000 : null 
      timers.push(window.setTimeout(() => { el.classList.add('on'); onShow(el, win) }, showAt))
      if (hideAt !== null) {
        timers.push(window.setTimeout(() => { el.classList.remove('on'); onHide(el, win) }, hideAt))
      }
    })

    timers.push(window.setTimeout(close, duration * 1000))  // al terminar, vuelve al inicio

    bar.style.transition = 'none'
    bar.style.width = '0'
    void bar.offsetWidth
    bar.style.transition = `width ${duration}s linear`
    bar.style.width = '100%'
  }

  function stopScript() {
    timers.forEach(clearTimeout)                            
    timers = []
    bar.style.transition = 'none'
    bar.style.width = '0'
  }

  /* Abrir y cerrar  */

  function open(i: number) {
    if (current >= 0) return                                
    current = i
    const win = wins[i]
    resetWin(win)

    /* Para que la ventana parezca "salir del icono": calculamos dónde está el centro del icono
       dentro de la pantalla (en %) y lo usamos como origen del zoom (--ox / --oy en el CSS). */
    const iconBox = apps[i].getBoundingClientRect()
    const screenBox = screens.getBoundingClientRect()
    win.style.setProperty('--ox', (((iconBox.left + iconBox.width / 2 - screenBox.left) / screenBox.width) * 100).toFixed(1) + '%')
    win.style.setProperty('--oy', (((iconBox.top + iconBox.height / 2 - screenBox.top) / screenBox.height) * 100).toFixed(1) + '%')

    /* Colores para cada app */
    const c1 = apps[i].dataset.c1!
    const c2 = apps[i].dataset.c2!
    lab.style.setProperty('--pc', c1)
    lab.style.setProperty('--pc2', c2)
    ribbonState.override = [c1, c2]

    screens.classList.add('in-app')                         // desenfoca la pantalla de inicio
    win.setAttribute('aria-hidden', 'false')                // ahora la ventana es visible
    requestAnimationFrame(() => win.classList.add('open'))  
    showPane('pane' + i)
    startScript(win)
  }

  function close() {
    if (current < 0) return
    stopScript()
    const i = current
    const win = wins[i]
    current = -1

    win.classList.remove('open')
    win.setAttribute('aria-hidden', 'true')
    screens.classList.remove('in-app')
    lab.style.setProperty('--pc', DEFAULT_COLORS[0])
    lab.style.setProperty('--pc2', DEFAULT_COLORS[1])
    ribbonState.override = null                             
    showPane('paneHome')

    
    window.setTimeout(() => { if (current < 0) resetWin(win) }, 700)
    apps[i].focus({ preventScroll: true })                  
  }

  /* Conectar los clics  */
  apps.forEach((a) => on(a, 'click', () => open(parseInt(a.dataset.i!, 10))))
  ;($$('.applist button') as HTMLElement[]).forEach((b) => on(b, 'click', () => open(parseInt(b.dataset.i!, 10))))
  ;($$('[data-back]') as HTMLElement[]).forEach((b) => on(b, 'click', close))
  on(homebar, 'click', close)
  on(window, 'keydown', (e) => { if ((e as KeyboardEvent).key === 'Escape' && current >= 0) close() })

  /* Lo que devolvemos es la limpieza: si el usuario se va de la página, paramos todo. */
  return () => {
    stopScript()
    cleanups.forEach((f) => f())
    ribbonState.override = null
  }
}