import { useEffect, useRef } from 'react'

/* ════════════════════════════════════════════════════════════════
   Por qué no basta con useEffect: en desarrollo, React "Strict Mode" ejecuta cada efecto DOS veces
   (monta → desmonta → monta) para detectar errores. Con un efecto normal, initLab() se ejecutaría
   dos veces y cada clic abriría la app dos veces. Este hook lo evita.
   ════════════════════════════════════════════════════════════════ */
export function useOnce(init: () => void | (() => void)) {
  const st = useRef<{ alive: boolean; ready: boolean; down?: () => void }>({ alive: false, ready: false })

  useEffect(() => {
    const s = st.current
    s.alive = true

    if (!s.ready) {
      s.down = init() || undefined
      s.ready = true
    }

    return () => {
      s.alive = false
      setTimeout(() => {
        if (!s.alive) {
          s.down?.()
          s.ready = false
        }
      }, 0)
    }
  }, [])
}