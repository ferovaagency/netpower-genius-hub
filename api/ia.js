// IA de la web con la API de Claude: POST /api/ia { accion, ... }
//
// Le pasa la consulta al proyecto aparte de servicios/wompi-estado, que es el
// que tiene la llave, y devuelve su respuesta tal cual (el chat llega por
// partes). Si falta la direccion o no responde, contesta 503 y la pagina usa
// las funciones de Lovable. Ver src/lib/ia.ts.
export const config = { maxDuration: 300 };

const sinServicio = () =>
  new Response(JSON.stringify({ error: "SIN_SERVICIO" }), {
    status: 503,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

export async function POST(request) {
  const base = (process.env.WOMPI_ESTADO_URL || "").trim().replace(/\/+$/, "");
  if (!base.startsWith("https://")) return sinServicio();
  try {
    const autorizacion = request.headers.get("authorization");
    const r = await fetch(`${base}/api/ia`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(autorizacion ? { Authorization: autorizacion } : {}) },
      body: await request.text(),
      signal: request.signal,
    });
    return new Response(r.body, {
      status: r.status,
      headers: { "Content-Type": r.headers.get("content-type") || "application/json", "Cache-Control": "no-store" },
    });
  } catch (e) {
    console.error("ia:", e.message);
    return sinServicio();
  }
}
