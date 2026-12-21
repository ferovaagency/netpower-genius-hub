// Feed de Google Merchant Center generado en el build de Vercel.
//
// Por que existe: la funcion supabase/functions/generate-merchant-feed tiene la
// version corregida del feed (marca real, condicion, mpn, identifier_exists),
// pero solo Lovable puede desplegarla en Supabase y la version en vivo sigue
// siendo la vieja (g:brand con ids como "1" o "6"). Este modulo reproduce la
// misma logica y prerender.mjs escribe el resultado en dist/merchant-feed.xml,
// que Vercel sirve en /merchant-feed.xml y en /functions/v1/generate-merchant-feed
// (vercel.json). Si cambia la logica de index.ts, actualizar tambien aqui.
import { readFile } from "node:fs/promises";
import path from "node:path";

const DOMAIN = "https://netpowerit.co";

const CATEGORIA_POR_ID = {
  "1": "Baterías Para UPS",
  "2": "UPS y Accesorios",
  "3": "Infraestructura TIC",
  "4": "Energía Solar",
  "5": "Servidores",
  "6": "Licencias",
  "7": "Monitores",
  "8": "Accesorios",
};

const CONDICION_GOOGLE = {
  nuevo: "new",
  new: "new",
  reacondicionado: "refurbished",
  remanufacturado: "refurbished",
  refurbished: "refurbished",
  usado: "used",
  used: "used",
};

const NO_ES_MARCA = /^(gen[eé]ric[oa]|sin marca|no aplica|n\/?a|otr[oa]s?|net ?power( it)?|-+)$/i;

const escapeXml = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const limpio = (v) => (typeof v === "string" ? v.trim() : "");

const etiqueta = (nombre, valor) => {
  const v = limpio(valor);
  return v ? `\n      <${nombre}>${escapeXml(v)}</${nombre}>` : "";
};

/** Lee MARCA_POR_ID de marcas.ts (el literal es JSON valido salvo la coma final). */
export async function leerMarcas(root) {
  const src = await readFile(path.join(root, "supabase/functions/generate-merchant-feed/marcas.ts"), "utf8");
  const inicio = src.indexOf("{", src.indexOf("MARCA_POR_ID"));
  const fin = src.indexOf("}", inicio);
  return JSON.parse(src.slice(inicio, fin + 1).replace(/,\s*}$/, "}"));
}

function marcaRealCon(marcaPorId) {
  const nombres = Object.values(marcaPorId);
  return (bruto, nombreProducto) => {
    const v = typeof bruto === "string" ? bruto.trim() : "";
    if (!v || NO_ES_MARCA.test(v)) return "";
    if (/^\d+$/.test(v)) {
      if (v === "1" && !/\bAPC\b/i.test(String(nombreProducto ?? ""))) return "";
      return marcaPorId[v] ?? "";
    }
    const clave = v.toLowerCase();
    return nombres.find((n) => n.toLowerCase() === clave || n.toLowerCase().replace(/ /g, "-") === clave) ?? v;
  };
}

function mpnReal(sku, specs) {
  const s = limpio(sku);
  if (s && !/^SKU-\d+$/i.test(s)) return s;
  if (specs) {
    for (const clave of ["mpn", "MPN", "parte", "Parte", "numero_parte", "Referencia", "referencia"]) {
      const v = limpio(specs[clave]);
      if (v) return v;
    }
  }
  return "";
}

function gtinReal(specs) {
  if (!specs) return "";
  for (const clave of ["gtin", "GTIN", "ean", "EAN", "upc", "UPC"]) {
    const v = limpio(specs[clave]).replace(/\s|-/g, "");
    if (/^\d{8}$|^\d{12,14}$/.test(v)) return v;
  }
  return "";
}

/** products: filas activas de la base. Solo entran las de precio > 0 y con foto. */
export function construirFeed(products, marcaPorId) {
  const marcaReal = marcaRealCon(marcaPorId);
  let omitidosSinImagen = 0;
  let incluidos = 0;
  const items = products
    .filter((p) => Number(p.price) > 0)
    .map((p) => {
      const imageUrl = Array.isArray(p.images) ? limpio(p.images[0]) : "";
      if (!imageUrl) {
        omitidosSinImagen++;
        return "";
      }
      incluidos++;
      const specs = p.specs && typeof p.specs === "object" ? p.specs : null;
      const gtin = gtinReal(specs);
      const mpn = mpnReal(p.sku, specs);
      const marca = marcaReal(p.brand, p.name);
      const tieneIdentificador = Boolean(gtin || (marca && mpn));
      const precioLista = Number(p.price);
      const precioOferta =
        p.sale_price != null && Number(p.sale_price) > 0 && Number(p.sale_price) < precioLista
          ? Number(p.sale_price)
          : null;
      const condicion = CONDICION_GOOGLE[limpio(p.condition).toLowerCase()] ?? "new";
      const categoria = CATEGORIA_POR_ID[limpio(p.category)] ?? limpio(p.category);
      const descripcion = limpio(p.short_description) || limpio(p.description).slice(0, 500);
      return `
    <item>
      <g:id>${escapeXml(limpio(p.sku) || p.id)}</g:id>
      <g:title>${escapeXml(p.name)}</g:title>
      <g:description>${escapeXml(descripcion)}</g:description>
      <g:link>${DOMAIN}/producto/${escapeXml(p.slug)}</g:link>
      <g:image_link>${escapeXml(imageUrl)}</g:image_link>
      <g:availability>${(p.stock ?? 0) > 0 ? "in_stock" : "out_of_stock"}</g:availability>
      <g:price>${precioLista.toFixed(2)} COP</g:price>${
        precioOferta !== null ? `\n      <g:sale_price>${precioOferta.toFixed(2)} COP</g:sale_price>` : ""
      }
      <g:condition>${condicion}</g:condition>${etiqueta("g:brand", marca)}${etiqueta("g:gtin", gtin)}${etiqueta("g:mpn", mpn)}
      <g:identifier_exists>${tieneIdentificador ? "yes" : "no"}</g:identifier_exists>${
        categoria ? etiqueta("g:product_type", `Tecnología TIC > ${categoria}`) : ""
      }
    </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>Netpower IT - Product Feed</title>
    <link>${DOMAIN}</link>
    <description>Feed de productos para Google Merchant Center</description>
    <!-- generado en el build de Vercel; articulos omitidos por no tener imagen: ${omitidosSinImagen} -->
    ${items}
  </channel>
</rss>`;
  return { xml, incluidos, omitidosSinImagen };
}
