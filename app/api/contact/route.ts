import { NextResponse } from 'next/server'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { name, email, message } = body

    if (!name || !email || !message) {
      return NextResponse.json(
        { ok: false, error: 'Faltan campos por rellenar.' },
        { status: 400 }
      )
    }

    // Petición a Resend
    const { data, error } = await resend.emails.send({
      from: 'Portfolio <onboarding@resend.dev>',
      to: ['imorenogiles3@gmail.com'], // Debe ser el correo con el que te creaste la cuenta en Resend
      replyTo: email,
      subject: `Nuevo mensaje de ${name}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                background-color: #0b0a12;
                color: #e2e8f0;
                margin: 0;
                padding: 40px 20px;
              }
              .container {
                max-width: 580px;
                margin: 0 auto;
                background-color: #13111c;
                border: 1px solid #2a2735;
                border-radius: 16px;
                padding: 32px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.5);
              }
              .badge {
                display: inline-block;
                background-color: rgba(168, 85, 247, 0.15);
                color: #a855f7;
                border: 1px solid rgba(168, 85, 247, 0.3);
                font-size: 12px;
                font-weight: 600;
                padding: 4px 12px;
                border-radius: 9999px;
                text-transform: uppercase;
                letter-spacing: 0.05em;
                margin-bottom: 20px;
              }
              h1 {
                font-size: 22px;
                font-weight: 700;
                color: #ffffff;
                margin: 0 0 24px 0;
              }
              .field {
                margin-bottom: 20px;
              }
              .label {
                font-size: 11px;
                text-transform: uppercase;
                color: #94a3b8;
                font-weight: 600;
                letter-spacing: 0.05em;
                margin-bottom: 6px;
              }
              .value {
                font-size: 15px;
                color: #f8fafc;
                background-color: rgba(255,255,255,0.03);
                border: 1px solid #2a2735;
                padding: 12px 16px;
                border-radius: 10px;
              }
              .message-box {
                font-size: 14px;
                line-height: 1.6;
                color: #cbd5e1;
                background-color: rgba(255,255,255,0.03);
                border: 1px solid #2a2735;
                padding: 16px;
                border-radius: 10px;
                white-space: pre-wrap;
              }
              .footer {
                margin-top: 32px;
                padding-top: 20px;
                border-top: 1px solid #2a2735;
                text-align: center;
                font-size: 12px;
                color: #64748b;
              }
              .reply-btn {
                display: inline-block;
                margin-top: 20px;
                background-color: #a855f7;
                color: #ffffff !important;
                text-decoration: none;
                font-weight: 600;
                font-size: 14px;
                padding: 12px 24px;
                border-radius: 10px;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <span class="badge">Contacto Portfolio</span>
              <h1>¡Tienes una nueva propuesta! 🚀</h1>
              
              <div class="field">
                <div class="label">Nombre del cliente</div>
                <div class="value">${name}</div>
              </div>

              <div class="field">
                <div class="label">Correo electrónico</div>
                <div class="value">${email}</div>
              </div>

              <div class="field">
                <div class="label">Mensaje</div>
                <div class="message-box">${message}</div>
              </div>

              <a href="mailto:${email}" class="reply-btn">Responder a ${name}</a>

              <div class="footer">
                Mensaje recibido desde el formulario de contacto de tu Web.
              </div>
            </div>
          </body>
        </html>
      `,
    })

    if (error) {
      console.error('Error devuelto por Resend API:', error)
      return NextResponse.json({ ok: false, error }, { status: 400 })
    }

    return NextResponse.json({ ok: true, data })
  } catch (error) {
    console.error('Error interno del servidor:', error)
    return NextResponse.json(
      { ok: false, error: 'Error del servidor' },
      { status: 500 }
    )
  }
}