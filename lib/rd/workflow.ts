/* ════════════════════════════════════════════════════════════════════════════
   Qué hace, de principio a fin:
     1. Dibuja con Three.js (WebGL) una escena 3D dentro de un <canvas>.
     2. Al principio vemos un nodo de cristal que pone "Automatizaciones".
     3. Al hacer clic: el canvas crece a pantalla completa, el nodo se parte en dos, la cámara
        entra volando y recorre una sala circular.
     4. Dentro hay un workflow de nodos. El botón Start lo ejecuta: paquetes de luz viajan por los
        cables y cada nodo se enciende, mientras una consola va escribiendo lo que ocurre.

   ABREVIATURAS
     R = renderer (el que dibuja)      sc = scene (la escena)       cam = camera
     S = state (estado de la animación) ND = nodos del workflow      EDGES = cables
     M(...) = crea un material          GT = textura de brillo suave   ee/ss = curvas de suavizado
     NY = altura del nodo de entrada    FZ = posición Z de la fachada  RING = radio de la sala
   ════════════════════════════════════════════════════════════════════════════ */
// @ts-nocheck
import * as THREE from 'three'
import { $, clamp, track, ribbonState } from './util'

/* Esta función es lo que arranca useOnce desde automation-workflow.tsx.
   Hace TODO el montaje y devuelve (al final del archivo) una función de limpieza. */
