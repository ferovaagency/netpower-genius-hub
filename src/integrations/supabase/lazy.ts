// Carga diferida del cliente de Supabase para el inicio y la cabecera.
//
// supabase-js pesa unos 45 kB comprimidos. Importado de forma estatica desde
// Header y HomePage quedaba dentro del bundle principal, y el navegador tenia
// que descargarlo y evaluarlo antes de pintar el banner del inicio (el LCP en
// movil). Con import() va en un chunk aparte que se pide en cuanto React monta,
// en paralelo con el primer pintado. Es el mismo cliente (mismo modulo), asi que
// la sesion y la configuracion no cambian.
import type { supabase as SupabaseClient } from "./client";

let promesa: Promise<typeof SupabaseClient> | null = null;

export function getSupabase(): Promise<typeof SupabaseClient> {
  if (!promesa) promesa = import("./client").then((m) => m.supabase);
  return promesa;
}
