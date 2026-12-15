'use client'

import { useRef } from 'react'
import { useOnce } from '@/lib/rd/use-once'

export function BackgroundRibbon() {
  const ref = useRef<HTMLCanvasElement>(null)

  useOnce(() => {
    let off: (() => void) | undefined // la limpieza que devuelve initRibbon
    let dead = false // por si el componente desaparece antes de que termine la descarga

    const start = () => {
      import('@/lib/rd/ribbon').then((m) => {
        if (!dead && ref.current) off = m.initRibbon(ref.current)
      })
    }

    // requestIdleCallback = "ejecútalo cuando no haya nada más importante". Safari no lo tiene → setTimeout.
    const idle = 'requestIdleCallback' in window
    const id = idle ? window.requestIdleCallback(start, { timeout: 2500 }) : window.setTimeout(start, 1200)

    return () => {
      dead = true
      if (idle) window.cancelIdleCallback(id)
      else window.clearTimeout(id)
      off?.()
    }
  })

  return <canvas ref={ref} className="rd-gl" aria-hidden="true" />
}