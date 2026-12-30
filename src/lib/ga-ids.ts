// src/lib/ga-ids.ts
//
// Numeros con los que GA4 reconoce este navegador y esta visita, leidos de sus
// propias cookies. Se guardan junto al clic de WhatsApp o al pedido para que la
// venta, que se confirma horas o dias despues, quede unida a la visita que la
// trajo. No dicen quien es la persona. Este modulo nunca lanza.

const SUFIJO = "MWRV7ZNCB9"; // de G-MWRV7ZNCB9

/**
 * `_ga` = GA1.1.<cid>; `_ga_XXXX` = GS1.1.<sid>.… o GS2.1.s<sid>$o….
 * Vacio si no hay cookies (bloqueador, primera carga, SSR).
 */
export function leerIdsGa(cookies: string): { ga_cid?: string; ga_sid?: string } {
  const cid = cookies.match(/(?:^|;\s*)_ga=GA\d\.\d\.(\d{1,12}\.\d{1,12})(?:;|$)/)?.[1];
  const sid = cookies.match(new RegExp(`(?:^|;\\s*)_ga_${SUFIJO}=GS\\d\\.\\d\\.s?(\\d{6,12})(?:[.$;]|$)`))?.[1];
  return { ...(cid ? { ga_cid: cid } : {}), ...(sid ? { ga_sid: sid } : {}) };
}

export function idsGa(): { ga_cid?: string; ga_sid?: string } {
  try {
    return typeof document === "undefined" ? {} : leerIdsGa(document.cookie);
  } catch {
    return {};
  }
}
