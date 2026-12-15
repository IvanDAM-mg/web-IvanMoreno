'use client'
/* rd-effects.tsx → app/components/
   Componente "invisible": no pinta nada (return null). Solo existe para ARRANCAR los efectos globales de
   lib/rd/effects.ts */

import { useOnce } from '@/lib/rd/use-once'
import { initEffects } from '@/lib/rd/effects'

export function RdEffects() {
  useOnce(() => initEffects())
  return null 
}