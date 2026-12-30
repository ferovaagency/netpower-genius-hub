// src/lib/medicion-pedido.ts
//
// Anota que visita de GA4 hizo un pedido y por que canal llego. La compra no se
// manda a GA4 desde el navegador: la manda el servidor cuando el pago queda
// confirmado (supabase/migrations/20261230170000_ventas_a_ga4.sql). Asi cuentan
// tambien las transferencias y quien paga en Wompi y no vuelve a la tienda, y
// ninguna compra se cuenta dos veces.
//
// Nunca lanza ni demora la compra mas de dos segundos.
import { supabase } from "@/integrations/supabase/client";
import { getCanal } from "@/lib/attribution";
import { idsGa } from "@/lib/ga-ids";

export async function anotarVisitaDelPedido(reference: string): Promise<void> {
  try {
    const envio = supabase.from("medicion_pedidos" as never)
      .insert({ reference, ...idsGa(), canal: getCanal() } as never)
      .then(({ error }) => { if (error) console.error("Medición del pedido:", error.message); });
    await Promise.race([envio, new Promise((r) => setTimeout(r, 2000))]);
  } catch (e) {
    console.error("Medición del pedido:", e);
  }
}
