// Mensaje prellenado de WhatsApp para cotizar un producto.
// Incluye cantidad, ciudad, empresa y la URL de la ficha para que ventas
// pueda cotizar sin hacer preguntas de ida y vuelta.
// No toca SEO: solo arma texto para el enlace wa.me.

export const WHATSAPP_NUMBER = "573504609431";
const SITE = "https://netpowerit.co";

export type QuoteFields = { cantidad: string; ciudad: string; empresa: string };
export const EMPTY_QUOTE_FIELDS: QuoteFields = { cantidad: "", ciudad: "", empresa: "" };

type ProductLike = { name: string; sku?: string | null; slug?: string | null };

export function buildQuoteMessage(product: ProductLike, f: Partial<QuoteFields> = {}): string {
  const cantidad = f.cantidad?.trim();
  const ciudad = f.ciudad?.trim();
  const empresa = f.empresa?.trim();
  const lineas = [
    `Hola Netpower IT, quisiera cotizar: ${product.name} (SKU: ${product.sku || "N/A"})`,
    `Cantidad: ${cantidad || "(por confirmar)"}`,
    `Ciudad: ${ciudad || "(por confirmar)"}`,
    `Empresa: ${empresa || "(por confirmar)"}`,
  ];
  if (product.slug) lineas.push(`Ficha: ${SITE}/producto/${product.slug}`);
  return lineas.join("\n");
}

export function buildQuoteUrl(product: ProductLike, f: Partial<QuoteFields> = {}): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildQuoteMessage(product, f))}`;
}
