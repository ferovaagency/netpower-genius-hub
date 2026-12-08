// Ficha que merece estar en Google: con precio, o (sin precio) con foto,
// descripcion de al menos 50 caracteres y SKU. Las demas llevan noindex.
// Igual a fichaAnunciable() de scripts/prerender.mjs: si cambia, actualizar los dos.
const MIN_DESCRIPCION_SIN_PRECIO = 50;

interface FichaProducto {
  price: number;
  salePrice?: number | null;
  images?: string[];
  description?: string;
  shortDesc?: string;
  sku?: string;
}

export function fichaCompleta(p: FichaProducto): boolean {
  if (Number(p.salePrice ?? p.price ?? 0) > 0) return true;
  const foto = Boolean(p.images?.[0]?.trim());
  const texto = (p.description || p.shortDesc || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return foto && texto.length >= MIN_DESCRIPCION_SIN_PRECIO && Boolean(p.sku?.trim());
}
