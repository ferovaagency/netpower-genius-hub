// Envia al cliente el correo de su pedido desde el buzon del hosting (cPanel).
//
// Lo llama la base (pg_net) con { token }. El token es de un solo uso y lo crea
// la base al anotar el correo en `correos_pedido`; aqui se cambia por los datos
// del pedido. No se aceptan direcciones ni textos: sin un token vigente no sale
// nada. Ver supabase/migrations/20261229190000_correos_al_cliente.sql.
//
// Variable de entorno: CORREO_CLAVE, la clave del buzon. Va solo en Vercel.
import nodemailer from "nodemailer";
import { armarCorreo } from "../lib/texto-correo.js";

const BUZON = "marketing@netpowerit.co";
const RESPUESTAS = "aosorio@netpowerit.co";
// mail.netpowerit.co es esta misma maquina, pero el certificado esta a este nombre.
const SERVIDOR = { host: "host71.registrar-servers.com", port: 465, secure: true };

// Datos publicos: los mismos del .env de la web, que llegan a cualquier navegador.
const BASE = "https://uyqroiydexhdazxzrypd.supabase.co";
const CLAVE_PUBLICA = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5cXJvaXlkZXhoZGF6eHpyeXBkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM0NDYzNzEsImV4cCI6MjA4OTAyMjM3MX0.0LFxnAoQCkCweMEBqLWm-w4HVMPAr8jzN8w3j_IiIt4";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const responder = (cuerpo, status = 200) =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });

const clave = () => (process.env.CORREO_CLAVE || "").trim();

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

// Para saber si ya pegaron la clave, sin mostrarla ni probarla.
export const GET = () => responder({ clave: !!clave() });

export async function POST(request) {
  const token = (await request.json().catch(() => null))?.token;
  if (typeof token !== "string" || !UUID.test(token)) return responder({ error: "token invalido" }, 400);
  // Antes de tomar el token: asi el correo queda pendiente y no perdido.
  if (!clave()) return responder({ error: "SIN_CLAVE" }, 503);

  let pedido;
  try {
    pedido = await rpc("correo_tomar", { _token: token });
  } catch (e) {
    console.error("correo:", e.message);
    return responder({ error: "no se pudo leer el pedido" }, 502);
  }
  if (!pedido) return responder({ error: "token usado o vencido" }, 409);

  let error = null;
  try {
    const transporte = nodemailer.createTransport({
      ...SERVIDOR,
      auth: { user: BUZON, pass: clave() },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
      disableFileAccess: true,
      disableUrlAccess: true,
    });
    await transporte.sendMail({
      from: { name: "Netpower IT", address: BUZON },
      to: { name: "", address: pedido.para },
      replyTo: RESPUESTAS,
      ...armarCorreo(pedido),
    });
  } catch (e) {
    error = [e.code, e.responseCode, e.message].filter(Boolean).join(" ").slice(0, 300);
    console.error(`correo ${pedido.tipo} ${pedido.referencia}: ${error}`);
  }
  await rpc("correo_resultado", { _token: token, _enviado: !error, _error: error }).catch((e) => console.error("correo:", e.message));
  return error ? responder({ error: "no se pudo enviar" }, 502) : responder({ enviado: true });
}