export function initWorkflow() {
  var alive = true,
    offs = []
  /*WebGLRenderer convierte la escena 3D en píxeles usando la tarjeta gráfica. Si
     el navegador no soporta WebGL (en ese caso mostramos el aviso y salimos sin romper la página). */
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches
  function on(t, e, f, o) {
    t.addEventListener(e, f, o)
    offs.push(function () {
      t.removeEventListener(e, f, o)
    })
  }
  /* ── Piezas del HTML que ya dibuja automation-workflow.tsx ──
     frame = el recuadro clicable | stageEl = el escenario (crece a pantalla completa) | canvas = donde dibuja Three
     con = la consola de texto | closeBtn / runBtn = botones Cerrar y Start */
  var frame = $('#doorFrame'),
    stageEl = $('#doorStage'),
    canvas = $('#doorCanvas'),
    con = $('#console'),
    closeBtn = $('#stageClose'),
    runBtn = $('#runBtn')

  var R
  try {
    R = new THREE.WebGLRenderer({ canvas: canvas, antialias: true })
  } catch (e) {
    frame.classList.add('no-door')
    return function () {}
  }
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  R.toneMapping = THREE.ACESFilmicToneMapping
  R.toneMappingExposure = 1.25
  /* ── ESCENA Y CÁMARA ──
     La escena es el "mundo" donde colocas objetos; la cámara decide desde dónde lo ves.
     · toneMapping (ACESFilmic): mapea los brillos como una cámara de cine.
     · fog (niebla): lo lejano se funde con el color de fondo.
     · PerspectiveCamera(50, ...): 50° de campo de visión; lo cercano se ve grande, lo lejano pequeño. */
  var BGC = 0x07030f,
    sc = new THREE.Scene()
  sc.background = new THREE.Color(BGC)
  sc.fog = new THREE.Fog(BGC, 34, 110)
  var cam = new THREE.PerspectiveCamera(50, 2, 0.1, 300)
  var redraws = []
  /* ── HELPERS DE MATERIALES Y TEXTURAS ──
     ctex: dibuja con Canvas 2D (como un Paint) y lo convierte en textura 3D. Así los letreros y
     degradados se crean con código, sin archivos de imagen. */
  function ctex(w, h, fn) {
    var c = document.createElement('canvas')
    c.width = w
    c.height = h
    var g = c.getContext('2d')
    fn(g, w, h)
    var t = new THREE.CanvasTexture(c)
    t.anisotropy = 4
    return t
  }
  function M(c, o) {
    return new THREE.MeshStandardMaterial(
      Object.assign({ color: c, roughness: 0.5, metalness: 0.1 }, o || {}),
    )
  }
  var GT = ctex(128, 128, function (g, w, h) {
    var gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
    gr.addColorStop(0, 'rgba(255,255,255,1)')
    gr.addColorStop(0.35, 'rgba(255,255,255,.32)')
    gr.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = gr
    g.fillRect(0, 0, w, h)
  })

  /* ── ILUMINACIÓN CON ENTORNO ── */
  try {
    var pm = new THREE.PMREMGenerator(R),
      es = new THREE.Scene()
    es.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(30, 32, 16),
        new THREE.MeshBasicMaterial({
          side: THREE.BackSide,
          map: ctex(4, 256, function (g, w, h) {
            var gr = g.createLinearGradient(0, 0, 0, h)
            gr.addColorStop(0, '#2a1458')
            gr.addColorStop(0.5, '#0b0618')
            gr.addColorStop(1, '#04020a')
            g.fillStyle = gr
            g.fillRect(0, 0, w, h)
          }),
        }),
      ),
    )
    ;[
      [14, 6, -14, 12, 10, 0xb98cff, 3.4],
      [10, 10, 16, 6, -8, 0xff9de8, 2.2],
      [30, 3, 0, 20, 0, 0xe8d8ff, 2.6],
      [12, 4, 0, -6, 14, 0x7f6bff, 1.8],
    ].forEach(function (p) {
      var m = new THREE.Mesh(
        new THREE.PlaneGeometry(p[0], p[1]),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(p[5]).multiplyScalar(p[6]),
          side: THREE.DoubleSide,
        }),
      )
      m.position.set(p[2], p[3], p[4])
      m.lookAt(0, 0, 0)
      es.add(m)
    })
    sc.environment = pm.fromScene(es, 0.03).texture
    pm.dispose()
  } catch (e) {}

  /* ── LUCES ──
 "li" empieza apagada (intensidad 0) y se enciende cuando el nodo se abre, para iluminar la sala. */
  sc.add(new THREE.AmbientLight(0x6a4cb0, 0.35))
  var lc = new THREE.PointLight(0xc79bff, 1.3, 50, 1.5)
  lc.position.set(0, 10, 0)
  sc.add(lc)
  var ld = new THREE.PointLight(0xb57cff, 1.1, 46, 1.6)
  ld.position.set(0, 6, 26)
  sc.add(ld)
  var li = new THREE.PointLight(0xffe4ff, 0, 34, 1.4)
  li.position.set(0, 4.6, 11)
  sc.add(li)

  var ground = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 400),
    M(0x07030f, { metalness: 0.9, roughness: 0.22 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.02
  sc.add(ground)
  var pool = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 13),
    new THREE.MeshBasicMaterial({
      map: GT,
      color: 0x9b6bff,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )
  pool.rotation.x = -Math.PI / 2
  pool.position.set(0, 0.02, 24)
  sc.add(pool)
  var st = new THREE.BufferGeometry(),
    sp = []
  for (var i = 0; i < 240; i++) {
    var a = Math.random() * Math.PI * 2,
      e = Math.random() * 1.1 + 0.15,
      rr = 140
    sp.push(Math.cos(a) * rr, Math.sin(e) * rr * 0.7 + 12, Math.sin(a) * rr - 30)
  }
  st.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3))
  sc.add(
    new THREE.Points(
      st,
      new THREE.PointsMaterial({
        size: 1.2,
        color: 0xd9a6ff,
        transparent: true,
        opacity: 0.55,
        fog: false,
        sizeAttenuation: false,
      }),
    ),
  )

  /* FZ = distancia de la fachada. NWd/NHt/NR = ancho, alto y redondeo de las esquinas del nodo.
     NY = altura a la que está el nodo. */
  var FZ = 15.7,
    NWd = 8.6,
    NHt = 4.2,
    NR = 0.55,
    NY = 4.6

  function rrPath(p, w, h, r) {
    var x = -w / 2,
      y = -h / 2
    p.moveTo(x + r, y)
    p.lineTo(x + w - r, y)
    p.quadraticCurveTo(x + w, y, x + w, y + r)
    p.lineTo(x + w, y + h - r)
    p.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
    p.lineTo(x + r, y + h)
    p.quadraticCurveTo(x, y + h, x, y + h - r)
    p.lineTo(x, y + r)
    p.quadraticCurveTo(x, y, x + r, y)
    return p
  }
  var fs = new THREE.Shape()
  fs.moveTo(-34, 0)
  fs.lineTo(34, 0)
  fs.lineTo(34, 26)
  fs.lineTo(-34, 26)
  fs.lineTo(-34, 0)
  var hole = rrPath(new THREE.Path(), NWd + 0.12, NHt + 0.12, NR + 0.04)
  hole.curves.forEach(function () {})
  var hp = hole.getPoints(20).map(function (v) {
    return new THREE.Vector2(v.x, v.y + NY)
  })
  fs.holes.push(new THREE.Path(hp))

  var facade = new THREE.Mesh(
    new THREE.ExtrudeGeometry(fs, { depth: 1.2, bevelEnabled: false }),
    M(0x0b0614, { metalness: 0.85, roughness: 0.34 }),
  )
  facade.position.z = FZ
  sc.add(facade)
  var frameLine = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(
      hp.map(function (v) {
        return new THREE.Vector3(v.x, v.y, 0)
      }),
    ),
    new THREE.LineBasicMaterial({ color: 0xb98cff, transparent: true, opacity: 0.9 }),
  )
  frameLine.position.z = FZ + 1.22
  sc.add(frameLine)
  var seams = [].map(function (y) {
    var l = new THREE.Mesh(
      new THREE.BoxGeometry(68, 0.04, 0.04),
      new THREE.MeshBasicMaterial({ color: 0x7a4cd0, transparent: true, opacity: 0.45 }),
    )
    l.position.set(0, y, FZ + 1.22)
    sc.add(l)
    return l
  })

  /* ════════ EL NODO "Automatizaciones": dos mitades de cristal que se separan ════════
     entryDraw dibuja la cara del nodo en un canvas 2D
     y ese dibujo se pega como textura sobre las dos mitades.
     Al abrir, se desplazan a izquierda y derecha. */
  var entryTex = ctex(2048, 1000, function (g, w, h) {
    entryDraw(g, w, h)
  })
  function entryDraw(g, w, h) {
    var gr = g.createLinearGradient(0, 0, w, h)
    gr.addColorStop(0, '#2a1255')
    gr.addColorStop(1, '#10061f')
    g.fillStyle = gr
    g.fillRect(0, 0, w, h)
    var sh = g.createLinearGradient(0, 0, 0, h * 0.55)
    sh.addColorStop(0, 'rgba(255,255,255,.12)')
    sh.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = sh
    g.fillRect(0, 0, w, h * 0.55)
    g.fillStyle = 'rgba(190,140,255,.06)'
    for (var x = 0; x < w; x += 56)
      for (var y = 0; y < h; y += 56) {
        g.beginPath()
        g.arc(x + 28, y + 28, 2, 0, 6.3)
        g.fill()
      }
    var ig = g.createLinearGradient(150, h / 2 - 170, 520, h / 2 + 170)
    ig.addColorStop(0, '#8a3dff')
    ig.addColorStop(1, '#d9a6ff')
    g.fillStyle = ig
    g.beginPath()
    g.moveTo(190 + 40, h / 2 - 170)
    g.lineTo(490 - 40, h / 2 - 170)
    g.quadraticCurveTo(490, h / 2 - 170, 490, h / 2 - 130)
    g.lineTo(490, h / 2 + 130)
    g.quadraticCurveTo(490, h / 2 + 170, 450, h / 2 + 170)
    g.lineTo(230, h / 2 + 170)
    g.quadraticCurveTo(190, h / 2 + 170, 190, h / 2 + 130)
    g.lineTo(190, h / 2 - 130)
    g.quadraticCurveTo(190, h / 2 - 170, 230, h / 2 - 170)
    g.fill()
    g.fillStyle = '#fff'
    g.beginPath()
    g.moveTo(360, h / 2 - 110)
    g.lineTo(270, h / 2 + 14)
    g.lineTo(335, h / 2 + 14)
    g.lineTo(310, h / 2 + 110)
    g.lineTo(410, h / 2 - 26)
    g.lineTo(345, h / 2 - 26)
    g.closePath()
    g.fill()
    g.fillStyle = '#f5eeff'
    g.textAlign = 'left'
    g.textBaseline = 'middle'
    g.font = '800 128px Syne, "DM Sans", sans-serif'
    g.fillText('Automatizaciones', 560, h / 2 - 6)
    g.fillStyle = '#b4a5d0'
    g.font = '500 52px "JetBrains Mono", monospace'
    g.fillText('workflow · n8n', 566, h / 2 + 110)
  }
  redraws.push(function () {
    var c = entryTex.image
    entryDraw(c.getContext('2d'), c.width, c.height)
    entryTex.needsUpdate = true
  })
  /* "entry" agrupa las dos mitades. halves[] guarda cada mitad y su lado (-1 izquierda, +1 derecha). */
  var entry = new THREE.Group()
  entry.position.set(0, NY, FZ + 0.55)
  sc.add(entry)
  function halfShape(side) {
    var s = new THREE.Shape(),
      w = NWd / 2,
      h = NHt / 2,
      r = NR
    if (side < 0) {
      s.moveTo(0, -h)
      s.lineTo(-w + r, -h)
      s.quadraticCurveTo(-w, -h, -w, -h + r)
      s.lineTo(-w, h - r)
      s.quadraticCurveTo(-w, h, -w + r, h)
      s.lineTo(0, h)
      s.lineTo(0, -h)
    } else {
      s.moveTo(0, -h)
      s.lineTo(w - r, -h)
      s.quadraticCurveTo(w, -h, w, -h + r)
      s.lineTo(w, h - r)
      s.quadraticCurveTo(w, h, w - r, h)
      s.lineTo(0, h)
      s.lineTo(0, -h)
    }
    return s
  }
  var bodyMat = M(0x120a24, { metalness: 0.8, roughness: 0.26 }),
    faceMat = new THREE.MeshBasicMaterial({ map: entryTex, color: 0xcccccc }),
    halves = []
  ;[-1, 1].forEach(function (side) {
    var g = new THREE.Group()
    entry.add(g)
    var sh = halfShape(side)
    g.add(
      new THREE.Mesh(
        new THREE.ExtrudeGeometry(sh, {
          depth: 0.5,
          bevelEnabled: true,
          bevelThickness: 0.05,
          bevelSize: 0.05,
          bevelSegments: 3,
          curveSegments: 16,
        }),
        bodyMat,
      ),
    )
    var fg = new THREE.ShapeGeometry(sh, 16),
      pa = fg.attributes.position,
      uv = fg.attributes.uv
    for (var i = 0; i < pa.count; i++) uv.setXY(i, (pa.getX(i) + NWd / 2) / NWd, (pa.getY(i) + NHt / 2) / NHt)
    var face = new THREE.Mesh(fg, faceMat)
    face.position.z = 0.585
    g.add(face)
    var ln = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(
        sh.getPoints(16).map(function (v) {
          return new THREE.Vector3(v.x, v.y, 0)
        }),
      ),
      new THREE.LineBasicMaterial({ color: 0xd9a6ff, transparent: true, opacity: 0.9 }),
    )
    ln.position.z = 0.6
    g.add(ln)
    var port = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xf3e2ff }),
    )
    port.position.set((side * NWd) / 2, 0, 0.62)
    g.add(port)
    var pg = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: GT,
        color: 0xc79bff,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    )
    pg.scale.set(1.6, 1.6, 1)
    pg.position.copy(port.position)
    g.add(pg)
    halves.push({ g: g, side: side, glow: pg })
  })
  var halo = new THREE.Mesh(
    new THREE.PlaneGeometry(NWd * 1.9, NHt * 2.4),
    new THREE.MeshBasicMaterial({
      map: GT,
      color: 0x9b4dff,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )
  halo.position.z = 0.62
  entry.add(halo)
  var openGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(NWd, NHt),
    new THREE.MeshBasicMaterial({
      color: 0xe9d4ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )
  openGlow.position.set(0, NY, FZ + 0.3)
  sc.add(openGlow)

  /*INTERIOR */
  var HR = 16,
    HH = 14
  var wallT = ctex(1024, 512, function (g, w, h) {
    g.fillStyle = '#0a0516'
    g.fillRect(0, 0, w, h)
    for (var i = 0; i < 64; i++) {
      var gr = g.createLinearGradient(0, 0, 0, h)
      gr.addColorStop(0, 'rgba(190,140,255,0)')
      gr.addColorStop(0.5, 'rgba(190,140,255,.55)')
      gr.addColorStop(1, 'rgba(190,140,255,0)')
      g.fillStyle = gr
      g.fillRect(i * 16 + 7, 0, i % 4 === 0 ? 3 : 1, h)
    }
    g.fillStyle = 'rgba(217,166,255,.45)'
    g.fillRect(0, h * 0.84, w, 2)
    g.fillRect(0, h * 0.16, w, 2)
  })
  wallT.wrapS = THREE.RepeatWrapping
  wallT.repeat.set(3, 1)
  var gap = 0.32
  sc.add(
    Object.assign(
      new THREE.Mesh(
        new THREE.CylinderGeometry(HR, HR, HH, 96, 1, true, gap, Math.PI * 2 - gap * 2),
        M(0x0a0516, {
          map: wallT,
          emissiveMap: wallT,
          emissive: 0xffffff,
          emissiveIntensity: 0.55,
          metalness: 0.6,
          roughness: 0.4,
          side: THREE.BackSide,
        }),
      ),
      {},
    ),
  )
  sc.children[sc.children.length - 1].position.y = HH / 2
  var floorT = ctex(1024, 1024, function (g, w, h) {
    g.fillStyle = '#06030d'
    g.fillRect(0, 0, w, h)
    g.translate(w / 2, h / 2)
    g.strokeStyle = 'rgba(217,166,255,.22)'
    g.lineWidth = 2
    ;[70, 170, 280, 380, 470].forEach(function (rr) {
      g.beginPath()
      g.arc(0, 0, rr, 0, Math.PI * 2)
      g.stroke()
    })
    for (var i = 0; i < 32; i++) {
      g.save()
      g.rotate((i / 32) * Math.PI * 2)
      g.beginPath()
      g.moveTo(170, 0)
      g.lineTo(470, 0)
      g.stroke()
      g.restore()
    }
  })
  var floor = new THREE.Mesh(
    new THREE.CircleGeometry(HR, 96),
    M(0x08040f, {
      map: floorT,
      emissiveMap: floorT,
      emissive: 0x8a5cff,
      emissiveIntensity: 0.25,
      metalness: 0.92,
      roughness: 0.16,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.renderOrder = 2
  sc.add(floor)
  var domeT = ctex(4, 256, function (g, w, h) {
    var gr = g.createLinearGradient(0, h, 0, 0)
    gr.addColorStop(0, '#1a0b3a')
    gr.addColorStop(0.55, '#0b0618')
    gr.addColorStop(1, '#04020a')
    g.fillStyle = gr
    g.fillRect(0, 0, w, h)
  })
  var dome = new THREE.Mesh(
    new THREE.SphereGeometry(HR, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: domeT, side: THREE.BackSide }),
  )
  dome.scale.y = 0.55
  dome.position.y = HH
  sc.add(dome)
  var colM = M(0x1a1030, { metalness: 0.9, roughness: 0.22 }),
    stripM = new THREE.MeshBasicMaterial({ color: 0xc79bff, transparent: true, opacity: 0.85 })
  for (var ci = 0; ci < 18; ci++) {
    var th = (ci / 18) * Math.PI * 2,
      dd = Math.atan2(Math.sin(th), Math.cos(th))
    if (Math.abs(dd) < 0.5) continue
    var cx = Math.sin(th) * 13.8,
      cz = Math.cos(th) * 13.8,
      cl = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, HH - 0.4, 20), colM)
    cl.position.set(cx, (HH - 0.4) / 2, cz)
    sc.add(cl)
    var strip = new THREE.Mesh(new THREE.BoxGeometry(0.05, HH - 1.6, 0.03), stripM)
    strip.position.set(Math.sin(th) * 13.46, (HH - 0.4) / 2, Math.cos(th) * 13.46)
    strip.rotation.y = th
    sc.add(strip)
  }
  ;[4.2, 6.8].forEach(function (rr, i) {
    var rg = new THREE.Mesh(
      new THREE.TorusGeometry(rr, i ? 0.04 : 0.07, 8, 120),
      new THREE.MeshBasicMaterial({ color: i ? 0x9b6bff : 0xf0e0ff }),
    )
    rg.rotation.x = Math.PI / 2
    rg.position.y = 11.6 - i * 0.4
    sc.add(rg)
  })
  var coneT = ctex(4, 128, function (g, w, h) {
    var gr = g.createLinearGradient(0, 0, 0, h)
    gr.addColorStop(0, 'rgba(255,255,255,.9)')
    gr.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = gr
    g.fillRect(0, 0, w, h)
  })
  for (var k = 0; k < 8; k++) {
    var ca = (k / 8) * Math.PI * 2,
      cone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 1.5, 11.4, 24, 1, true),
        new THREE.MeshBasicMaterial({
          map: coneT,
          color: 0xb98cff,
          transparent: true,
          opacity: 0.1,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      )
    cone.position.set(Math.sin(ca) * 4.2, 5.9, Math.cos(ca) * 4.2)
    sc.add(cone)
  }
  /* Partículas de polvo: 320 puntos aleatorios que suben despacio (se mueven en update). */
  var dg = new THREE.BufferGeometry(),
    dp = []
  for (var di = 0; di < 320; di++) {
    var da = Math.random() * Math.PI * 2,
      dr = Math.sqrt(Math.random()) * 15
    dp.push(Math.cos(da) * dr, Math.random() * HH, Math.sin(da) * dr)
  }
  dg.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3))
  var dust = new THREE.Points(
    dg,
    new THREE.PointsMaterial({
      size: 0.07,
      color: 0xe0b8ff,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )
  sc.add(dust)

  /*NODOS
     ND = lista de nodos con su posición: "k" = en qué columna angular de la sala (0 a 7) e "y" = altura.
     EDGES = conexiones [origen, destino] entre nodos. */
  var RING = 11,
    NW = 3.2,
    NH = 1.5,
    wf = new THREE.Group()
  sc.add(wf)
  var ND = [
    { id: 'start', k: 0, y: 3.3, l: ['Start'] },
    { id: 'leer', k: 1, y: 3.3, l: ['Leer', 'carpeta'] },
    { id: 'foto', k: 2, y: 5.6, l: ['¿Es foto?'], tag: 'IF' },
    { id: 'video', k: 2, y: 3.3, l: ['¿Es vídeo?'], tag: 'IF' },
    { id: 'doc', k: 2, y: 1, l: ['¿Es', 'documento?'], tag: 'IF' },
    { id: 'sw', k: 3, y: 3.3, l: ['Switch'], tag: 'SW' },
    { id: 'proc', k: 4, y: 3.3, l: ['Procesar', 'contenido'] },
    { id: 'pub', k: 5, y: 3.3, l: ['Publicar', 'en redes'] },
    { id: 'reg', k: 6, y: 3.3, l: ['Registrar', 'acción'] },
    { id: 'noti', k: 7, y: 3.3, l: ['Notificar', 'email'] },
  ]
  var EDGES = [
    ['start', 'leer'],
    ['leer', 'foto'],
    ['leer', 'video'],
    ['leer', 'doc'],
    ['foto', 'sw'],
    ['video', 'sw'],
    ['doc', 'sw'],
    ['sw', 'proc'],
    ['proc', 'pub'],
    ['pub', 'reg'],
    ['reg', 'noti'],
  ]
  var byId = {},
    COL = { idle: 0x2a1060, active: 0x9b4dff, done: 0x5a2bb0, skip: 0x1a0a35 }
  function glyph(g, id, cx, cy, s) {
    g.save()
    g.translate(cx, cy)
    g.strokeStyle = '#fff'
    g.fillStyle = '#fff'
    g.lineWidth = s * 0.09
    g.lineCap = 'round'
    g.lineJoin = 'round'
    g.beginPath()
    if (id === 'start') {
      g.moveTo(-s * 0.2, -s * 0.3)
      g.lineTo(s * 0.32, 0)
      g.lineTo(-s * 0.2, s * 0.3)
      g.closePath()
      g.fill()
    } else if (id === 'leer') {
      g.moveTo(-s * 0.36, -s * 0.22)
      g.lineTo(-s * 0.12, -s * 0.22)
      g.lineTo(-s * 0.02, -s * 0.12)
      g.lineTo(s * 0.36, -s * 0.12)
      g.lineTo(s * 0.36, s * 0.28)
      g.lineTo(-s * 0.36, s * 0.28)
      g.closePath()
      g.stroke()
    } else if (id === 'foto' || id === 'video' || id === 'doc') {
      g.moveTo(0, -s * 0.36)
      g.lineTo(s * 0.36, 0)
      g.lineTo(0, s * 0.36)
      g.lineTo(-s * 0.36, 0)
      g.closePath()
      g.stroke()
    } else if (id === 'sw') {
      g.moveTo(-s * 0.36, 0)
      g.lineTo(0, 0)
      g.lineTo(s * 0.3, -s * 0.26)
      g.moveTo(0, 0)
      g.lineTo(s * 0.3, s * 0.26)
      g.stroke()
    } else if (id === 'proc') {
      g.arc(0, 0, s * 0.17, 0, 6.3)
      g.stroke()
      for (var i = 0; i < 6; i++) {
        var a = (i / 6) * 6.283
        g.beginPath()
        g.moveTo(Math.cos(a) * s * 0.25, Math.sin(a) * s * 0.25)
        g.lineTo(Math.cos(a) * s * 0.36, Math.sin(a) * s * 0.36)
        g.stroke()
      }
    } else if (id === 'pub') {
      g.moveTo(-s * 0.36, -s * 0.05)
      g.lineTo(s * 0.36, -s * 0.3)
      g.lineTo(s * 0.1, s * 0.3)
      g.lineTo(-s * 0.02, s * 0.05)
      g.closePath()
      g.stroke()
    } else if (id === 'reg') {
      ;[-0.2, 0, 0.2].forEach(function (y) {
        g.moveTo(-s * 0.32, s * y)
        g.lineTo(s * 0.32, s * y)
      })
      g.stroke()
    } else {
      g.rect(-s * 0.36, -s * 0.24, s * 0.72, s * 0.48)
      g.moveTo(-s * 0.36, -s * 0.2)
      g.lineTo(0, s * 0.06)
      g.lineTo(s * 0.36, -s * 0.2)
      g.stroke()
    }
    g.restore()
  }
  /* drawLabel: pinta la tarjeta completa de un nodo (fondo, icono, texto) en su canvas. */
  function drawLabel(n) {
    var c = n.lab,
      g = c.getContext('2d'),
      w = c.width,
      h = c.height
    var gr = g.createLinearGradient(0, 0, w, h)
    gr.addColorStop(0, '#2a1255')
    gr.addColorStop(1, '#11071f')
    g.fillStyle = gr
    g.fillRect(0, 0, w, h)
    var sh = g.createLinearGradient(0, 0, 0, h * 0.55)
    sh.addColorStop(0, 'rgba(255,255,255,.12)')
    sh.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = sh
    g.fillRect(0, 0, w, h * 0.55)
    var ig = g.createLinearGradient(50, h / 2 - 100, 250, h / 2 + 100)
    ig.addColorStop(0, '#8a3dff')
    ig.addColorStop(1, '#d9a6ff')
    g.fillStyle = ig
    g.beginPath()
    g.moveTo(80, h / 2 - 100)
    g.lineTo(220, h / 2 - 100)
    g.quadraticCurveTo(250, h / 2 - 100, 250, h / 2 - 70)
    g.lineTo(250, h / 2 + 70)
    g.quadraticCurveTo(250, h / 2 + 100, 220, h / 2 + 100)
    g.lineTo(80, h / 2 + 100)
    g.quadraticCurveTo(50, h / 2 + 100, 50, h / 2 + 70)
    g.lineTo(50, h / 2 - 70)
    g.quadraticCurveTo(50, h / 2 - 100, 80, h / 2 - 100)
    g.fill()
    glyph(g, n.id, 150, h / 2, 170)
    g.fillStyle = '#f5eeff'
    g.textAlign = 'left'
    g.textBaseline = 'middle'
    g.font = '700 78px "DM Sans", sans-serif'
    var one = n.l.length === 1
    n.l.forEach(function (t, i) {
      g.fillText(t, 290, one ? h / 2 + 2 : h / 2 - 38 + i * 84)
    })
    if (n.tag) {
      g.fillStyle = '#b4a5d0'
      g.font = '500 34px "JetBrains Mono", monospace'
      g.textAlign = 'right'
      g.fillText(n.tag, w - 34, 48)
    }
    n.tex.needsUpdate = true
  }
  function nodeShape() {
    var s = new THREE.Shape()
    rrPath(s, NW, NH, 0.28)
    return s
  }
  var nShape = nodeShape()
  /* Para cada nodo creamos un grupo 3D*/
  ND.forEach(function (n) {
    byId[n.id] = n
    n.th = Math.PI + 0.5 - n.k * 0.46
    n.state = ''
    n.e = 0
    n.sc = 1
    n.op = 1
    n.halo = 0
    n.ci = wf.children.length
    var g = new THREE.Group()
    g.position.set(RING * Math.sin(n.th), n.y, RING * Math.cos(n.th))
    g.lookAt(0, n.y, 0)
    wf.add(g)
    n.g = g
    n.bodyMat = M(0x160c2a, {
      emissive: COL.idle,
      emissiveIntensity: 0.35,
      metalness: 0.8,
      roughness: 0.24,
      transparent: true,
    })
    var body = new THREE.Mesh(
      new THREE.ExtrudeGeometry(nShape, {
        depth: 0.2,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.035,
        bevelSegments: 3,
        curveSegments: 12,
      }),
      n.bodyMat,
    )
    body.position.z = -0.1
    g.add(body)
    n.body = body
    n.edgeMat = new THREE.LineBasicMaterial({ color: 0xb98cff, transparent: true, opacity: 0.7 })
    var el = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(
        nShape.getPoints(12).map(function (v) {
          return new THREE.Vector3(v.x, v.y, 0)
        }),
      ),
      n.edgeMat,
    )
    el.position.z = 0.145
    g.add(el)
    n.lab = document.createElement('canvas')
    n.lab.width = 1024
    n.lab.height = 480
    n.tex = new THREE.CanvasTexture(n.lab)
    n.tex.anisotropy = 4
    drawLabel(n)
    redraws.push(function () {
      drawLabel(n)
    })
    n.faceMat = new THREE.MeshBasicMaterial({ map: n.tex, transparent: true, color: 0xdddddd })
    var fg = new THREE.ShapeGeometry(nShape, 12),
      pa = fg.attributes.position,
      uv = fg.attributes.uv
    for (var i = 0; i < pa.count; i++) uv.setXY(i, (pa.getX(i) + NW / 2) / NW, (pa.getY(i) + NH / 2) / NH)
    var face = new THREE.Mesh(fg, n.faceMat)
    face.position.z = 0.138
    g.add(face)
    n.dotMat = new THREE.MeshBasicMaterial({ color: 0x8a6fc0, transparent: true })
    var dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), n.dotMat)
    dot.position.set(NW / 2 - 0.22, NH / 2 - 0.22, 0.17)
    g.add(dot)
    ;[-1, 1].forEach(function (sd) {
      var p = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xd9a6ff }),
      )
      p.position.set((sd * NW) / 2, 0, 0.05)
      g.add(p)
    })
    n.haloMat = new THREE.MeshBasicMaterial({
      map: GT,
      color: 0xb57cff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    var hl = new THREE.Mesh(new THREE.PlaneGeometry(NW * 2.4, NH * 3), n.haloMat)
    hl.position.z = -0.25
    g.add(hl)
  })
  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(function () {
      redraws.forEach(function (f) {
        f()
      })
    })

  /* ── CABLES ──
     Cada conexión es una curva (CatmullRomCurve3 pasa suavemente por varios puntos) convertida en un tubo fino.
     edgeObj guarda curva + material + estado ('' reposo | 'live' viajando luz | 'done' ya recorrido). */
  var edgeObj = {}
  EDGES.forEach(function (e) {
    var a = byId[e[0]],
      b = byId[e[1]],
      dir = b.th < a.th ? -1 : 1,
      pts = [],
      N = 10,
      t0 = a.th + dir * 0.15,
      t1 = b.th - dir * 0.15
    for (var i = 0; i <= N; i++) {
      var u = i / N,
        uu = u * u * (3 - 2 * u),
        th = t0 + (t1 - t0) * u,
        y = a.y + (b.y - a.y) * uu
      pts.push(new THREE.Vector3((RING - 0.15) * Math.sin(th), y, (RING - 0.15) * Math.cos(th)))
    }
    var curve = new THREE.CatmullRomCurve3(pts),
      mat = new THREE.MeshBasicMaterial({ color: 0xb98cff, transparent: true, opacity: 0.35 })
    wf.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.04, 6, false), mat))
    edgeObj[e.join('>')] = { curve: curve, mat: mat, s: '', o: 0.35, col: new THREE.Color(0xb98cff) }
  })
  /* ── REFLEJO EN EL SUELO ──
     Truco clásico: clonamos todo el workflow, lo invertimos en vertical (scale.y = -1) y queda "debajo"
     del suelo semitransparente: parece un reflejo. */
  var mir = wf.clone(true)
  mir.scale.y = -1
  sc.add(mir)
  mir.traverse(function (o) {
    o.renderOrder = 1
  })
  ND.forEach(function (n) {
    n.gm = mir.children[n.ci]
  })
  var packetG = new THREE.Group(),
    packetGm = new THREE.Group()
  wf.add(packetG)
  mir.add(packetGm)
  /* setNode(id, estado): marca un nodo como '' (reposo), 'active', 'done' o 'skip'. Solo cambia el color objetivo;
     la transición suave la hace update(). */
  function setNode(id, s) {
    var n = byId[id]
    n.state = s
    n.bodyMat.emissive.setHex(
      s === 'active' ? COL.active : s === 'done' ? COL.done : s === 'skip' ? COL.skip : COL.idle,
    )
    n.dotMat.color.setHex(s === 'active' ? 0xffffff : s === 'done' ? 0x7ef0c9 : 0x8a6fc0)
  }
  var ECOL = { '': 0xb98cff, live: 0xf3e2ff, done: 0x9b4dff },
    EOP = { '': 0.35, live: 1, done: 0.85 },
    tmpC = new THREE.Color()

  /* ════════ CÁMARA Y MÁQUINA DE ESTADOS ════════
     S.mode es en qué fase estamos:
         'idle'    → recuadro pequeño, esperando clic
         'opening' → el nodo se abre y la cámara entra (dura T_OPEN = 6.6 s)
         'inside'  → dentro de la sala; puedes arrastrar para mirar alrededor y pulsar Start
         'closing' → vuelta atrás al cerrar */
  var T_OPEN = 6.6,
    S = {
      mode: 'idle',
      t: 0,
      yaw: 0,
      pitch: 0.14,
      dir: -1,
      hover: 0,
      hoverT: 0,
      follow: null,
      followUntil: 0,
      drag: null,
      lastInput: 0,
      running: false,
    }

  function ee(a, b, t) {
    var x = clamp((t - a) / (b - a), 0, 1)
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
  }
  function ss(a, b, t) {
    var x = clamp((t - a) / (b - a), 0, 1)
    return x * x * (3 - 2 * x)
  }
  function wrap(a) {
    while (a > Math.PI) a -= 2 * Math.PI
    while (a < -Math.PI) a += 2 * Math.PI
    return a
  }
  var pos = new THREE.Vector3(),
    look = new THREE.Vector3(),
    dirV = new THREE.Vector3(),
    yawV = new THREE.Vector3()
  /* pose(t, now): coloca la cámara según el tiempo de película.
     · e1 (0–2.1 s): se acerca un poco al nodo.  · e2 (3.2–6.4 s): atraviesa el nodo y entra a la sala.
     · w: mezcla gradual entre "mirar al frente" (cinemática) y "mirar donde diga el usuario" (yaw/pitch).
     · cam.fov sube de 50° a 70° al entrar: el ángulo se abre y la sala se siente más grande. */
  function pose(t, now) {
    var e1 = ee(0, 2.1, t),
      e2 = ee(3.2, 6.4, t),
      sway = (1 - e1) * Math.sin(now * 0.00035) * 0.7
    pos.set(
      sway * (1 - e2),
      NY + 0.4 - S.hover * 0.2 - 1.3 * e1 - 2.1 * e2,
      27 - S.hover * 3 - 9 * e1 - 18 * e2,
    )
    var lz = 10 * e1,
      ly = NY - 0.2
    ly += (3.4 - ly) * e2
    lz += (-10 - lz) * e2
    dirV.set(0, ly - pos.y, lz - pos.z)
    var w = ss(T_OPEN - 1.2, T_OPEN, t)
    if (w > 0) {
      var cp = Math.cos(S.pitch)
      yawV.set(-Math.sin(S.yaw) * cp, Math.sin(S.pitch), -Math.cos(S.yaw) * cp)
      dirV
        .normalize()
        .multiplyScalar(1 - w)
        .add(yawV.multiplyScalar(w))
      pos.x += Math.sin(now * 0.0004) * 0.25 * w
      pos.y += Math.sin(now * 0.0006) * 0.08 * w
    }
    cam.position.copy(pos)
    look.copy(pos).add(dirV.normalize().multiplyScalar(10))
    cam.lookAt(look)
    cam.fov = 50 + 20 * ee(3.6, 6.4, t)
  }
  var cw = 0,
    ch = 0
  /* fit(): ajusta el tamaño interno del canvas si cambió el tamaño visible (pasa al hacer pantalla completa).
     En pantallas verticales (móvil) abre más el ángulo (userFov) para que quepa más sala. */
  function fit() {
    var w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    if (w !== cw || h !== ch) {
      cw = w
      ch = h
      R.setSize(w, h, false)
      cam.aspect = w / h
    }
    cam.userFov = cw / ch < 1 ? 1.55 : 1
  }
  var vis = track(frame, 0.05),
    last = performance.now()

  function update(now) {
    var dt = Math.min(0.05, (now - last) / 1000)
    last = now
    S.hover += (S.hoverT - S.hover) * 0.08
    if (S.mode === 'opening') {
      S.t += dt
      if (S.t >= T_OPEN) {
        S.t = T_OPEN
        S.mode = 'inside'
        stageEl.classList.add('inside')
        S.lastInput = now
      }
    } else if (S.mode === 'closing') {
      S.t -= dt * 1.5
      if (S.t <= 0) {
        S.t = 0
        S.mode = 'idle'
      }
    }
    if (S.mode === 'inside') {
      var calm = now - S.lastInput > 3500 && !S.drag
      if (S.follow) {
        S.yaw += wrap(S.follow.yaw - S.yaw) * (1 - Math.exp(-dt * 2.6))
        S.pitch += (S.follow.pitch - S.pitch) * (1 - Math.exp(-dt * 2.6))
        if (now > S.followUntil && !S.running) S.follow = null
      } else if (calm && !RM) {
        S.yaw += S.dir * 0.085 * dt
        if (S.yaw < -2.9) S.dir = 1
        if (S.yaw > 0.3) S.dir = -1
        S.pitch += (0.14 - S.pitch) * (1 - Math.exp(-dt * 1.5))
      }
      S.yaw = wrap(S.yaw)
    }
    var t = S.t,
      op = ee(1.4, 3.6, t),
      slide = op * (NWd / 2 + 0.35)
    halves.forEach(function (h) {
      h.g.position.x = h.side * slide
      h.glow.material.opacity = 1 - op
    })
    halo.material.opacity = (0.3 + Math.sin(now * 0.003) * 0.08 + S.hover * 0.18) * (1 - op)
    openGlow.material.opacity =
      0.55 *
      Math.sin(Math.PI * clamp((t - 1.4) / 2.6, 0, 1)) *
      Math.sin(Math.PI * clamp((t - 1.4) / 2.6, 0, 1))
    faceMat.color.setScalar(0.8 + S.hover * 0.2 + Math.sin(now * 0.003) * 0.03)
    frameLine.material.opacity = 0.7 + Math.sin(now * 0.003) * 0.2
    li.intensity = 1.4 * ee(1.4, 3.6, t)
    pose(t, now)
    cam.fov = Math.min(105, cam.fov * (cam.userFov || 1))
    cam.updateProjectionMatrix()
    rings = null
    var pa = dust.geometry.attributes.position
    for (var i = 0; i < pa.count; i++) {
      var y = pa.getY(i) + dt * 0.15
      if (y > HH) y = 0
      pa.setY(i, y)
    }
    pa.needsUpdate = true
    ND.forEach(function (n) {
      var s = n.state,
        te = s === 'active' ? 1.3 : s === 'done' ? 0.6 : s === 'skip' ? 0.1 : 0.35,
        th = s === 'active' ? 0.85 : s === 'done' ? 0.16 : 0,
        ts = s === 'active' ? 1.07 : 1,
        to = s === 'skip' ? 0.4 : 1,
        fc = s === 'active' ? 1.25 : s === 'done' ? 1 : 0.85
      if (n.id === 'start' && !S.running && S.mode === 'inside') {
        th = 0.3 + 0.2 * Math.sin(now * 0.004)
        te = 0.6 + 0.3 * Math.sin(now * 0.004)
        fc = 1.05
      }
      n.e += (te - n.e) * 0.14
      n.halo += (th - n.halo) * 0.14
      n.sc += (ts - n.sc) * 0.14
      n.op += (to - n.op) * 0.14
      n.fc = n.fc === undefined ? fc : n.fc + (fc - n.fc) * 0.14
      n.bodyMat.emissiveIntensity = n.e
      n.haloMat.opacity = n.halo
      n.g.scale.setScalar(n.sc)
      n.gm.scale.setScalar(n.sc)
      n.bodyMat.opacity = n.op
      n.faceMat.opacity = n.op
      n.faceMat.color.setScalar(n.fc)
      n.edgeMat.opacity = 0.7 * n.op
      n.dotMat.opacity = n.op
    })
    for (var k in edgeObj) {
      var eo = edgeObj[k]
      tmpC.setHex(ECOL[eo.s])
      eo.col.lerp(tmpC, 0.15)
      eo.mat.color.copy(eo.col)
      eo.o += (EOP[eo.s] - eo.o) * 0.15
      eo.mat.opacity = eo.o
    }
  }
  var rings = null
  /* 
     Si la pestaña está oculta o el recuadro no se ve en pantalla, se salta el dibujo (ahorra batería).
     "alive" lo pone a false la limpieza final para que el bucle muera al salir de la página. */
  function loop(now) {
    if (!alive) return
    requestAnimationFrame(loop)
    if (document.hidden) return
    if (S.mode === 'idle' && !vis.v) return
    fit()
    update(now)
    R.render(sc, cam)
  }
  requestAnimationFrame(loop)

  /* ════════ MOTOR DEL WORKFLOW (lo que ocurre al pulsar Start) ════════
     Usa async/await: el código se lee de arriba abajo como una receta. Si el usuario cierra o reinicia, se para todo */
  var ABORT = { abort: true },
    runId = 0
  var FILES = { foto: 'foto_producto.jpg', video: 'clip_demo.mp4', doc: 'informe_mensual.pdf' },
    LABEL = { foto: '¿Es foto?', video: '¿Es vídeo?', doc: '¿Es documento?' },
    PROC = {
      foto: 'imagen optimizada',
      video: 'vídeo recortado y comprimido',
      doc: 'texto extraído y resumido',
    }
  var MARK = { info: '❯', ok: '✓', skip: '–' }
  function clog(k, t) {
    var p = document.createElement('p')
    p.className = 'ln ' + k
    var s = document.createElement('span')
    s.textContent = MARK[k] || '❯'
    p.appendChild(s)
    p.appendChild(document.createTextNode(t))
    if (k === 'info') con.textContent = ''
    con.appendChild(p)
    con.scrollTop = con.scrollHeight
  }
  function idleLine() {
    con.textContent = ''
    var p = document.createElement('p')
    p.className = 'ln idle'
    var s = document.createElement('span')
    s.textContent = '❯'
    p.appendChild(s)
    p.appendChild(document.createTextNode('Pulsa en el nodo Start para ejecutar el workflow.'))
    con.appendChild(p)
  }

  function sleep(ms) {
    var tok = runId
    return new Promise(function (res, rej) {
      setTimeout(function () {
        tok === runId ? res() : rej(ABORT)
      }, ms)
    })
  }
  /* followNode(id): pide a la cámara que gire suavemente hacia ese nodo mientras se ilumina. */
  function followNode(id) {
    var n = byId[id]
    S.follow = { yaw: wrap(n.th + Math.PI), pitch: Math.atan2(n.y - 1.8, RING) * 0.8 }
    S.followUntil = performance.now() + 4500
  }
  function makePacket() {
    var pk = new THREE.Group(),
      spr = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: GT,
          color: 0xe9d4ff,
          blending: THREE.AdditiveBlending,
          transparent: true,
          depthWrite: false,
        }),
      )
    spr.scale.set(1.2, 1.2, 1)
    pk.add(spr)
    pk.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffffff }),
      ),
    )
    return pk
  }
  /* travel(a, b, ms): lanza un "paquete" de luz a lo largo del cable.
   También se dibuja una copia en el reflejo. Al llegar, el cable pasa a 'done'. */
  function travel(a, b, ms) {
    return new Promise(function (res, rej) {
      var eo = edgeObj[a + '>' + b],
        tok = runId,
        pk = makePacket(),
        pm = makePacket()
      packetG.add(pk)
      packetGm.add(pm)
      pm.traverse(function (o) {
        o.renderOrder = 1
      })
      eo.s = 'live'
      var t0 = performance.now()
      ;(function step(now) {
        if (tok !== runId) {
          packetG.remove(pk)
          packetGm.remove(pm)
          return rej(ABORT)
        }
        var t = clamp((now - t0) / ms, 0, 1),
          e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
          p = eo.curve.getPointAt(e)
        pk.position.copy(p)
        pm.position.copy(p)
        if (t < 1) requestAnimationFrame(step)
        else {
          packetG.remove(pk)
          packetGm.remove(pm)
          eo.s = 'done'
          res()
        }
      })(t0)
    })
  }
  function resetWF() {
    runId++
    S.running = false
    ND.forEach(function (n) {
      setNode(n.id, '')
    })
    for (var k in edgeObj) edgeObj[k].s = ''
    while (packetG.children.length) packetG.remove(packetG.children[0])
    while (packetGm.children.length) packetGm.remove(packetGm.children[0])
  }
  /* play(): la receta del workflow. Elige AL AZAR una de las tres ramas (foto, vídeo o documento) */
  async function play() {
    if (S.running || S.mode !== 'inside') return
    resetWF()
    S.running = true
    var my = runId,
      t0 = performance.now(),
      checks = ['foto', 'video', 'doc'],
      br = checks[Math.floor(Math.random() * 3)]
    try {
      clog('info', 'Workflow iniciado')
      setNode('start', 'active')
      followNode('start')
      await sleep(500)
      setNode('start', 'done')
      await travel('start', 'leer', 600)
      setNode('leer', 'active')
      followNode('leer')
      await sleep(500)
      setNode('leer', 'done')
      clog('ok', 'Leer carpeta · ' + FILES[br] + ' detectado')
      followNode('video')
      await Promise.all(
        checks.map(function (id) {
          return travel('leer', id, 700)
        }),
      )
      checks.forEach(function (id) {
        setNode(id, 'active')
      })
      await sleep(500)
      checks.forEach(function (id) {
        setNode(id, id === br ? 'done' : 'skip')
        clog(id === br ? 'ok' : 'skip', LABEL[id] + ' → ' + (id === br ? 'sí' : 'no'))
      })
      await sleep(250)
      await travel(br, 'sw', 620)
      setNode('sw', 'active')
      followNode('sw')
      await sleep(500)
      setNode('sw', 'done')
      clog('ok', 'Switch → ruta ' + br)
      await travel('sw', 'proc', 580)
      setNode('proc', 'active')
      followNode('proc')
      await sleep(700)
      setNode('proc', 'done')
      clog('ok', 'Procesar contenido · ' + PROC[br])
      await travel('proc', 'pub', 580)
      setNode('pub', 'active')
      followNode('pub')
      await sleep(600)
      setNode('pub', 'done')
      clog('ok', 'Publicar en redes · publicación programada')
      await travel('pub', 'reg', 580)
      setNode('reg', 'active')
      followNode('reg')
      await sleep(500)
      setNode('reg', 'done')
      clog('ok', 'Registrar acción · fila guardada')
      await travel('reg', 'noti', 580)
      setNode('noti', 'active')
      followNode('noti')
      await sleep(550)
      setNode('noti', 'done')
      clog('ok', 'Notificar email · aviso enviado')
      clog('ok', 'Workflow completado en ' + ((performance.now() - t0) / 1000).toFixed(1) + ' s')
    } catch (e) {
      if (e !== ABORT) throw e
    }
    if (my === runId) {
      S.running = false
      S.followUntil = performance.now() + 2500
    }
  }
  runBtn.addEventListener('click', play)

  /* ════════ ABRIR Y CERRAR ════════
     Al abrir, el escenario pasa de ser un recuadro a ocupar toda la pantalla con una transición CSS
     y al cerrar pasa lo contrario */
  var lastFocus = null
  function setRect(r) {
    stageEl.style.top = r.top + 'px'
    stageEl.style.left = r.left + 'px'
    stageEl.style.width = r.width + 'px'
    stageEl.style.height = r.height + 'px'
  }
  function clearRect() {
    ;['top', 'left', 'width', 'height'].forEach(function (p) {
      stageEl.style[p] = ''
    })
    stageEl.classList.remove('full')
  }

  function open() {
    if (S.mode !== 'idle') return
    lastFocus = document.activeElement
    ribbonState.paused = true
    var r = stageEl.getBoundingClientRect()
    setRect(r)
    stageEl.classList.add('full')
    void stageEl.offsetWidth
    stageEl.style.top = '0px'
    stageEl.style.left = '0px'
    stageEl.style.width = '100%'
    stageEl.style.height = '100%'
    document.documentElement.classList.add('lock')
    resetWF()
    idleLine()
    S.yaw = 0
    S.pitch = 0.14
    S.dir = -1
    S.follow = null
    S.hoverT = 0
    if (RM) {
      S.t = T_OPEN
      S.mode = 'inside'
      stageEl.classList.add('inside')
    } else {
      S.t = 0
      S.mode = 'opening'
    }
    setTimeout(
      function () {
        closeBtn.focus({ preventScroll: true })
      },
      RM ? 50 : T_OPEN * 1000,
    )
  }
  function close() {
    if (S.mode === 'idle' || S.mode === 'closing') return
    resetWF()
    stageEl.classList.remove('inside')
    S.mode = 'closing'
    S.follow = null
    setRect(frame.getBoundingClientRect())
    document.documentElement.classList.remove('lock')
    setTimeout(
      function () {
        clearRect()
        ribbonState.paused = false
        S.mode = 'idle'
        if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true })
      },
      RM ? 50 : 1050,
    )
  }
  frame.addEventListener('click', function (e) {
    if (S.mode === 'idle' && !e.target.closest('.hud')) open()
  })
  frame.addEventListener('keydown', function (e) {
    if (S.mode === 'idle' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault()
      open()
    }
  })
  frame.addEventListener('pointerenter', function () {
    if (S.mode === 'idle') S.hoverT = 1
  })
  frame.addEventListener('pointerleave', function () {
    S.hoverT = 0
  })
  closeBtn.addEventListener('click', function (e) {
    e.stopPropagation()
    close()
  })
  on(window, 'keydown', function (e) {
    if (S.mode === 'idle') return
    if (e.key === 'Escape') close()
    else if (S.mode === 'inside') {
      if (e.key === 'ArrowLeft') {
        S.yaw += 0.15
        S.lastInput = performance.now()
        S.follow = null
      } else if (e.key === 'ArrowRight') {
        S.yaw -= 0.15
        S.lastInput = performance.now()
        S.follow = null
      } else if (e.key === 'Tab') {
        var f = [closeBtn, runBtn],
          i = f.indexOf(document.activeElement)
        e.preventDefault()
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus()
      }
    }
  })
  /* ── INTERACCIÓN DENTRO DE LA SALA ──
     Raycaster: lanza un "rayo" desde la cámara hacia donde está el ratón y dice qué objetos 3D atraviesa.
     Así detectamos clics sobre el nodo Start dentro de la escena 3D o el arrastrar */
  var ray = new THREE.Raycaster(),
    nd = new THREE.Vector2()
  function ndc(e) {
    var r = canvas.getBoundingClientRect()
    nd.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1))
  }
  canvas.addEventListener('pointerdown', function (e) {
    if (S.mode !== 'inside') return
    S.drag = { x: e.clientX, y: e.clientY, moved: 0 }
    S.lastInput = performance.now()
    try {
      canvas.setPointerCapture(e.pointerId)
    } catch (_) {}
  })
  canvas.addEventListener('pointermove', function (e) {
    if (S.mode !== 'inside') return
    if (S.drag) {
      var dx = e.clientX - S.drag.x,
        dy = e.clientY - S.drag.y
      S.drag.x = e.clientX
      S.drag.y = e.clientY
      S.drag.moved += Math.abs(dx) + Math.abs(dy)
      S.yaw = wrap(S.yaw + dx * 0.0045)
      S.pitch = clamp(S.pitch + dy * 0.003, -0.35, 0.55)
      S.lastInput = performance.now()
      S.follow = null
    } else {
      ndc(e)
      ray.setFromCamera(nd, cam)
      canvas.style.cursor = ray.intersectObject(byId.start.body).length && !S.running ? 'pointer' : ''
    }
  })
  canvas.addEventListener('pointerup', function (e) {
    if (!S.drag) return
    var moved = S.drag.moved
    S.drag = null
    if (moved < 6 && S.mode === 'inside') {
      ndc(e)
      ray.setFromCamera(nd, cam)
      if (ray.intersectObject(byId.start.body).length) play()
    }
  })
  canvas.addEventListener('pointercancel', function () {
    S.drag = null
  })
  /* Solo para pruebas: deja el estado a la vista en la consola del navegador (window.__dbg). Puedes borrar esta línea. */
  window.__dbg = { DOOR: { state: S } }
  return function () {
    alive = false
    offs.forEach(function (f) {
      f()
    })
    R.dispose()
    ribbonState.paused = false
  }
}