'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Play,
  FolderOpen,
  Image as ImageIcon,
  Video,
  FileText,
  GitBranch as SwitchIcon,
  Cpu,
  Share2,
  Database,
  Mail,
  type LucideIcon,
} from 'lucide-react'

type NodeId =
  | 'start'
  | 'leer'
  | 'foto'
  | 'video'
  | 'doc'
  | 'switch'
  | 'procesar'
  | 'publicar'
  | 'registrar'
  | 'notificar'

type NodeDef = {
  id: NodeId
  label: string
  icon: LucideIcon
  x: number
  y: number
}

type EdgeDef = {
  id: string
  x1: number
  y1: number
  x2: number
  y2: number
}

type Frame =
  | { type: 'node'; ids: NodeId[]; caption: string; delay: number }
  | { type: 'edge'; ids: string[]; delay: number }

const HALF = 28
const CANVAS_W = 1240
const CANVAS_H = 300

const NODES: NodeDef[] = [
  { id: 'start', label: 'Start', icon: Play, x: 60, y: 190 },
  { id: 'leer', label: 'Leer carpeta', icon: FolderOpen, x: 220, y: 120 },
  { id: 'foto', label: '¿Es foto?', icon: ImageIcon, x: 390, y: 60 },
  { id: 'video', label: '¿Es vídeo?', icon: Video, x: 390, y: 120 },
  { id: 'doc', label: '¿Es documento?', icon: FileText, x: 390, y: 230 },
  { id: 'switch', label: 'Switch', icon: SwitchIcon, x: 560, y: 190 },
  { id: 'procesar', label: 'Procesar contenido', icon: Cpu, x: 710, y: 190 },
  { id: 'publicar', label: 'Publicar en redes', icon: Share2, x: 860, y: 190 },
  { id: 'registrar', label: 'Registrar acción', icon: Database, x: 1010, y: 190 },
  { id: 'notificar', label: 'Notificar email', icon: Mail, x: 1160, y: 190 },
]

const EDGES: EdgeDef[] = [
  { id: 'e1', x1: 88, y1: 190, x2: 192, y2: 120 },
  { id: 'e2a', x1: 248, y1: 120, x2: 362, y2: 60 },
  { id: 'e2b', x1: 248, y1: 120, x2: 362, y2: 120 },
  { id: 'e2c', x1: 248, y1: 120, x2: 362, y2: 230 },
  { id: 'e3a', x1: 418, y1: 60, x2: 532, y2: 190 },
  { id: 'e3b', x1: 418, y1: 120, x2: 532, y2: 190 },
  { id: 'e3c', x1: 418, y1: 230, x2: 532, y2: 190 },
  { id: 'e4', x1: 588, y1: 190, x2: 682, y2: 190 },
  { id: 'e5', x1: 738, y1: 190, x2: 832, y2: 190 },
  { id: 'e6', x1: 888, y1: 190, x2: 982, y2: 190 },
  { id: 'e7', x1: 1038, y1: 190, x2: 1132, y2: 190 },
]

const TIMELINE: Frame[] = [
  { type: 'node', ids: ['start'], caption: 'Empezando workflow...', delay: 500 },
  { type: 'edge', ids: ['e1'], delay: 320 },
  { type: 'node', ids: ['leer'], caption: 'Leyendo los archivos nuevos de la carpeta de entrada...', delay: 500 },
  { type: 'edge', ids: ['e2a', 'e2b', 'e2c'], delay: 380 },
  {
    type: 'node',
    ids: ['foto', 'video', 'doc'],
    caption: 'Detectando el tipo de archivo: foto, vídeo o documento',
    delay: 600,
  },
  { type: 'edge', ids: ['e3a', 'e3b', 'e3c'], delay: 380 },
  { type: 'node', ids: ['switch'], caption: 'Uniendo los resultados...', delay: 500 },
  { type: 'edge', ids: ['e4'], delay: 320 },
  { type: 'node', ids: ['procesar'], caption: 'Procesando y preparando el contenido para su publicación en redes...', delay: 500 },
  { type: 'edge', ids: ['e5'], delay: 320 },
  { type: 'node', ids: ['publicar'], caption: 'Publicando automáticamente en redes sociales...', delay: 500 },
  { type: 'edge', ids: ['e6'], delay: 320 },
  { type: 'node', ids: ['registrar'], caption: 'Guardando el registro de la acción realizada...', delay: 500 },
  { type: 'edge', ids: ['e7'], delay: 320 },
  { type: 'node', ids: ['notificar'], caption: 'Enviando la notificación final por email...', delay: 500 },
]

const LAST_TICK = TIMELINE.length - 1
const IDLE_CAPTION = 'Pulsa en el nodo Start para ejecutar el workflow.'

function elbow(x1: number, y1: number, x2: number, y2: number, r = 16) {
  if (y1 === y2) return `M ${x1} ${y1} L ${x2} ${y2}`
  const midX = (x1 + x2) / 2
  const dir = y2 > y1 ? 1 : -1
  return `M ${x1} ${y1} L ${midX - r} ${y1} Q ${midX} ${y1} ${midX} ${y1 + r * dir} L ${midX} ${
    y2 - r * dir
  } Q ${midX} ${y2} ${midX + r} ${y2} L ${x2} ${y2}`
}

