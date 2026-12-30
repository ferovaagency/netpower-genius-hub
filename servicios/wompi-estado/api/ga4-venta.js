// Manda a GA4 cada venta confirmada: pedidos pagados de la web y ventas de
// WhatsApp marcadas en el admin.
//
// Lo llama la base (pg_net) con { token }, de un solo uso, igual que api/correo.
// Ver supabase/migrations/20261230170000_ventas_a_ga4.sql.
//
// Variable de entorno: GA4_API_SECRET, el secreto de Measurement Protocol del
// flujo web de GA4. Va solo en Vercel.
import { armarVenta } from "../lib/venta-ga4.js";

const MEDICION = "G-MWRV7ZNCB9";
// Datos publicos: los mismos del .env de la web, que llegan a cualquier navegador.
const BASE = "https://uyqroiydexhdazxzrypd.supabase.co";
const CLAVE_PUBLICA = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5cXJvaXlkZXhoZGF6eHpyeXBkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM0NDYzNzEsImV4cCI6MjA4OTAyMjM3MX0.0LFxnAoQCkCweMEBqLWm-w4HVMPAr8jzN8w3j_IiIt4";
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const responder = (cuerpo, status = 200) =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });

const secreto = () => (process.env.GA4_API_SECRET || "").trim();

async function rpc(nombre, datos) {
  const r = await fetch(`${BASE}/rest/v1/rpc/${nombre}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: CLAVE_PUBLICA, Authorization: `Bearer ${CLAVE_PUBLICA}` },
    body: JSON.stringify(datos),
    signal: AbortSignal.timeout(8_000),
  });
  if (!r.ok) throw new Error(`${nombre} respondio ${r.status}`);
  return r.status === 204 ? null : r.json();
}

const aGa4 = (ruta, cuerpo) =>
  fetch(`https://www.google-analytics.com/${ruta}?measurement_id=${MEDICION}&api_secret=${encodeURIComponent(secreto())}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
    signal: AbortSignal.timeout(8_000),
  });

// Para saber si ya pegaron el secreto, sin mostrarlo ni probarlo.
export const GET = () => responder({ secreto: !!secreto() });

export async function POST(request) {
  const token = (await request.json().catch(() => null))?.token;
  if (typeof token !== "string" || !UUID.test(token)) return responder({ error: "token invalido" }, 400);
  // Antes de tomar el token: asi la venta queda pendiente y no perdida.
  if (!secreto()) return responder({ error: "SIN_SECRETO" }, 503);

  let venta;
  try {
    venta = await rpc("venta_ga4_tomar", { _token: token });
  } catch (e) {
    console.error("ga4-venta:", e.message);
    return responder({ error: "no se pudo leer la venta" }, 502);
  }
  if (!venta) return responder({ error: "token usado o vencido" }, 409);

  let error = null;
  try {
    const cuerpo = armarVenta(venta);
    // /mp/collect responde 204 aunque el evento venga mal: primero se valida.
    const revision = await (await aGa4("debug/mp/collect", cuerpo)).json();
    const fallas = revision.validationMessages || [];
    if (fallas.length) throw new Error(fallas.map((f) => `${f.fieldPath || ""} ${f.description}`).join("; "));
    const r = await aGa4("mp/collect", cuerpo);
    if (!r.ok) throw new Error(`GA4 respondio ${r.status}`);
  } catch (e) {
    error = String(e.message).slice(0, 300);
    console.error(`ga4-venta ${venta.referencia}: ${error}`);
  }
  await rpc("venta_ga4_resultado", { _token: token, _enviado: !error, _error: error }).catch((e) => console.error("ga4-venta:", e.message));
  return error ? responder({ error: "no se pudo enviar" }, 502) : responder({ enviado: true });
}
