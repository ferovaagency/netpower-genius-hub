import { afterEach, describe, expect, it, vi } from "vitest";
import { gunzipSync } from "node:zlib";
import { responder, vistas } from "../../api/_catalogo.js";
import { leerCopia } from "@/lib/copia";
import { revisarCarrito, type FilaViva } from "@/lib/carrito-vivo";
import type { CartItem, Product } from "@/types/store";

const producto = (id: string, mas: object = {}) => ({
  id, slug: `p-${id}`, name: `UPS ${id}`, description: "<p>larga</p>", short_description: "corta", price: 100, sale_price: null,
  sku: `SKU${id}`, mpn: "", stock: 5, images: ["https://x/f.jpg"], category: "UPS", brand: "Forza", specs: { a: 1 },
  meta_title: "", meta_description: "", active: true, featured: false, ...mas,
});
const copia = {
  generado: "2026-12-30T00:00:00Z",
  products: [producto("1"), producto("2", { featured: true }), producto("3", { category: "Discos", brand: "Kingston", name: "SSD" })],
  brands: [{ id: "m", slug: "forza", name: "Forza", logo_url: null }],
  blogs: [{ id: 1, slug: "a", h1: "A", contenido_html: "x" }, { id: 2, slug: "b", h1: "B", contenido_html: "y" }],
};
const v = vistas as unknown as Record<string, (c: typeof copia, p?: Record<string, string>) => any>;

describe("trozos de la copia", () => {
  it("el inicio pone primero los destacados y no manda descripciones", () => {
    const r = v.inicio(copia);
    expect(r.destacados.map((p: any) => p.id)).toEqual(["2", "1", "3"]);
    expect(r.destacados[0]).not.toHaveProperty("description");
    expect(r.categorias).toEqual(["UPS", "UPS", "Discos"]);
  });
  it("la ficha trae todo, y null si no existe", () => {
    expect(v.producto(copia, { slug: "p-1" }).producto.specs).toEqual({ a: 1 });
    expect(v.producto(copia, { slug: "nada" }).producto).toBeNull();
  });
  it("los relacionados son de la categoria y sin la propia ficha", () => {
    expect(v.relacionados(copia, { categoria: "UPS", excluir: "1" }).productos.map((p: any) => p.id)).toEqual(["2"]);
  });
  it("busca por nombre, referencia y marca sin importar mayusculas", () => {
    expect(v.buscar(copia, { q: "KINGSTON" }).productos).toHaveLength(1);
    expect(v.buscar(copia, { q: "sku2" }).productos[0].id).toBe("2");
    expect(v.buscar(copia, { q: "ups", max: "1" }).productos).toHaveLength(1);
    expect(v.buscar(copia, { q: " " }).productos).toEqual([]);
  });
  it("el articulo trae los otros sin su texto", () => {
    const r = v.articulo(copia, { slug: "a" });
    expect(r.articulo.contenido_html).toBe("x");
    expect(r.otros.map((b: any) => b.slug)).toEqual(["b"]);
    expect(r.otros[0]).not.toHaveProperty("contenido_html");
  });
  it("un error no se guarda en la red de Vercel", () => {
    expect(responder({}, { status: 503 }).headers.get("Vercel-CDN-Cache-Control")).toBeNull();
  });
  it("la respuesta va comprimida y se puede abrir", async () => {
    const r = responder({ ok: 1 }, { cdn: "max-age=1" });
    expect(JSON.parse(gunzipSync(Buffer.from(await r.arrayBuffer())).toString())).toEqual({ ok: 1 });
  });
});

describe("si la copia no sirve, la pagina usa la base", () => {
  const real = globalThis.fetch;
  afterEach(() => { globalThis.fetch = real; });
  const responde = (r: () => Promise<Response>) => { globalThis.fetch = vi.fn(r) as unknown as typeof fetch; };

  it.each([
    ["503", async () => new Response('{"error":"x"}', { status: 503, headers: { "content-type": "application/json" } })],
    ["la vista previa contesta la pagina", async () => new Response("<!doctype html>", { headers: { "content-type": "text/html" } })],
    ["sin red", async () => { throw new TypeError("red"); }],
  ])("%s", async (_n, r) => {
    responde(r as () => Promise<Response>);
    expect(await leerCopia("inicio")).toBeNull();
  });
  it("lecturas iguales a la vez hacen una sola peticion", async () => {
    responde(async () => new Response('{"a":1}', { headers: { "content-type": "application/json" } }));
    const [a, b] = await Promise.all([leerCopia("inicio"), leerCopia("inicio")]);
    expect(a).toEqual(b);
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });
});

describe("carrito contra la base", () => {
  const item = (id: string, price: number, quantity = 1, salePrice: number | null = null): CartItem => ({
    quantity, product: { id, name: id, price, salePrice, stock: 9, active: true } as Product,
  });
  const fila = (id: string, mas: Partial<FilaViva> = {}): FilaViva => ({ id, price: 100, sale_price: null, stock: 5, active: true, ...mas });

  it("sin cambios no avisa", () => {
    const r = revisarCarrito([item("a", 100, 2)], [fila("a", { price: "100.00" })]);
    expect(r.avisos).toEqual([]);
    expect(r.items[0].quantity).toBe(2);
  });
  it("corrige el precio y la oferta", () => {
    expect(revisarCarrito([item("a", 90)], [fila("a")]).items[0].product.price).toBe(100);
    const r = revisarCarrito([item("a", 100)], [fila("a", { sale_price: 80 })]);
    expect(r.items[0].product.salePrice).toBe(80);
    expect(r.avisos).toHaveLength(1);
  });
  it("ajusta la cantidad a las existencias", () => {
    const r = revisarCarrito([item("a", 100, 8)], [fila("a", { stock: 3 })]);
    expect(r.items[0].quantity).toBe(3);
    expect(r.avisos).toHaveLength(1);
  });
  it.each([
    ["retirado", []],
    ["oculto", [fila("a", { active: false })]],
    ["agotado", [fila("a", { stock: 0 })]],
    ["sin existencias asignadas", [fila("a", { stock: null })]],
    ["sin precio", [fila("a", { price: 0 })]],
  ])("saca del carrito lo %s", (_n, filas) => {
    const r = revisarCarrito([item("a", 100)], filas as FilaViva[]);
    expect(r.items).toEqual([]);
    expect(r.avisos).toHaveLength(1);
  });
});
