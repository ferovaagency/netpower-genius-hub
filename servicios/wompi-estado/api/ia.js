// IA de netpowerit.co con la API de Claude: el chat Neti y los generadores del
// panel. POST /api/ia { accion, ... }. Lo llama api/ia.js de la web.
//
// Variable de entorno: ANTHROPIC_API_KEY, la llave de la API de Claude. Va solo
// en Vercel. Si falta, si el credito se acaba o si Claude falla, contesta 503 y
// la web usa las funciones de Lovable de siempre, asi que nada se cae.
import Anthropic from "@anthropic-ai/sdk";
import { NETI, FICHA, DESCRIPCION, BLOG } from "../lib/instrucciones-ia.js";

// Un articulo largo puede tardar mas de un minuto.
export const config = { maxDuration: 300 };

const MODELO = "claude-opus-5-6";

// Datos publicos: los mismos del .env de la web, que llegan a cualquier navegador.
const BASE = "https://uyqroiydexhdazxzrypd.supabase.co";
const CLAVE_PUBLICA = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5cXJvaXlkZXhoZGF6eHpyeXBkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM0NDYzNzEsImV4cCI6MjA4OTAyMjM3MX0.0LFxnAoQCkCweMEBqLWm-w4HVMPAr8jzN8w3j_IiIt4";

const responder = (cuerpo, status = 200) =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });

const llave = () => (process.env.ANTHROPIC_API_KEY || "").trim();

const pedir = (system, messages, max_tokens) =>
  new Anthropic({ apiKey: llave(), maxRetries: 1, timeout: 60_000 }).beta.messages.stream({
    model: MODELO,
    // Incluye lo que el modelo piensa antes de contestar, no solo la respuesta.
    max_tokens,
    output_config: { effort: "low" },
    // Si un filtro de seguridad rechaza la consulta, la contesta otro modelo de Claude.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    // El catalogo del chat es largo y se repite: en cache cuesta mucho menos.
    system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    messages,
  });

// --- Chat Neti: publico, como la funcion sales-chat ---

const MAX_MENSAJES = 60;
const MAX_MENSAJE = 4_000;
const MAX_CATALOGO = 150_000;

function mensajes(entrada) {
  if (!Array.isArray(entrada) || entrada.length > MAX_MENSAJES) return null;
  const lista = [];
  for (const m of entrada) {
    if (!["user", "assistant"].includes(m?.role) || typeof m.content !== "string" || m.content.length > MAX_MENSAJE) return null;
    if (m.content.trim()) lista.push({ role: m.role, content: m.content });
  }
  if (lista.at(-1)?.role !== "user") return null;
  // El saludo inicial de Neti llega sin el "Hola" que lo provoco.
  if (lista[0].role === "assistant") lista.unshift({ role: "user", content: "Hola" });
  return lista;
}