export function AutomationWorkflow() {
  const [tick, setTick] = useState(-1)
  const [done, setDone] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    if (tick < 0) return
    const frame = TIMELINE[tick]
    if (tick === LAST_TICK) {
      timer.current = setTimeout(() => setDone(true), frame.delay + 300)
      return () => clearTimeout(timer.current)
    }
    timer.current = setTimeout(() => setTick((t) => t + 1), frame.delay)
    return () => clearTimeout(timer.current)
  }, [tick])

  const running = tick >= 0 && tick < LAST_TICK
  const idle = tick === -1

  const { activeNodes, activeEdges, caption } = useMemo(() => {
    const nodes = new Set<NodeId>()
    const edges = new Set<string>()
    let cap = IDLE_CAPTION

    if (tick >= 0) {
      for (let i = 0; i <= tick; i++) {
        const f = TIMELINE[i]
        if (f.type === 'node') {
          f.ids.forEach((id) => nodes.add(id))
          cap = f.caption
        } else {
          f.ids.forEach((id) => edges.add(id))
        }
      }
    }

    return { activeNodes: nodes, activeEdges: edges, caption: cap }
  }, [tick])

  const handleStart = () => {
    if (running) return
    setDone(false)
    setTick(-1)
    requestAnimationFrame(() => setTick(0))
  }

  return (
    <div className="mx-auto mb-16 w-full max-w-5xl">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-[#0b0a12]">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(168,85,247,0.16) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        />
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#0b0a12] to-transparent sm:hidden" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#0b0a12] to-transparent sm:hidden" />
        <div className="relative overflow-x-auto px-4 py-8">
          <div
            className="relative mx-auto"
            style={{ width: CANVAS_W, height: CANVAS_H }}
          >
            <svg
              width={CANVAS_W}
              height={CANVAS_H}
              viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
              className="absolute inset-0"
            >
              <defs>
                {/* SOLUCIÓN: filterUnits="userSpaceOnUse" evita que las líneas con altura 0 anulen el filtro */}
                <filter
                  id="wf-glow"
                  filterUnits="userSpaceOnUse"
                  x="0"
                  y="0"
                  width={CANVAS_W}
                  height={CANVAS_H}
                >
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {EDGES.map((e) => {
                const d = elbow(e.x1, e.y1, e.x2, e.y2)
                const active = activeEdges.has(e.id)

                return (
                  <g key={e.id}>
                    {/* Línea base gris */}
                    <path
                      d={d}
                      fill="none"
                      stroke="#2a2735"
                      strokeWidth={2}
                    />
                    {/* Línea verde activa */}
                    <path
                      d={d}
                      fill="none"
                      stroke="#34d399"
                      strokeWidth={2.5}
                      filter={active ? 'url(#wf-glow)' : undefined}
                      style={{
                        opacity: active ? 1 : 0,
                        transition: 'opacity 300ms ease-in-out',
                      }}
                    />
                  </g>
                )
              })}
            </svg>
            {NODES.map((node) => {
              const nodeActive = activeNodes.has(node.id)
              const Icon = node.icon
              const isStart = node.id === 'start'
              return (
                <div
                  key={node.id}
                  className="absolute flex w-20 flex-col items-center gap-2"
                  style={{ left: node.x - 40, top: node.y - HALF }}
                >
                  <div
                    className={[
                      'relative flex h-14 w-14 items-center justify-center rounded-2xl border transition-all duration-500',
                      nodeActive
                        ? 'border-violet-400/70 bg-violet-500/15 text-violet-300'
                        : 'border-border bg-white/[0.03] text-muted-foreground',
                    ].join(' ')}
                    style={
                      nodeActive
                        ? {
                            boxShadow:
                              '0 0 0 1px rgba(167,139,250,0.25), 0 0 24px 4px rgba(139,92,246,0.5)',
                          }
                        : undefined
                    }
                  >
                    <Icon className="size-5" strokeWidth={1.75} />
                    {isStart && (
                      <>
                        {idle && (
                          <span className="absolute -bottom-1.5 -right-1.5 size-6 animate-ping rounded-full bg-violet-500/60" />
                        )}
                        <button
                          type="button"
                          onClick={handleStart}
                          disabled={running}
                          aria-label="Iniciar simulación del workflow"
                          className={[
                            'absolute -bottom-1.5 -right-1.5 z-10 flex size-6 items-center justify-center rounded-full border shadow-md transition-colors',
                            idle
                              ? 'border-violet-300/60 bg-violet-500 text-white hover:bg-violet-400'
                              : 'border-violet-400/60 bg-violet-500/80 text-white',
                          ].join(' ')}
                        >
                          <Play className="size-3 translate-x-[1px]" fill="currentColor" strokeWidth={0} />
                        </button>
                      </>
                    )}
                  </div>
                  <span
                    className={[
                      'text-center text-[11px] font-medium leading-tight transition-colors duration-500',
                      nodeActive ? 'text-foreground' : 'text-muted-foreground',
                    ].join(' ')}
                  >
                    {node.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
        <div className="relative border-t border-white/5 bg-black/40 px-6 py-4">
          <p className="flex items-center gap-2 font-mono text-sm text-emerald-300/90">
            <span className="text-violet-400">❯</span>
            <span>{caption}</span>
            {running && <span className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-emerald-300/80" />}
          </p>
        </div>
      </div>
      <p
        className={[
          'mt-6 text-center font-heading text-lg font-semibold transition-all duration-700',
          done ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0',
        ].join(' ')}
      >
        <span className="bg-gradient-to-r from-violet-400 to-primary bg-clip-text text-transparent">
          Automatizaciones que trabajan por ti.
        </span>
      </p>
    </div>
  )
}