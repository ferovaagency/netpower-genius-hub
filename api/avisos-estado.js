// Dice si los avisos de pedido estan listos, sin mostrar ningun valor.
// Un cron semanal (vercel.json) lo llama porque Brevo desactiva una clave de
// API que pasa 90 dias sin una llamada correcta, y entre pedido y pedido puede
// pasar mas tiempo: el aviso dejaria de salir sin que nadie se entere.
import { destinatarios, remitente, responder } from "./_lib/pedidos.js";

export async function GET() {
  const estado = {
    destinatario: destinatarios().length > 0,
    correo: false,
    wompi: !!process.env.WOMPI_EVENTS_SECRET,
  };
  try {
    if (process.env.BREVO_API_KEY) estado.correo = !!(await remitente());
  } catch (e) {
    console.error("avisos-estado:", e.message);
  }
  const listo = Object.values(estado).every(Boolean);
  return responder({ listo, ...estado }, listo ? 200 : 503);
}