async function chat({ messages, mode, catalog }) {
  const lista = mensajes(messages);
  if (!lista || (catalog && (typeof catalog !== "string" || catalog.length > MAX_CATALOGO))) return responder({ error: "mensaje invalido" }, 400);
  let system = NETI;
  if (catalog) system += `\n\nCATÁLOGO ACTUAL (usa los IDs en [PRODUCT_SUGGESTIONS: ...]):\n${catalog}`;
  if (mode === "quote")
    system += "\n\nCONTEXTO: El usuario abrió el flujo de cotización. Saluda en 1 frase y arranca preguntando qué proyecto/producto necesita cotizar. NO derives a WhatsApp.";

  const stream = pedir(system, lista, 3_000);
  const textos = (async function* () {
    for await (const e of stream) if (e.type === "content_block_delta" && e.delta.type === "text_delta" && e.delta.text) yield e.delta.text;
  })();
  // Espera el primer texto: si Claude falla antes, la web todavia puede usar el respaldo.
  const primero = await textos.next();
  if (primero.done) throw new Error("Claude no devolvio texto");

  // El mismo formato que ya lee AIChatWidget.
  const codificar = new TextEncoder();
  const linea = (t) => codificar.encode(`data: ${JSON.stringify({ choices: [{ delta: { content: t } }] })}\n\n`);
  const cuerpo = new ReadableStream({
    async start(c) {
      c.enqueue(linea(primero.value));
      try {
        for await (const t of textos) c.enqueue(linea(t));
      } catch (e) {
        console.error("ia chat cortado:", e.message);
      }
      c.enqueue(codificar.encode("data: [DONE]\n\n"));
      c.close();
    },
    cancel: () => stream.abort(),
  });
  return new Response(cuerpo, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-store" } });
}

// --- Generadores del panel: solo administradores ---

async function esAdmin(request) {
  const autorizacion = request.headers.get("authorization") || "";
  if (!autorizacion.startsWith("Bearer ")) return false;
  const leer = async (ruta) => {
    const r = await fetch(BASE + ruta, { headers: { apikey: CLAVE_PUBLICA, Authorization: autorizacion }, signal: AbortSignal.timeout(8_000) });
    return r.ok ? r.json() : null;
  };
  const id = (await leer("/auth/v1/user"))?.id;
  if (!id) return false;
  const roles = await leer(`/rest/v1/user_roles?select=role&role=eq.admin&user_id=eq.${encodeURIComponent(id)}`);
  return Array.isArray(roles) && roles.length > 0;
}

async function json(system, texto, max_tokens) {
  const r = await pedir(system, [{ role: "user", content: texto }], max_tokens).finalMessage();
  if (r.stop_reason !== "end_turn") throw new Error(`Claude se detuvo: ${r.stop_reason}`);
  const contenido = r.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
  return JSON.parse(contenido.match(/\{[\s\S]*\}/)?.[0] ?? "");
}

const generadores = {
  // Devuelven lo mismo que las funciones de supabase/functions que reemplazan.
  async "generate-product-sheet"({ productName, brand, category, sku, specs, additionalNotes }) {
    const specsText = Object.entries(specs || {}).map(([k, v]) => `${k}: ${v}`).join(", ");
    const data = await json(
      FICHA,
      `Genera la ficha de producto para:
- Producto: ${productName}
- Marca: ${brand || "No especificada"}
- Categoría: ${category || "No especificada"}
- SKU: ${sku || "No especificado"}
- Especificaciones conocidas: ${specsText || "No proporcionadas"}${additionalNotes ? `\n- Notas/Detalles del producto a tener en cuenta: ${additionalNotes}` : ""}`,
      16_000,
    );
    // Regla SEO: el meta titulo siempre queda por debajo de 60 caracteres.
    if (typeof data.metaTitle === "string" && data.metaTitle.trim().length > 59) {
      const palabras = data.metaTitle.replace(/\s+/g, " ").trim().slice(0, 60).split(" ");
      if (palabras.length > 1) palabras.pop();
      data.metaTitle = palabras.join(" ").replace(/[\s,;:.\-–—|/+]+$/, "").slice(0, 59);
    }
    return { success: true, data };
  },

  async "generate-description"(datos) {
    const nombre = datos.productName || "Producto";
    return {
      description: datos.additionalNotes || `Ficha base generada para ${nombre}.`,
      short_description: nombre,
      specs: {},
      meta_title: nombre,
      meta_description: `Información comercial de ${nombre}`,
      category: null,
      brand: null,
      ...(await json(DESCRIPCION, JSON.stringify(datos), 8_000)),
      reviews: [],
    };
  },

  async "generate-blog-post"({ tema, keyword_principal, industria, tipo, audiencia_objetivo, notas_adicionales }) {
    const blog = await json(
      BLOG,
      `Genera un blog completo siguiendo TODAS las reglas:

Tema: ${tema}
Keyword principal: ${keyword_principal}
Industria/segmento: ${industria}
Tipo: ${tipo || "informativo"}
Audiencia: ${audiencia_objetivo || "CIOs, CTOs, gerentes de infraestructura y compradores TI empresariales en Colombia"}
Notas: ${notas_adicionales || "ninguna"}
Fecha de hoy: ${new Date().toISOString().slice(0, 10)}

Genera el JSON completo cumpliendo la extensión mínima de palabras del tipo solicitado.`,
      32_000,
    );
    if (!blog.h1 || !blog.contenido_html) throw new Error("JSON incompleto: faltan h1 o contenido_html");
    blog.slug = String(blog.slug || blog.h1)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 80);
    return { ...blog, industria, tipo: tipo || "informativo" };
  },
};

// Para saber si ya pegaron la llave, sin mostrarla ni probarla.
export const GET = () => responder({ llave: !!llave() });

export async function POST(request) {
  if (!llave()) return responder({ error: "SIN_LLAVE" }, 503);
  const datos = await request.json().catch(() => null);
  const { accion, ...entrada } = datos && typeof datos === "object" ? datos : {};
  const generar = Object.hasOwn(generadores, accion) ? generadores[accion] : null;
  if (accion !== "chat" && !generar) return responder({ error: "accion invalida" }, 400);
  try {
    if (accion === "chat") return await chat(entrada);
    if (JSON.stringify(entrada).length > 30_000) return responder({ error: "demasiado texto" }, 400);
    if (!(await esAdmin(request))) return responder({ error: "solo administradores" }, 403);
    return responder(await generar(entrada));
  } catch (e) {
    console.error(`ia ${accion}:`, e instanceof Anthropic.APIError ? `Claude respondio ${e.status}: ${e.message}` : e.message);
    return responder({ error: "SIN_RESPUESTA" }, 503);
  }
}
