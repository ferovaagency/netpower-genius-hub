// URL de eventos de Wompi: confirma el pago aunque el cliente cierre la pagina
// y avisa por correo. Wompi reintenta (30 min, 3 h, 24 h) si no recibe un 200,
// asi que cualquier fallo despues de validar la firma responde 500.
import { ErrorDeConfiguracion, enviarAviso, firmaValida, leerEstado, leerPedido, responder, texto, verificarEnWompi } from "./_lib/pedidos.js";

// Estados que solo pone una persona en Pedidos: ya se atendio, no se tocan.
// "cancelled" no esta: si entra el pago de un pedido cancelado, hay que avisar.
const YA_ATENDIDO = new Set(["paid", "shipped", "delivered"]);

export async function POST(request) {
  const secreto = process.env.WOMPI_EVENTS_SECRET;
  if (!secreto) {
    console.error("wompi-eventos: falta WOMPI_EVENTS_SECRET");
    return responder({ error: "sin configurar" }, 503);
  }

  let evento;
  try {
    evento = await request.json();
  } catch {
    return responder({ error: "json invalido" }, 400);
  }
  if (!firmaValida(evento, secreto)) return responder({ error: "firma invalida" }, 401);

  const tx = evento.data?.transaction;
  if (evento.event !== "transaction.updated" || tx?.status !== "APPROVED") return responder({ ok: true, omitido: true });

  const referencia = texto(tx.reference);
  const id = texto(tx.id);
  try {
    const estado = await leerEstado(referencia);
    // Pagos hechos con la misma cuenta de Wompi fuera de la web (enlaces de pago).
    if (!estado) return responder({ ok: true, omitido: "sin pedido" });
    if (YA_ATENDIDO.has(estado)) return responder({ ok: true, omitido: estado });

    if (estado !== "completed") {
      const v = await verificarEnWompi(id, referencia);
      if (v?.status !== "APPROVED" || v?.reference !== referencia) throw new Error(`Wompi no confirma ${id}: ${v?.status}`);
    }

    // Si el cliente escribio otro correo en Wompi, el aviso sale con lo que trae el evento.
    const pedido = (await leerPedido(referencia, texto(tx.customer_email))) || {
      reference: referencia,
      customer_name: tx.customer_data?.full_name || tx.customer_email,
      customer_phone: tx.customer_data?.phone_number,
      customer_email: tx.customer_email,
      payment_method: "wompi",
      payment_reference: id,
      total: Number(tx.amount_in_cents) / 100,
      items: [],
    };
    return responder({ ok: true, aviso: await enviarAviso(pedido, "pagado") });
  } catch (e) {
    console.error(`wompi-eventos ${referencia}:`, e.message);
    return responder({ error: e instanceof ErrorDeConfiguracion ? "sin configurar" : "no se pudo procesar" }, 500);
  }
}
