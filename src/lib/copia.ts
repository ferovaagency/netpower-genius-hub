// Copia del catalogo que se renueva cada hora (api/catalogo.js). Las paginas
// publicas leen de aqui para que las visitas no mantengan encendida la base.
//
// Devuelve null si la copia no responde, y entonces cada pagina hace su consulta
// de siempre a la base. El panel, el carrito y el pago no usan la copia.

const enCurso = new Map<string, Promise<unknown>>();

export async function leerCopia<T>(vista: string, pedido: Record<string, string> = {}): Promise<T | null> {
  const url = `/api/catalogo?${new URLSearchParams({ vista, ...pedido })}`;
  let promesa = enCurso.get(url);
  if (!promesa) {
    promesa = pedir(url).finally(() => enCurso.delete(url));
    enCurso.set(url, promesa);
  }
  return promesa as Promise<T | null>;
}

async function pedir(url: string): Promise<unknown> {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(6000) });
    // La vista previa de Lovable contesta 200 con la pagina: por eso se mira el tipo.
    if (!r.ok || !r.headers.get("content-type")?.includes("application/json")) return null;
    return await r.json();
  } catch {
    return null;
  }
}
