import { Code2 } from 'lucide-react'

export function Footer() {
  return (
    <div className="rd">
      <footer>
        <a href="#inicio" className="brand">
          <span className="logo">
            <Code2 className="size-4" aria-hidden="true" />
          </span>
          Iván Moreno Giles
        </a>
        <span>© {new Date().getFullYear()} · Página Web de Iván Moreno Giles</span>
      </footer>
    </div>
  )
}