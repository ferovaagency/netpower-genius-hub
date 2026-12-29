// Piezas compartidas por los avisos de pedido (api/aviso-pedido y
// api/wompi-eventos). Todo corre en el servidor.
//
// Variables de entorno en Vercel:
//   AVISO_PEDIDOS_PARA    correo o correos que reciben el aviso, separados por coma
//   BREVO_API_KEY         clave de API de Brevo, con la que sale el correo
//   AVISO_PEDIDOS_DE      (opcional) remitente; si falta, el primer remitente activo de Brevo
//   WOMPI_EVENTS_SECRET   secreto de eventos de Wompi, para validar la firma
//
// Las funciones de Supabase de este proyecto solo se despliegan desde el chat
// de Lovable, por eso esto vive en Vercel. No usa la clave de servicio: lee el
// pedido con get_order_by_reference_email, que exige referencia y correo.
import { createHash, timingSafeEqual } from "node:crypto";

// Las dos son publicas: van en el JavaScript que descarga el navegador (.env).
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || "https://uyqroiydexhdazxzrypd.supabase.co";
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5cXJvaXlkZXhoZGF6eHpyeXBkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM0NDYzNzEsImV4cCI6MjA4OTAyMjM3MX0.0LFxnAoQCkCweMEBqLWm-w4HVMPAr8jzN8w3j_IiIt4";

const SITIO = "https://netpowerit.co";
const TIEMPO_MAX_MS = 10_000;

export class ErrorDeConfiguracion extends Error {}

export const responder = (cuerpo, status = 200) =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

export const texto = (v, max = 200) => {
  if (typeof v !== "string" && typeof v !== "number") return "";
  const t = String(v).trim();
  return t.length > max ? "" : t;
};

