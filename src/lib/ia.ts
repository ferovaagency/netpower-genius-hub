import { supabase } from "@/integrations/supabase/client";

// La IA usa la API de Claude por /api/ia. Si no responde bien (falta la llave,
// se acabo el credito del mes o es una vista previa sin /api), se usan las
// funciones de Lovable de siempre, que gastan creditos de Lovable.

async function porClaude(cuerpo: unknown, tipo: string, token?: string) {
  try {
    const r = await fetch("/api/ia", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(cuerpo),
    });
    // La vista previa contesta 200 con la pagina: por eso se mira el tipo.
    return r.ok && r.headers.get("content-type")?.includes(tipo) ? r : null;
  } catch {
    return null;
  }
}

/** Generadores del panel. Devuelve lo mismo que supabase.functions.invoke. */
export async function generarConIA(
  funcion: "generate-product-sheet" | "generate-description" | "generate-blog-post",
  datos: Record<string, unknown>,
) {
  const { data: sesion } = await supabase.auth.getSession();
  const r = await porClaude({ ...datos, accion: funcion }, "application/json", sesion.session?.access_token);
  const data = await r?.json().catch(() => null);
  return data ? { data, error: null } : supabase.functions.invoke(funcion, { body: datos });
}

/** Chat Neti: respuesta por partes, en el formato que lee AIChatWidget. */
export async function chatConIA(datos: { messages: unknown[]; mode: string; catalog: string }) {
  const clave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  return (
    (await porClaude({ ...datos, accion: "chat" }, "text/event-stream")) ??
    fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/sales-chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${clave}`, apikey: clave },
      body: JSON.stringify(datos),
    })
  );
}
