// La web lo llama al recibir un pedido con comprobante y al volver de Wompi.
// No cree nada de lo que le mandan: solo recibe referencia y correo, y lee el
// pedido y su estado de la base.
import { ErrorDeConfiguracion, enviarAviso, leerPedido, responder, texto } from "./_lib/pedidos.js";

// Menor que los 15 minutos en que Brevo descarta un aviso repetido: recargar la
// pagina, o llamar aqui a proposito, no manda el mismo correo dos veces.
const VENTANA_MS = 14 * 60 * 1000;

const TIPOS = {
  completed: { tipo: "pagado", fecha: "updated_at" },
  pending_verification: { tipo: "por_revisar", fecha: "created_at" },
};

export async function POST(request) {
  const cuerpo = await request.json().catch(() => ({}));
  const referencia = texto(cuerpo?.reference, 100);
  const correo = texto(cuerpo?.email, 255);
  if (!referencia || !correo) return responder({ error: "faltan datos" }, 400);

  try {
    const pedido = await leerPedido(referencia, correo);
    const regla = pedido && TIPOS[pedido.status];
    if (!regla) return responder({ ok: true, aviso: "nada que avisar" });
    if (Date.now() - new Date(pedido[regla.fecha]).getTime() > VENTANA_MS)
      return responder({ ok: true, aviso: "nada que avisar" });
    return responder({ ok: true, aviso: await enviarAviso(pedido, regla.tipo) });
  } catch (e) {
    console.error(`aviso-pedido ${referencia}:`, e.message);
    return responder({ error: e instanceof ErrorDeConfiguracion ? "sin configurar" : "no se pudo enviar" }, 500);
  }
}
