import { Smartphone, LayoutTemplate, Server, Database, Wrench, Workflow } from 'lucide-react'

/* ── DATOS ── */
const CDN = 'https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons'

type Tech = { slug: string; name: string; invert?: boolean }
type Group = { label: string; icon: typeof Smartphone; items: Tech[] }

const groups: Group[] = [
  { label: 'Móvil', icon: Smartphone, items: [
    { slug: 'flutter', name: 'Flutter' },
    { slug: 'dart', name: 'Dart' },
    { slug: 'kotlin', name: 'Kotlin' },
    { slug: 'android-studio', name: 'Android Studio' },
  ] },
  { label: 'Interfaz', icon: LayoutTemplate, items: [
    { slug: 'react', name: 'React' },
    { slug: 'nextjs', name: 'Next.js', invert: true },
    { slug: 'angular', name: 'Angular' },
    { slug: 'html5', name: 'HTML5' },
    { slug: 'css3', name: 'CSS3' },
    { slug: 'javascript', name: 'JavaScript' },
    { slug: 'typescript', name: 'TypeScript' },
    { slug: 'bootstrap', name: 'Bootstrap' },
  ] },
  { label: 'Backend', icon: Server, items: [
    { slug: 'spring-boot', name: 'Spring' },
    { slug: 'java', name: 'Java' },
    { slug: 'python', name: 'Python' },
    { slug: 'csharp', name: 'C#' },
  ] },
  { label: 'Base de datos', icon: Database, items: [
    { slug: 'postgresql', name: 'PostgreSQL' },
    { slug: 'mysql', name: 'MySQL' },
    { slug: 'odoo', name: 'Odoo' },
  ] },
  { label: 'Herramientas', icon: Wrench, items: [
    { slug: 'git', name: 'Git' },
    { slug: 'github', name: 'GitHub', invert: true },
    { slug: 'visual-studio-code', name: 'VS Code' },
    { slug: 'intellij-idea', name: 'IntelliJ IDEA' },
    { slug: 'postman', name: 'Postman' },
    { slug: 'netbeans', name: 'NetBeans' },
    { slug: 'unity', name: 'Unity' },
    { slug: 'gnome-terminal', name: 'Terminal' },
  ] },
  { label: 'Automatización', icon: Workflow, items: [{ slug: 'n8n', name: 'n8n' }] },
]

/* ── COMPONENTE PEQUEÑO: el cuadradito con el logo ──
   Lo usan DOS sitios (las tarjetas y la cinta que se mueve), por eso es un componente aparte:
   se escribe una vez y se reutiliza. */
function TechLogo({ item }: { item: Tech }) {
  return (
    <i className="mono ic" style={{ fontStyle: 'normal' }}>
      {/* Usamos <img> normal y no <Image> de Next por dos razones: la imagen viene de OTRO dominio */}
      <img
        src={`${CDN}/${item.slug}/default.svg`}
        alt=""
        width={32}
        height={32}
        loading="lazy"
        /* Los logos negros (Next.js, GitHub) no se verían sobre fondo oscuro: filter invert(1)
           convierte negro en blanco. */
        style={item.invert ? { filter: 'invert(1)' } : undefined}
      />
    </i>
  )
}

/* ── SECCIÓN PRINCIPAL ── */
export function Technologies() {
  return (
    <div className="rd">
      <section className="section" id="tecnologias">
        <div className="sec-head rv">
          <p className="eyebrow">Tecnologías</p>
          <h2>Mi stack de trabajo</h2>
          <p>Mi stack de trabajo como desarrollador full stack.</p>
        </div>

        <div className="stack">
          {groups.map((g, i) => (
            <article key={g.label} className="grp spot rv" style={{ ['--d' as string]: (i % 3) * 0.08 + 's' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <g.icon size={16} aria-hidden="true" />
                {g.label}
              </h3>
              <div className="chips">
                {g.items.map((item) => (
                  <span key={item.slug} className="chip">
                    <TechLogo item={item} />
                    {item.name}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

/* ── EXTRA: LA CINTA QUE SE MUEVE (justo debajo del hero) ──
   Reutiliza los MISMOS datos y el MISMO TechLogo: si añades una tecnología arriba, aparece en las dos.
   Truco: pintamos la lista DOS veces seguidas y el CSS desplaza la tira justo la mitad (-50 %).
   Al llegar al final, la segunda copia está exactamente donde empezó la primera → el bucle no se nota. */
export function TechMarquee() {
  const all = groups.flatMap((g) => g.items) // flatMap: junta todas las listas en una sola
  return (
    <div className="rd">
      <div className="marquee" aria-hidden="true">
        <div className="track">
          {[0, 1].map((copy) =>
            all.map((item) => (
              <span key={copy + item.slug} className="mq">
                <TechLogo item={item} />
                {item.name}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  )
}