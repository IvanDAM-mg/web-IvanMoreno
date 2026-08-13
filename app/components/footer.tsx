import { Code2 } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-border py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
        <a href="#inicio" className="flex items-center gap-2 font-heading font-bold">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Code2 className="size-4" />
          </span>
          Iván Moreno Giles
        </a>
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} · Página Web de Iván Moreno Giles
        </p>
      </div>
    </footer>
  )
}
