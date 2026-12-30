// Trozos de la copia del catalogo: GET /api/catalogo?vista=producto&slug=...
//
// En produccion lee /api/catalogo-copia, que la red de Vercel ya tiene guardada.
// Si eso falla (o es una vista previa), lee la base y guarda el resultado en
// memoria. Si tampoco se puede, contesta 503 y la pagina consulta la base, como
// antes. Ver src/lib/copia.ts.
import { gunzipSync } from "node:zlib";
import { leerBase, responder, vistas } from "./_catalogo.js";

const MINUTO = 60_000;
const VIEJA = 180 * MINUTO;
let guardada = null; // { hasta, promesa }

async function traer() {
  const sitio = process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (sitio) {
    try {
      const r = await fetch(`https://${sitio}/api/catalogo-copia`, { signal: AbortSignal.timeout(15_000) });
      if (!r.ok) throw new Error(`respondio ${r.status}`);
      const copia = JSON.parse(gunzipSync(Buffer.from(await r.arrayBuffer())));
      if (!(Date.now() - Date.parse(copia.generado) < VIEJA)) throw new Error("copia vieja");
      return { copia, dura: 3 * MINUTO };
    } catch (e) {
      console.error("catalogo, sin la copia guardada:", e.message);
    }
  }
  return { copia: await leerBase(), dura: 45 * MINUTO };
}

async function copiaVigente() {
  if (!guardada || guardada.hasta < Date.now()) {
    const esta = { hasta: Infinity };
    guardada = esta;
    esta.promesa = traer().then(
      ({ copia, dura }) => {
        esta.hasta = Date.now() + dura;
        return copia;
      },
      (e) => {
        if (guardada === esta) guardada = null;
        throw e;
      },
    );
  }
  return guardada.promesa;
}

export async function GET(request) {
  const url = new URL(request.url, "https://netpowerit.co");
  const { vista, ...pedido } = Object.fromEntries(url.searchParams);
  if (!Object.hasOwn(vistas, vista ?? "")) return responder({ error: "vista invalida" }, { status: 400 });
  try {
    const copia = await copiaVigente();
    return responder(
      { generado: copia.generado, ...vistas[vista](copia, pedido) },
      { cdn: "max-age=180", navegador: "public, max-age=60" },
    );
  } catch (e) {
    console.error(`catalogo ${vista}:`, e.message);
    return responder({ error: "sin copia" }, { status: 503 });
  }
}
