// @ts-nocheck
import * as THREE from 'three'
import { ribbonState, clamp } from './util'

/* "Ruido simplex": función matemática que devuelve valores aleatorios PERO suaves (sin saltos).
   Es lo que da ondulación orgánica a la cinta. Código estándar copiado de la literatura . */
const NOISE=[
'vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}',
'vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}',
'vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}',
'vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}',
'float snoise(vec3 v){',
' const vec2 C=vec2(1./6.,1./3.); const vec4 D=vec4(0.,.5,1.,2.);',
' vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);',
' vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);',
' vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;',
' i=mod289(i);',
' vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));',
' float n_=.142857142857; vec3 ns=n_*D.wyz-D.xzx;',
' vec4 j=p-49.*floor(p*ns.z*ns.z);',
' vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.*x_);',
' vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.-abs(x)-abs(y);',
' vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);',
' vec4 s0=floor(b0)*2.+1.; vec4 s1=floor(b1)*2.+1.; vec4 sh=-step(h,vec4(0.));',
' vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;',
' vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);',
' vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));',
' p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;',
' vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.); m=m*m;',
' return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));',
'}'].join('\n');

/* Vertex shader: calcula la posición 3D de cada punto de la cinta a partir de (u, v) = su coordenada en la tira. */
const RIB_VS=['uniform float uTime; uniform float uLen; uniform float uTwist; uniform float uWidth; uniform float uRip;',
'varying vec3 vN; varying vec3 vV; varying float vU;',NOISE,
'vec3 centre(float u,float t){return vec3((u-.5)*uLen,sin(u*3.3+t)*.55+sin(u*7.+t*1.3)*.12,cos(u*2.6-t*.8)*.6);}',
'vec3 P(float u,float v){',
' float t=uTime*.22;',
' vec3 c=vec3(0.); c=centre(u,t);',
' vec3 T=normalize(centre(u+.004,t)-c);',
' vec3 S0=normalize(cross(T,vec3(0.,1.,.001)));',
' vec3 N0=cross(S0,T);',
' float a=u*uTwist*6.2831+t*.7;',
' vec3 S=S0*cos(a)+N0*sin(a);',
' float w=uWidth*(.25+.75*pow(max(sin(3.14159*u),0.),.8));',
' vec3 p=c+S*v*w;',
' p+=cross(S,T)*snoise(vec3(u*4.,v*1.5,t))*uRip*w;',
' return p;',
'}',
'void main(){',
' float u=uv.x; float v=(uv.y-.5)*2.;',
' vec3 p0=P(u,v);',
' vec3 pu=P(u+.004,v)-p0; vec3 pv=P(u,v+.02)-p0;',
' vec3 nn=normalize(cross(pu,pv));',
' vec4 mv=modelViewMatrix*vec4(p0,1.);',
' vN=normalize(normalMatrix*nn); vV=-mv.xyz; vU=u;',
' gl_Position=projectionMatrix*mv;',
'}'].join('\n');
/* Fragment shader: color de cada píxel. Mezcla colores base, reflejos tipo seda y un brillo iridiscente en los bordes. */
const RIB_FS=['uniform vec3 uC1; uniform vec3 uC2; uniform float uOp; varying vec3 vN; varying vec3 vV; varying float vU;',
'void main(){',
' vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;',
' vec3 v=normalize(vV);',
' float nv=clamp(dot(n,v),0.,1.);',
' vec3 R=reflect(-v,n);',
' float e1=smoothstep(-.3,.9,R.y);',
' float e2=smoothstep(.15,1.,dot(R,normalize(vec3(-.5,.45,.8))));',
' float e3=smoothstep(.3,1.,dot(R,normalize(vec3(.7,-.2,.6))));',
' float fres=pow(1.-nv,2.4);',
' float film=nv*2.+R.x*1.3+R.y*.9;',
' vec3 irid=mix(mix(vec3(.43,.16,1.),vec3(.82,.29,1.),.5+.5*sin(film*6.)),vec3(.24,.63,1.),(.5+.5*sin(film*4.+1.))*fres);',
' vec3 base=mix(uC1*.3,uC2*.9,e1);',
' vec3 col=base*(.3+.8*e2)+irid*(.18+fres*.85)+e3*uC2*.35+pow(e2,5.)*.8;',
' float edge=smoothstep(0.,.1,vU)*smoothstep(1.,.9,vU);',
' gl_FragColor=vec4(col,uOp*edge);',
'}'].join('\n');


