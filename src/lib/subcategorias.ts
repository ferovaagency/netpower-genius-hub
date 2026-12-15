import { subcategories, type Subcategory } from "@/data/store-data";

// Igual a enSubcategoria() de scripts/prerender.mjs: si cambia, actualizar los dos.
interface ProductoRegla {
  name?: string;
  mpn?: string;
  sku?: string;
}

export function enSubcategoria(p: ProductoRegla, sub: Subcategory): boolean {
  const nombre = (p.name || "").trim();
  if (sub.excluir && new RegExp(sub.excluir, "i").test(nombre)) return false;
  if (sub.nombre && new RegExp(sub.nombre, "i").test(nombre)) return true;
  const ref = (p.mpn || p.sku || "").trim();
  return Boolean(sub.referencia && ref && new RegExp(sub.referencia, "i").test(ref));
}

export const subcategoriaPorSlug = (slug: string) => subcategories.find((s) => s.slug === slug);

export const subcategoriasDe = (parentSlug: string) => subcategories.filter((s) => s.parentSlug === parentSlug);
