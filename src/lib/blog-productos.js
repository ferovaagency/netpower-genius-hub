// Productos con precio dentro de cada articulo del blog.
//
// Por que existe (17 dic 2026, tarea "Convertir el trafico en cotizaciones"):
// los articulos que mas cerca estan de la pagina 1 piden precio. Ejemplo:
// "paneles solares precios para casas" (320/mes) esta en el puesto 23 con
// /blog/paneles-solares-para-casa-colombia, que no mostraba ni un precio ni un
// enlace a una ficha. Fuente: Ubersuggest, Colombia, espanol, 17 dic 2026.
//
// Cada articulo muestra las fichas del catalogo que responden a su busqueda,
// con precio, y un boton para cotizar. Los productos se buscan por nombre, asi
// que una ficha nueva aparece sola si su nombre trae el termino.
//
// JavaScript plano a proposito, igual que subcategorias.js: lo usan la app de
// React (BlogPostPage) y el prerender en Node, que no compila TypeScript.

/** Reglas por articulo. `terminos` se buscan dentro del nombre (sin tildes,
 *  en minusculas). Se intercalan: un producto de cada termino por turno, para
 *  que el bloque de paneles solares muestre tambien inversores y baterias. */
export const PRODUCTOS_POR_ARTICULO = {
  "paneles-solares-para-casa-colombia": {
    titulo: "Precios de paneles solares, inversores y baterías",
    terminos: ["panel solar mono", "inversor solar", "bateria solar"],
  },
  "paneles-solares-con-baterias-o-a-la-red": {
    titulo: "Precios de baterías solares e inversores",
    terminos: ["bateria solar", "inversor solar", "panel solar mono"],
  },
  "inversor-hibrido": {
    titulo: "Precios de inversores solares",
    terminos: ["inversor solar", "controlador de cargador solar"],
  },
  "ups-para-computador": {
    titulo: "UPS para computador con precio",
    terminos: ["ups interactiva", "ups 1kva", "ups on line", "ups online"],
  },
  "que-es-una-ups": {
    titulo: "UPS con precio en el catálogo",
    terminos: ["ups interactiva", "ups online", "ups on line"],
  },
  "regulador-de-voltaje-o-ups": {
    titulo: "Reguladores y UPS con precio",
    terminos: ["regulador", "ups interactiva"],
  },
  "ups-para-servidor": {
    titulo: "UPS online para servidor con precio",
    terminos: ["ups online", "ups on line"],
  },
  "cuanto-dura-una-ups-de-3-kva": {
    titulo: "UPS de 3 kVA y bancos de baterías con precio",
    terminos: ["3kva", "3 kva", "3000va", "3k online"],
  },
  "bateria-12v-9ah": {
    titulo: "Baterías para UPS con precio",
    terminos: ["bateria 12v", "bateria para ups"],
  },
  "disco-duro-externo-o-ssd": {
    titulo: "Discos y SSD con precio",
    terminos: ["disco estado solido", "ssd", "disco duro"],
  },
};

const MAX = 6;

export const sinTildes = (v) =>
  String(v ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Precio de venta real: sale_price solo cuenta si es mayor que 0. */
export function precioVenta(p) {
  const oferta = Number(p.sale_price ?? p.salePrice ?? 0);
  return oferta > 0 ? oferta : Number(p.price ?? 0);
}

function tieneFoto(p) {
  return Array.isArray(p.images) && typeof p.images[0] === "string" && p.images[0].trim() !== "";
}

/**
 * Elige hasta 6 productos con precio y foto para un articulo.
 * `productos` acepta filas de la base (sale_price) o productos de la app (salePrice).
 * Devuelve [] si el articulo no tiene regla o no hay productos que mostrar.
 */
export function productosParaArticulo(slug, productos) {
  const regla = PRODUCTOS_POR_ARTICULO[slug];
  if (!regla || !Array.isArray(productos)) return [];
  const vendibles = productos.filter((p) => p && p.slug && precioVenta(p) > 0 && tieneFoto(p) && p.active !== false);
  const grupos = regla.terminos.map((t) =>
    vendibles
      .filter((p) => sinTildes(p.name).includes(sinTildes(t)))
      .sort((a, b) => precioVenta(a) - precioVenta(b)),
  );
  const elegidos = [];
  const vistos = new Set();
  for (let ronda = 0; elegidos.length < MAX; ronda++) {
    let alguno = false;
    for (const g of grupos) {
      const p = g[ronda];
      if (!p) continue;
      alguno = true;
      if (vistos.has(p.slug)) continue;
      vistos.add(p.slug);
      elegidos.push(p);
      if (elegidos.length >= MAX) break;
    }
    if (!alguno) break;
  }
  return elegidos;
}