/* Recibe el <canvas> (lo crea background-ribbon.tsx) y devuelve la función de limpieza. */
export function initRibbon(canvas) {
  // RM: el usuario pidió reducir movimiento → dejamos la cinta quieta (uTime = 0).
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches
  // Renderer con fondo transparente (alpha) para ver el degradado de la página detrás. Sin WebGL: salimos sin romper nada.
  let r
  try { r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }) } catch (e) { return function () {} }
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); r.setClearColor(0x000000, 0)
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .1, 50); cam.position.z = 6
  /* MOODS: par de colores [oscuro, claro] de la cinta en cada sección.
     KF ("keyframes"): posición/rotación/escala/opacidad/forma de la cinta en cada sección. Al cambiar de
     sección, la cinta NO salta: cada valor se va acercando poco a poco al nuevo (ver frame()).
     La clave (inicio, sobre-mi...) debe coincidir con el id de cada <section> de la página. */
  const MOODS = { 'inicio': ['#5a1fb8', '#c25bff'], 'sobre-mi': ['#3f1d99', '#9d6bff'], 'proyectos': ['#6b3dff', '#a58bff'], 'automatizaciones': ['#6a1fd0', '#d9a6ff'], 'tecnologias': ['#4a1a9a', '#b57cff'], 'contacto': ['#7a2bd0', '#ff8ae0'] }
  const KF = {
    'inicio': { x: .5, y: .46, rx: .5, ry: -.6, rz: -.32, s: 1, op: .8, len: 6, tw: .55, w: .62, rip: .22 },
    'sobre-mi': { x: -.62, y: -.08, rx: .3, ry: .5, rz: .5, s: .9, op: .42, len: 5.6, tw: .8, w: .52, rip: .2 },
    'proyectos': { x: .7, y: .55, rx: .4, ry: -.4, rz: -.2, s: .8, op: .12, len: 5, tw: .5, w: .45, rip: .15 },
    'automatizaciones': { x: 0, y: 0, rx: .3, ry: 0, rz: 0, s: .7, op: 0, len: 5, tw: .5, w: .4, rip: .15 },
    'tecnologias': { x: .55, y: -.5, rx: .2, ry: -.7, rz: .3, s: .9, op: .38, len: 5.6, tw: 1, w: .5, rip: .25 },
    'contacto': { x: -.4, y: .38, rx: .4, ry: .4, rz: -.5, s: 1, op: .5, len: 6, tw: .9, w: .58, rip: .25 }
  }
  // cur = color actual (el que se ve); tgt = color objetivo. Cada fotograma cur se acerca un poco a tgt.
  const cur = { c1: new THREE.Color(MOODS.inicio[0]), c2: new THREE.Color(MOODS.inicio[1]) }
  const tgt = { c1: new THREE.Color(MOODS.inicio[0]), c2: new THREE.Color(MOODS.inicio[1]) }
  let section = 'inicio', override = null, hidden = false, alive = true, raf = 0
  // En Proyectos, si hay una app del móvil abierta, la cinta toma SUS colores (ribbonState.override, lo pone lab.ts).
  function applyMood() { const m = (section === 'proyectos' && override) ? override : (MOODS[section] || MOODS.inicio); tgt.c1.set(m[0]); tgt.c2.set(m[1]) }
  // U = los 'uniforms': valores que enviamos a los shaders. Cambiar U.uTime.value anima la cinta.
  const U = { uTime: { value: 0 }, uLen: { value: 6 }, uTwist: { value: .55 }, uWidth: { value: .62 }, uRip: { value: .22 }, uC1: { value: cur.c1 }, uC2: { value: cur.c2 }, uOp: { value: 0 } }
  // Plano de 260×26 segmentos: cuantos más puntos, más suave la curva (el vertex shader mueve cada uno).
  const geo = new THREE.PlaneGeometry(1, 1, 260, 26)
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: RIB_VS, fragmentShader: RIB_FS, transparent: true, side: THREE.DoubleSide, depthWrite: false })
  const ribbon = new THREE.Mesh(geo, mat); ribbon.frustumCulled = false; sc.add(ribbon)
  const cs = {}, k0 = KF.inicio; for (const k in k0) cs[k] = k0[k]; cs.op = 0
  // Tamaño de ventana y posición del ratón (mouse.x/y se acerca a tx/ty para un seguimiento suave).
  let W = 1, H = 1; const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
  function resize() { W = window.innerWidth; H = window.innerHeight; r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix() }
  resize()
  const onPtr = (e) => { mouse.tx = e.clientX / W * 2 - 1; mouse.ty = -(e.clientY / H * 2 - 1) }
  const onVis = () => { hidden = document.hidden }
  window.addEventListener('resize', resize); window.addEventListener('pointermove', onPtr, { passive: true }); document.addEventListener('visibilitychange', onVis)
  /* Observador de secciones: la que cruza el centro de la pantalla se guarda en ribbonState.section
     (rootMargin -45 %/-50 % deja una franja fina en el medio). */
  let io = null
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) ribbonState.section = e.target.id }) }, { rootMargin: '-45% 0px -50% 0px' })
    Object.keys(MOODS).forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s) })
  }
  /* frame: se ejecuta ~60 veces/s. Si la pestaña está oculta o ribbonState.paused (p. ej. dentro de la
     sala 3D de Automatizaciones, para no gastar dos escenas a la vez) no dibuja.
     `a += (b - a) * 0.04` = "acércate un 4 % a b": es la forma sencilla de hacer transiciones suaves (lerp). */
  function frame(now) {
    if (!alive) return
    raf = requestAnimationFrame(frame)
    if (ribbonState.paused || hidden) return
    if (section !== ribbonState.section || override !== ribbonState.override) { section = ribbonState.section; override = ribbonState.override; applyMood() }
    const t = now * .001
    mouse.x += (mouse.tx - mouse.x) * .05; mouse.y += (mouse.ty - mouse.y) * .05
    cur.c1.lerp(tgt.c1, .045); cur.c2.lerp(tgt.c2, .045)
    const kf = KF[section] || KF.inicio
    for (const k in kf) cs[k] += (kf[k] - cs[k]) * .04
    const asp = W / H, hh = Math.tan(20 * Math.PI / 180) * 6, hw = hh * asp, narrow = asp < .85
    ribbon.visible = cs.op > .01
    if (ribbon.visible) {
      ribbon.position.set(cs.x * hw * (narrow ? .5 : 1) + mouse.x * .1, cs.y * hh + mouse.y * .08, 0)
      ribbon.rotation.set(cs.rx + mouse.y * .12, cs.ry + mouse.x * .16, cs.rz)
      ribbon.scale.setScalar(cs.s * (narrow ? .7 : 1))
      U.uTime.value = RM ? 0 : t; U.uLen.value = cs.len; U.uTwist.value = cs.tw; U.uWidth.value = cs.w; U.uRip.value = cs.rip; U.uOp.value = clamp(cs.op * (narrow ? .8 : 1), 0, 1)
      r.render(sc, cam)
    } else { r.clear() }
  }
  raf = requestAnimationFrame(frame)
  // Limpieza al salir
  return function () {
    alive = false; cancelAnimationFrame(raf)
    window.removeEventListener('resize', resize); window.removeEventListener('pointermove', onPtr); document.removeEventListener('visibilitychange', onVis)
    if (io) io.disconnect()
    geo.dispose(); mat.dispose(); r.dispose()
  }
}