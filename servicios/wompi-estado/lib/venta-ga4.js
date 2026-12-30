// Convierte una venta de la base en el evento `purchase` de GA4 (Measurement
// Protocol). Solo valores, productos y numeros de visita: nada de quien compro.
import { createHash } from "node:crypto";

const CID = /^\d{1,12}\.\d{1,12}$/;
const TRES_DIAS = 71 * 3600 * 1000; // GA4 acepta hasta 72 horas atras

/** Sin visita conocida (ventas cargadas a mano), un id fijo por venta. */
function cidDeReemplazo(referencia) {
  const h = createHash("sha256").update(referencia).digest();
  return `${h.readUInt32BE(0)}.${h.readUInt32BE(4)}`;
}

export function armarVenta(v, ahora = Date.now()) {
  const cuando = Date.parse(v.cuando);
  const items = (v.items || [])
    .filter((i) => i.id && i.nombre)
    .slice(0, 50)
    .map((i) => ({
      item_id: String(i.id).slice(0, 100),
      item_name: String(i.nombre).slice(0, 100),
      price: Number(i.precio) || 0,
      quantity: Number(i.cantidad) || 1,
    }));
  return {
    client_id: CID.test(v.cid || "") ? v.cid : cidDeReemplazo(v.referencia),
    ...(cuando < ahora && ahora - cuando < TRES_DIAS ? { timestamp_micros: cuando * 1000 } : {}),
    events: [{
      name: "purchase",
      params: {
        transaction_id: v.referencia,
        value: Number(v.valor),
        currency: "COP",
        ...(Number(v.envio) > 0 ? { shipping: Number(v.envio) } : {}),
        canal_venta: v.canal_venta,
        origen_venta: String(v.origen || "Sin dato").slice(0, 100),
        metodo_pago: String(v.metodo || "sin dato").slice(0, 100),
        engagement_time_msec: 1,
        ...(/^\d{6,12}$/.test(v.sid || "") ? { session_id: v.sid } : {}),
        ...(items.length ? { items } : {}),
      },
    }],
  };
}
