// Reglas SEO compartidas por los generadores de fichas.

/** Largo maximo del meta titulo: estrictamente menor a 60 caracteres. */
export const MAX_TITULO = 59;

// Palabras que no deben quedar al final de un titulo recortado.
const CONECTORES = new Set([
  "de", "del", "la", "las", "el", "los", "un", "una", "y", "o", "u", "para",
  "por", "con", "sin", "en", "al", "a", "-", "|", "–", "—", "+", "/",
]);

/**
 * Devuelve un titulo de menos de 60 caracteres. Si el texto es mas largo,
 * lo corta en el ultimo espacio que cabe y quita conectores y signos sueltos
 * del final, para no dejar palabras partidas.
 */
export function tituloSeo(valor: string | null | undefined, max = MAX_TITULO): string {
  const limpio = (valor ?? "").replace(/\s+/g, " ").trim();
  if (limpio.length <= max) return limpio;
  const palabras = limpio.slice(0, max + 1).split(" ");
  if (palabras.length > 1) palabras.pop(); // la ultima puede estar partida
  while (palabras.length > 1 && CONECTORES.has(palabras[palabras.length - 1].toLowerCase())) palabras.pop();
  const corto = palabras.join(" ").replace(/[\s,;:.\-–—|/+]+$/, "");
  return corto.length > 0 && corto.length <= max ? corto : limpio.slice(0, max).trim();
}

/** Largo minimo util de un titulo: por debajo Google suele reescribirlo. */
export const MIN_TITULO = 25;
/** Largo maximo de la meta description (Google corta cerca de 155-160). */
export const MAX_DESCRIPCION = 155;

const MARCA = "Netpower IT";
// Sufijos de marca que se pueden quitar si el titulo no cabe.
const SUFIJO_MARCA = /\s*[|–—-]\s*net\s?power(\s+it)?(\s+colombia)?(\s+sas)?\s*$/i;

/**
 * Titulo final de una pagina publica: entre 25 y 60 caracteres.
 * Si es largo, primero suelta el sufijo de marca y luego recorta por palabras.
 * Si es corto, le agrega "en Colombia | Netpower IT".
 * La misma regla vive en scripts/prerender.mjs (tituloPagina): si cambias una, cambia la otra.
 */
export function tituloPagina(valor: string | null | undefined): string {
  let t = (valor ?? "").replace(/\s+/g, " ").trim();
  if (t.length > MAX_TITULO + 1) t = t.replace(SUFIJO_MARCA, "").trim();
  if (t.length > MAX_TITULO + 1) t = tituloSeo(t, MAX_TITULO + 1);
  if (t.length < MIN_TITULO) t = `${t.replace(SUFIJO_MARCA, "").trim()} en Colombia | ${MARCA}`;
  return t;
}

/**
 * Meta description de maximo 155 caracteres, cortada en palabra completa.
 * La misma regla vive en scripts/prerender.mjs (descripcionPagina).
 */
export function descripcionPagina(valor: string | null | undefined, max = MAX_DESCRIPCION): string {
  const t = (valor ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  // Se corta a max - 1 para que con la elipsis no pase de max.
  const corto = t.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[\s,;:\-–—|/+]+$/, "");
  return corto + "…";
}