async function supabase(ruta, cuerpo) {
  const r = await fetch(`${SUPABASE_URL}${ruta}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(cuerpo),
    signal: AbortSignal.timeout(TIEMPO_MAX_MS),
  });
  if (!r.ok) throw new Error(`Supabase ${ruta} respondio ${r.status}`);
  return r.json();
}

export async function leerPedido(referencia, correo) {
  if (!referencia || !correo) return null;
  const filas = await supabase("/rest/v1/rpc/get_order_by_reference_email", {
    _reference: referencia,
    _email: correo,
  });
  return Array.isArray(filas) && filas.length ? filas[0] : null;
}

export async function leerEstado(referencia) {
  const filas = await supabase("/rest/v1/rpc/get_order_status_by_reference", { _reference: referencia });
  return Array.isArray(filas) && filas.length ? filas[0].status : null;
}

/** Pregunta a Wompi por la transaccion y, si esta aprobada, deja el pedido en "completed". */
export const verificarEnWompi = (transactionId, reference) =>
  supabase("/functions/v1/verify-wompi-transaction", { transactionId, reference });

/** Firma de eventos de Wompi: sha256(valores de signature.properties + timestamp + secreto). */
export function firmaValida(evento, secreto) {
  const propiedades = evento?.signature?.properties;
  const recibido = evento?.signature?.checksum;
  if (!secreto || !Array.isArray(propiedades) || !propiedades.length || typeof recibido !== "string") return false;
  const valores = propiedades.map((ruta) =>
    String(ruta).split(".").reduce((o, k) => (o == null ? undefined : o[k]), evento.data),
  );
  if (valores.some((v) => v === undefined || v === null)) return false;
  const calculado = createHash("sha256")
    .update(`${valores.join("")}${evento.timestamp}${secreto}`)
    .digest("hex");
  const a = Buffer.from(calculado);
  const b = Buffer.from(recibido.toLowerCase());
  return a.length === b.length && timingSafeEqual(a, b);
}

const escapar = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const pesos = (n) => `$${Math.round(Number(n) || 0).toLocaleString("es-CO")}`;

const METODOS = {
  wompi: "Wompi",
  bancolombia: "Transferencia Bancolombia",
  nequi: "Nequi",
  daviplata: "Daviplata",
  breb: "Bre-b",
};

/** Solo los casos en que hay que hacer algo con el envio (orders.shipping_status). */
const NOTAS_ENVIO = {
  por_cobrar: "El cliente no pagó envío y le correspondía. Acuérdalo antes de despachar.",
  por_cotizar: "Falta cotizarlo y acordarlo con el cliente antes de despachar.",
};

/** tipo: "pagado" (Wompi lo confirmo) o "por_revisar" (el cliente subio un comprobante). */
export function armarCorreo(pedido, tipo) {
  const pagado = tipo === "pagado";
  const envio = pedido.shipping_address || {};
  const costoEnvio = Number(pedido.shipping_cost ?? envio.shipping_cost ?? envio.shippingCost ?? 0);
  const items = Array.isArray(pedido.items) ? pedido.items : [];

  const estado = pagado
    ? "PAGADO: Wompi confirmó el pago."
    : "PAGO POR REVISAR: el cliente subió un comprobante. Confirma que el dinero entró antes de despachar.";

  const datos = [
    ["Pedido", pedido.reference],
    ["Cliente", pedido.customer_name],
    ["Teléfono", pedido.customer_phone],
    ["Correo", pedido.customer_email],
    ["Documento", [envio.idType, envio.idNumber].filter(Boolean).join(" ")],
    ["Recibe", [envio.recipient_name, envio.recipient_phone].filter(Boolean).join(", ")],
    ["Dirección", [envio.address, envio.city || pedido.customer_city, envio.department].filter(Boolean).join(", ")],
    ["Costo del envío", NOTAS_ENVIO[pedido.shipping_status]],
    ["Notas", envio.notes],
    ["Método de pago", METODOS[pedido.payment_method] || pedido.payment_method],
    ["Transacción de Wompi", pagado ? pedido.payment_reference : ""],
  ].filter(([, v]) => v);

  const lineas = items.map((i) => {
    const cantidad = Number(i.quantity) || 1;
    const unidad = Number(i.unitPrice ?? i.price) || 0;
    return { nombre: `${i.name || "Producto"}${i.sku ? ` (${i.sku})` : ""}`, cantidad, valor: pesos(unidad * cantidad) };
  });
  if (costoEnvio > 0) lineas.push({ nombre: "Envío", cantidad: 1, valor: pesos(costoEnvio) });
  if (Number(pedido.discount_amount) > 0)
    lineas.push({ nombre: "Descuento", cantidad: 1, valor: `-${pesos(pedido.discount_amount)}` });

  const panel = `${SITIO}/admin?seccion=pedidos`;
  // El asunto va sin saltos de linea: el nombre lo escribe el cliente.
  const nombre = String(pedido.customer_name || "").replace(/\s+/g, " ").slice(0, 80);
  const subject = `${pagado ? "Pedido PAGADO" : "Pedido nuevo, pago por revisar"}: ${nombre}, ${pesos(pedido.total)}`;

  const textContent = [
    estado,
    "",
    ...datos.map(([k, v]) => `${k}: ${v}`),
    "",
    "Productos:",
    ...lineas.map((l) => `- ${l.nombre} x${l.cantidad}: ${l.valor}`),
    `TOTAL: ${pesos(pedido.total)}`,
    "",
    `Ver en Pedidos: ${panel}`,
  ].join("\n");

  const celda = "padding:6px 10px;border-bottom:1px solid #e5e7eb;vertical-align:top";
  const htmlContent = `<!doctype html><html lang="es"><body style="font-family:Arial,sans-serif;color:#1f2937;max-width:600px;margin:0 auto;padding:16px">
<p style="padding:12px 14px;border-radius:8px;font-weight:bold;background:${pagado ? "#dcfce7;color:#14532d" : "#fef3c7;color:#78350f"}">${escapar(estado)}</p>
<table style="border-collapse:collapse;width:100%;font-size:14px">${datos
    .map(([k, v]) => `<tr><td style="${celda};color:#6b7280;white-space:nowrap">${escapar(k)}</td><td style="${celda}">${escapar(v)}</td></tr>`)
    .join("")}</table>
<h2 style="font-size:16px;margin:20px 0 6px">Productos</h2>
<table style="border-collapse:collapse;width:100%;font-size:14px">${lineas
    .map((l) => `<tr><td style="${celda}">${escapar(l.nombre)} x${l.cantidad}</td><td style="${celda};text-align:right;white-space:nowrap">${l.valor}</td></tr>`)
    .join("")}<tr><td style="${celda};font-weight:bold">Total</td><td style="${celda};text-align:right;font-weight:bold;white-space:nowrap">${pesos(pedido.total)}</td></tr></table>
<p style="margin-top:20px"><a href="${panel}" style="background:#00a896;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Ver en Pedidos</a></p>
</body></html>`;

  return { subject, textContent, htmlContent };
}

/** Clave estable por evento: Brevo descarta la misma clave repetida dentro de 15 minutos. */
export function claveUnica(tipo, referencia) {
  const h = createHash("sha256").update(`${tipo}:${referencia}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

async function brevo(ruta, opciones = {}) {
  return fetch(`https://api.brevo.com/v3${ruta}`, {
    ...opciones,
    headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json", accept: "application/json" },
    signal: AbortSignal.timeout(TIEMPO_MAX_MS),
  });
}

export const destinatarios = () =>
  String(process.env.AVISO_PEDIDOS_PARA || "")
    .split(",")
    .map((c) => c.trim())
    .filter((c) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c));

export async function remitente() {
  const fijo = texto(process.env.AVISO_PEDIDOS_DE).toLowerCase();
  const r = await brevo("/senders");
  if (!r.ok) throw new Error(`Brevo /senders respondio ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const activo = ((await r.json()).senders || []).find((s) => s.active && (!fijo || s.email.toLowerCase() === fijo));
  if (!activo) throw new ErrorDeConfiguracion(`Brevo no tiene activo el remitente ${fijo || "(ninguno)"}`);
  return { email: activo.email, name: "Pedidos Netpower IT" };
}

export async function enviarAviso(pedido, tipo) {
  const para = destinatarios();
  if (!para.length) throw new ErrorDeConfiguracion("Falta AVISO_PEDIDOS_PARA");
  if (!process.env.BREVO_API_KEY) throw new ErrorDeConfiguracion("Falta BREVO_API_KEY");

  const cuerpo = {
    sender: await remitente(),
    to: para.map((email) => ({ email })),
    ...armarCorreo(pedido, tipo),
    headers: { idempotencyKey: claveUnica(tipo, pedido.reference) },
    tags: ["pedido", tipo],
  };
  const r = await brevo("/smtp/email", { method: "POST", body: JSON.stringify(cuerpo) });
  if (r.ok) return "enviado";
  const detalle = (await r.text()).slice(0, 300);
  if (/idempoten|duplicate/i.test(detalle)) return "ya_enviado";
  throw new Error(`Brevo respondio ${r.status}: ${detalle}`);
}
