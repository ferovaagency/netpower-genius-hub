// Dice como va un pago en Wompi: GET /api/wompi-estado?reference=ORD-... [&id=...]
//
// Le pregunta al proyecto aparte de servicios/wompi-estado, que es el que tiene
// la llave privada. Su direccion va en WOMPI_ESTADO_URL. Si falta o no
// responde, contesta 503 y la pagina de resultado muestra "Estamos confirmando
// tu pago"; nunca lo da por pagado ni por rechazado.
const REFERENCIA = /^[\w.-]{4,100}$/;
const ESTADOS = new Set(["APPROVED", "PENDING", "DECLINED", "VOIDED", "ERROR", "NOT_FOUND"]);

const responder = (cuerpo, status = 200) =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

export async function GET(request) {
  const params = new URL(request.url, "https://netpowerit.co").searchParams;
  const reference = params.get("reference") || "";
  const id = params.get("id") || "";
  if (!REFERENCIA.test(reference) || (id && !REFERENCIA.test(id))) return responder({ error: "referencia invalida" }, 400);

  const base = (process.env.WOMPI_ESTADO_URL || "").trim().replace(/\/+$/, "");
  if (!base.startsWith("https://")) return responder({ status: "SIN_SERVICIO", reference }, 503);

  try {
    const consulta = new URLSearchParams(id ? { reference, id } : { reference });
    const r = await fetch(`${base}/api/wompi-estado?${consulta}`, { signal: AbortSignal.timeout(12_000) });
    const j = await r.json();
    if (r.ok && j.reference === reference && ESTADOS.has(j.status))
      return responder({ status: j.status, reference, ...(j.id ? { id: j.id } : {}) });
    console.error(`wompi-estado ${reference}: el servicio respondio ${r.status} ${j.status || j.error || ""}`);
    return responder({ status: String(j.status || "SIN_RESPUESTA"), reference }, 503);
  } catch (e) {
    console.error(`wompi-estado ${reference}:`, e.message);
    return responder({ status: "SIN_RESPUESTA", reference }, 503);
  }
}
