// Dice como va un pago en Wompi: GET /api/wompi-estado?reference=ORD-... [&id=...]
//
// Wompi ya no responde la consulta de una transaccion sin la llave privada: da
// 404 aunque este pagada. La funcion verify-wompi-transaction de Supabase
// consulta sin llave, asi que no puede confirmar pagos, y solo se despliega
// desde Lovable. Esta usa WOMPI_PRIVATE_KEY (variable de entorno en Vercel).
//
// Solo devuelve referencia, id y estado: ni el valor ni los datos del cliente.
const REFERENCIA = /^[\w.-]{4,100}$/;
// Si hubo varios intentos con la misma referencia, manda el que mas avanzo.
const ORDEN = ["APPROVED", "PENDING", "VOIDED", "DECLINED", "ERROR"];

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

  const llave = process.env.WOMPI_PRIVATE_KEY || "";
  if (!llave) return responder({ status: "SIN_LLAVE", reference }, 503);
  const base = llave.startsWith("prv_test_") ? "https://sandbox.wompi.co/v1" : "https://production.wompi.co/v1";

  try {
    const r = await fetch(`${base}/transactions${id ? `/${id}` : `?reference=${encodeURIComponent(reference)}`}`, {
      headers: { Authorization: `Bearer ${llave}` },
      signal: AbortSignal.timeout(10_000),
    });
    if (r.status === 404) return responder({ status: "NOT_FOUND", reference });
    if (!r.ok) throw new Error(`Wompi respondio ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const { data } = await r.json();
    const tx = [data]
      .flat()
      .filter((t) => t && t.reference === reference)
      .sort((a, b) => ORDEN.indexOf(a.status) - ORDEN.indexOf(b.status))[0];
    return responder(tx ? { status: tx.status, reference, id: tx.id } : { status: "NOT_FOUND", reference });
  } catch (e) {
    console.error(`wompi-estado ${reference}:`, e.message);
    return responder({ error: "no se pudo consultar" }, 502);
  }
}
