'use client'

import { useState, type FormEvent } from 'react'
import { Check, Loader2, Send } from 'lucide-react'

/* DATOS DE CONTACTO*/
const INFO = [
  { label: 'Email', value: 'imorenogiles3@gmail.com', href: 'mailto:imorenogiles3@gmail.com', copy: true },
  { label: 'Ubicación', value: 'España', copy: false },
  { label: 'Teléfono', value: '+34 684 16 44 51', href: 'tel:+34684164451', copy: true },
]

/* BOTÓN copiar */
function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState('Copiar')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setLabel('Copiado')
    } catch {
      setLabel('No se pudo')
    }
    setTimeout(() => setLabel('Copiar'), 1600) // vuelve al texto normal tras 1,6 s
  }

  return (
    <button type="button" className="copy" onClick={copy}>
      {label}
    </button>
  )
}

/* COMPONENTE Contact*/
export function Contact() {
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  //mensaje de error
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault() // evita que el navegador recargue la página al enviar el formulario
    setLoading(true)
    setError('')

    //Formulario
    const form = e.currentTarget
    const formData = new FormData(form)

    const payload = {
      name: formData.get('name'),
      email: formData.get('email'),
      message: formData.get('message'),
    }

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (res.ok && data.ok) {
        setSent(true)
        form.reset()
        setTimeout(() => setSent(false), 4000)
      } else {
        console.error('Error en el envío:', data)
        // "?." (encadenamiento opcional): si data.error no existe, no rompe, devuelve undefined.
        setError(data.error?.message || 'Hubo un error al enviar el mensaje. Inténtalo de nuevo.')
      }
    } catch (err) {
      console.error('Error de red:', err)
      setError('Error de conexión al enviar el mensaje.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rd">
      <section className="section" id="contacto">
        <div className="sec-head rv">
          <p className="eyebrow">Contacto</p>
          <h2>Contacta directamente conmigo</h2>
          <p>¿Buscas un desarrollador para tu proyecto? Puedo ayudarte. Respondo en menos de 24 horas.</p>
        </div>

        <div className="contact">
          <div className="info rv">
            {INFO.map((it) => (
              <div className="row" key={it.label}>
                <div>
                  <span className="lb">{it.label}</span>
                  <span className="val">
                    {it.href ? <a href={it.href}>{it.value}</a> : it.value}
                  </span>
                </div>
                {it.copy && <CopyButton text={it.value} />}
              </div>
            ))}
          </div>

          <form className="rv" style={{ ['--d' as string]: '.1s' }} onSubmit={handleSubmit}>
            <div className="field">
              <input id="name" name="name" required placeholder=" " autoComplete="name" />
              <label htmlFor="name">Nombre</label>
            </div>
            <div className="field">
              <input id="email" name="email" type="email" required placeholder=" " autoComplete="email" />
              <label htmlFor="email">Email</label>
            </div>
            <div className="field">
              <textarea id="message" name="message" required rows={5} placeholder=" " />
              <label htmlFor="message">Mensaje</label>
            </div>

            {/* disabled={sent || loading}: mientras envía o justo después de enviar, no se puede
                pulsar otra vez (evita mensajes duplicados). */}
            <button
              type="submit"
              className="btn primary"
              style={{ width: '100%', justifyContent: 'center' }}
              disabled={sent || loading}
              data-mag
            >
              {/* Estados del btn */}
              {loading ? (
                <>
                  <Loader2 className="size-5 animate-spin" /> Enviando...
                </>
              ) : sent ? (
                <>
                  <Check className="size-5" /> ¡Mensaje enviado!
                </>
              ) : (
                <>
                  <Send className="size-5" /> Enviar mensaje
                </>
              )}
            </button>

            <p className="note" role="status" style={{ color: '#ffb86b' }}>
              {error}
            </p>
          </form>
        </div>
      </section>
    </div>
  )
}