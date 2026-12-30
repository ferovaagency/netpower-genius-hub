// Copia completa del catalogo, comprimida: GET /api/catalogo-copia
//
// La red de Vercel la guarda 45 minutos (y hasta 5 mas mientras la renueva), asi
// que la base se despierta mas o menos una vez por hora aunque la tienda tenga
// muchas visitas. api/catalogo.js la reparte en trozos pequenos.
import { leerBase, responder } from "./_catalogo.js";

export async function GET() {
  try {
    return responder(await leerBase(), { cdn: "max-age=2700, stale-while-revalidate=300", tipo: "application/gzip" });
  } catch (e) {
    console.error("catalogo-copia:", e.message);
    return responder({ error: "sin copia" }, { status: 503 });
  }
}
