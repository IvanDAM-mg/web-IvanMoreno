
/*ESTADO COMPARTIDO 
     section  → en qué sección estás ahora ('inicio', 'proyectos'...)
     override → colores forzados mientras hay una app abierta (null = los normales)
     paused   → true cuando la sala 3D está a pantalla completa: la cinta deja de dibujar. */
export const ribbonState: { override: string[] | null; paused: boolean; section: string } = {
  override: null,
  paused: false,
  section: 'inicio',
}

export const $ = (selector: string, root?: ParentNode): any => (root || document).querySelector(selector)
export const $$ = (selector: string, root?: ParentNode): any[] =>
  Array.prototype.slice.call((root || document).querySelectorAll(selector))

/* ── 3. clamp: limitar un número entre un mínimo y un máximo ──
   clamp(15, 0, 10) → 10     clamp(-3, 0, 10) → 0     clamp(5, 0, 10) → 5 */
export const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x))

/* ── 4. track: ¿está este elemento visible en pantalla ahora mismo? ──
   Lo usa la sala 3D para no dibujar cuando no la estás viendo (ahorra batería).
   IntersectionObserver es una API del navegador que avisa cuando un elemento entra o sale de pantalla.
   threshold = qué fracción del elemento debe verse para contar como "visible" (0.15 = 15 %). */
export function track(el: Element, threshold = 0.15) {
  const state = { v: false }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { state.v = entries[0].isIntersecting }, { threshold }).observe(el)
  } else {
    state.v = true // navegador muy antiguo sin soporte: asumimos que siempre es visible
  }
  return state
}