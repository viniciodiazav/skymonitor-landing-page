import { Resend } from "resend";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, budget, comments } = body;

    // Validación de campos requeridos
    if (!name || typeof name !== "string" || !name.trim()) {
      return Response.json(
        { error: "Por favor ingresa tu nombre." },
        { status: 400 }
      );
    }

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return Response.json(
        { error: "Por favor ingresa un correo electrónico válido." },
        { status: 400 }
      );
    }

    if (!phone || typeof phone !== "string" || !phone.trim()) {
      return Response.json(
        { error: "Por favor ingresa un número de celular de contacto." },
        { status: 400 }
      );
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return Response.json(
        {
          error:
            "El servicio de envío de correos no está configurado (falta RESEND_API_KEY). Por favor agrega tu clave en .env.local.",
        },
        { status: 500 }
      );
    }

    const resend = new Resend(apiKey);
    const toEmail = process.env.RESEND_TO_EMAIL || "contacto@skymotion.com.mx";
    const fromEmail =
      process.env.RESEND_FROM_EMAIL || "Skymotion <onboarding@resend.dev>";

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      replyTo: email.trim(),
      subject: `Nueva solicitud de cotización: ${name.trim()}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
          <h2 style="color: #0f172a; margin-top: 0; padding-bottom: 12px; border-bottom: 2px solid #f1f5f9;">Nueva Solicitud de Cotización</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #475569; width: 140px;">Nombre:</td>
              <td style="padding: 8px 0; color: #0f172a;">${escapeHtml(name.trim())}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #475569;">Correo:</td>
              <td style="padding: 8px 0; color: #0f172a;"><a href="mailto:${escapeHtml(email.trim())}" style="color: #0f172a;">${escapeHtml(email.trim())}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #475569;">Celular:</td>
              <td style="padding: 8px 0; color: #0f172a;"><a href="tel:${escapeHtml(phone.trim())}" style="color: #0f172a;">${escapeHtml(phone.trim())}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #475569;">Presupuesto:</td>
              <td style="padding: 8px 0; color: #0f172a;">${escapeHtml(budget || "No especificado")}</td>
            </tr>
          </table>

          <h3 style="color: #1e293b; margin-top: 24px; margin-bottom: 8px; font-size: 16px;">Comentarios del cliente:</h3>
          <div style="background-color: #f8fafc; border-left: 4px solid #0f172a; padding: 12px 16px; border-radius: 4px; color: #334155; line-height: 1.5; white-space: pre-wrap;">${
            comments && comments.trim()
              ? escapeHtml(comments.trim())
              : "<em>Sin comentarios adicionales</em>"
          }</div>
          
          <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 24px 0 16px;" />
          <p style="font-size: 12px; color: #94a3b8; margin: 0;">Mensaje enviado automáticamente desde la Landing Page de Skymotion.</p>
        </div>
      `,
    });

    if (error) {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json({ success: true, data });
  } catch {
    return Response.json(
      { error: "Ocurrió un error inesperado al procesar la solicitud." },
      { status: 500 }
    );
  }
}
