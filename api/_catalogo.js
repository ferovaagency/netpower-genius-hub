// Copia del catalogo que leen las paginas publicas: que se lee de la base y que
// trozo le toca a cada pagina. La usan api/catalogo-copia.js y api/catalogo.js.
// (El guion bajo hace que Vercel no publique este archivo como funcion.)
import { gzipSync } from "node:zlib";
import { productosParaArticulo } from "../src/lib/blog-productos.js";

// Datos publicos: los mismos que ya llegan a cualquier navegador. Con esta clave
// solo se lee lo que las politicas de la base dejan ver a un visitante.
const BASE = "https://uyqroiydexhdazxzrypd.supabase.co/rest/v1/";
const CLAVE_PUBLICA =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5cXJvaXlkZXhoZGF6eHpyeXBkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM0NDYzNzEsImV4cCI6MjA4OTAyMjM3MX0.0LFxnAoQCkCweMEBqLWm-w4HVMPAr8jzN8w3j_IiIt4";

const PRODUCTO =
  "id,slug,name,description,short_description,price,sale_price,sku,mpn,stock,images,category,brand,specs,meta_title,meta_description,active,featured,created_at";
const MARCA = "id,slug,name,logo_url";
const PAGINA = 1000;

async function leer(consulta) {
  const filas = [];
  for (let desde = 0; ; desde += PAGINA) {
    const r = await fetch(`${BASE}${consulta}&limit=${PAGINA}&offset=${desde}`, {
      headers: { apikey: CLAVE_PUBLICA, Authorization: `Bearer ${CLAVE_PUBLICA}` },
      signal: AbortSignal.timeout(20_000),
    });
    if (!r.ok) throw new Error(`${consulta.split("?")[0]} respondio ${r.status}`);
    const parte = await r.json();
    filas.push(...parte);
    if (parte.length < PAGINA) return filas;
  }
}

/** Unica lectura de la base. El orden es el que pedian las paginas. */
export async function leerBase() {
  const [products, brands, blogs] = await Promise.all([
    leer(`products?select=${PRODUCTO}&active=eq.true&order=created_at.desc,id`),
    leer(`brands?select=${MARCA}&show_in_home=eq.true&order=display_order.asc,id`),
    leer("blogs?select=*&publicado=eq.true&order=fecha_publicacion.desc,id"),
  ]);
  // Un catalogo vacio es casi seguro un error: mejor que la pagina use la base.
  if (!products.length) throw new Error("el catalogo llego vacio");
  return { generado: new Date().toISOString(), products, brands, blogs };
}

const elegir = (o, campos) => Object.fromEntries(campos.map((c) => [c, o[c] ?? null]));
const TARJETA = [
  "id", "slug", "name", "short_description", "price", "sale_price", "sku", "mpn", "stock",
  "images", "category", "brand", "active", "featured",
];
const RESUMEN_BLOG = [
  "id", "slug", "h1", "resumen_intro", "industria", "imagen_portada", "imagen_alt", "fecha_publicacion", "autor",
];
const tarjetas = (filas) => filas.map((p) => elegir(p, TARJETA));

/** Lo que pide cada pagina. Los nombres de columna son los de la base. */
export const vistas = {
  // La tienda busca tambien dentro de la descripcion.
  tienda: (c) => ({ productos: c.products.map((p) => elegir(p, [...TARJETA, "description"])) }),
  producto: (c, { slug }) => ({ producto: c.products.find((p) => p.slug === slug) ?? null }),
  relacionados: (c, { categoria, excluir }) => ({
    productos: tarjetas(c.products.filter((p) => p.category === categoria && p.id !== excluir).slice(0, 40)),
  }),
  porid: (c, { ids }) => {
    const pedidos = new Set(String(ids ?? "").split(",").slice(0, 50));
    return { productos: c.products.filter((p) => pedidos.has(p.id)).map((p) => elegir(p, [...TARJETA, "description", "specs"])) };
  },
  inicio: (c) => ({
    destacados: tarjetas([...c.products].sort((a, b) => Number(b.featured === true) - Number(a.featured === true)).slice(0, 40)),
    categorias: c.products.map((p) => p.category),
    marcas: c.brands,
    articulos: c.blogs.slice(0, 3).map((b) => elegir(b, ["slug", "h1", "resumen_intro", "industria"])),
  }),
  buscar: (c, { q, max }) => {
    const texto = String(q ?? "").trim().toLowerCase();
    if (!texto) return { productos: [] };
    const cabe = (v) => String(v ?? "").toLowerCase().includes(texto);
    return {
      productos: tarjetas(
        c.products
          .filter((p) => cabe(p.name) || cabe(p.sku) || cabe(p.brand) || cabe(p.short_description))
          .slice(0, Math.min(Number(max) || 60, 60)),
      ),
    };
  },
  chat: (c) => ({
    productos: c.products
      .slice(0, 500)
      .map((p) => elegir(p, ["id", "slug", "name", "brand", "category", "price", "sale_price", "stock"])),
  }),
  blog: (c) => ({ articulos: c.blogs.map((b) => elegir(b, RESUMEN_BLOG)) }),
  articulo: (c, { slug }) => ({
    articulo: c.blogs.find((b) => b.slug === slug) ?? null,
    otros: c.blogs.filter((b) => b.slug !== slug).slice(0, 12).map((b) => elegir(b, RESUMEN_BLOG)),
    productos: productosParaArticulo(slug, c.products).map((p) =>
      elegir(p, ["slug", "name", "price", "sale_price", "images", "active"])),
  }),
};

/** `cdn`: cuanto la guarda la red de Vercel. Sin `cdn`, no se guarda. */
export const responder = (cuerpo, { status = 200, cdn, navegador = "no-store", tipo = "application/json" } = {}) =>
  new Response(gzipSync(JSON.stringify(cuerpo)), {
    status,
    headers: {
      "Content-Type": tipo,
      // La copia completa viaja como archivo .gz; los trozos los abre el navegador.
      ...(tipo === "application/json" ? { "Content-Encoding": "gzip" } : {}),
      "Cache-Control": navegador,
      ...(cdn ? { "Vercel-CDN-Cache-Control": cdn } : {}),
      "X-Robots-Tag": "noindex",
    },
  });
