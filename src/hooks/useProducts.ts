import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { leerCopia } from "@/lib/copia";
import type { Product } from "@/types/store";

// Convierte snake_case de Supabase → camelCase del tipo Product
// IMPORTANTE: stock puede ser null = "consultar precio"; 0 = sin stock real; >0 = disponible
const mapRow = (row: any): Product => ({
  id:          row.id,
  slug:        row.slug,
  name:        row.name,
  description: row.description ?? "",
  shortDesc:   row.short_description ?? row.short_desc ?? "",
  price:       Number(row.price),
  salePrice:   row.sale_price ? Number(row.sale_price) : null,
  sku:         row.sku ?? "",
  mpn:         row.mpn ?? "",
  stock:       row.stock === null || row.stock === undefined ? null : Number(row.stock),
  images:      row.images ?? [],
  categoryId:  row.category ?? row.category_id ?? "",
  brandId:     row.brand ?? row.brand_id ?? "",
  specs:       row.specs ?? {},
  metaTitle:   row.meta_title ?? "",
  metaDesc:    row.meta_description ?? row.meta_desc ?? "",
  active:      row.active ?? true,
  featured:    row.featured ?? false,
});

// Convierte camelCase del tipo Product → snake_case para Supabase
const mapToRow = (p: Partial<Product>) => ({
  ...(p.slug        !== undefined && { slug:             p.slug }),
  ...(p.name        !== undefined && { name:             p.name }),
  ...(p.description !== undefined && { description:      p.description }),
  ...(p.shortDesc   !== undefined && { short_description: p.shortDesc }),
  ...(p.price       !== undefined && { price:            p.price }),
  ...(p.salePrice   !== undefined && { sale_price:       p.salePrice }),
  ...(p.sku         !== undefined && { sku:              p.sku }),
  ...(p.mpn         !== undefined && { mpn:              p.mpn }),
  ...(p.stock       !== undefined && { stock:            p.stock }),
  ...(p.images      !== undefined && { images:           p.images }),
  ...(p.categoryId  !== undefined && { category:         p.categoryId }),
  ...(p.brandId     !== undefined && { brand:            p.brandId }),
  ...(p.specs       !== undefined && { specs:            p.specs }),
  ...(p.metaTitle   !== undefined && { meta_title:       p.metaTitle }),
  ...(p.metaDesc    !== undefined && { meta_description: p.metaDesc }),
  ...(p.active      !== undefined && { active:           p.active }),
  ...(p.featured    !== undefined && { featured:         p.featured }),
});

// ─── Hook principal ───────────────────────────────────────────────────────────
export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (err) {
      setError(err.message);
    } else {
      setProducts((data ?? []).map(mapRow));
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  return { products, loading, error, refetch: fetchProducts };
}

// ─── Funciones CRUD independientes (para usar fuera del hook) ─────────────────

export async function insertProduct(product: Omit<Product, "id">): Promise<Product> {
  const { data, error } = await supabase
    .from("products")
    .insert(mapToRow(product))
    .select()
    .single();

  if (error) throw new Error(error.message);
  return mapRow(data);
}

export async function upsertProductDB(product: Product): Promise<{ product: Product; updated: boolean }> {
  // Buscar si ya existe por slug o nombre
  const { data: existing } = await supabase
    .from("products")
    .select("id")
    .or(`slug.eq.${product.slug},name.ilike.${product.name}`)
    .maybeSingle();

  if (existing?.id) {
    // Actualizar
    const { data, error } = await supabase
      .from("products")
      .update(mapToRow(product))
      .eq("id", existing.id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return { product: mapRow(data), updated: true };
  }

  // Insertar nuevo
  const { data, error } = await supabase
    .from("products")
    .insert(mapToRow(product))
    .select()
    .single();

  if (error) throw new Error(error.message);
  return { product: mapRow(data), updated: false };
}

export async function updateProductDB(id: string, updates: Partial<Product>): Promise<Product> {
  const { data, error } = await supabase
    .from("products")
    .update(mapToRow(updates))
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return mapRow(data);
}

export async function deleteProductDB(id: string): Promise<void> {
  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);
}

export async function setProductActiveDB(id: string, active: boolean): Promise<Product> {
  return updateProductDB(id, { active });
}

export async function fetchAllProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map(mapRow);
}

/** Catalogo para las paginas publicas: sale de la copia que se renueva cada hora.
 *  El panel usa fetchAllProducts, que siempre pregunta a la base. */
export async function leerTienda(): Promise<Product[]> {
  const copia = await leerCopia<{ productos: any[] }>("tienda");
  return copia ? copia.productos.map(mapRow) : fetchAllProducts();
}

/** Ficha publica. Si la copia no la trae (recien publicada u oculta), se busca en la base. */
export async function leerFicha(slug: string): Promise<Product | null> {
  const copia = await leerCopia<{ producto: any | null }>("producto", { slug });
  return copia?.producto ? mapRow(copia.producto) : fetchProductBySlug(slug);
}

/**
 * Relacionados de la misma categoria. Existe para NO usar fetchAllProducts en la
 * ficha: esa trae las ~750 filas completas (descripcion y specs incluidas) solo
 * para quedarse con cuatro, y hasta que no terminaba la ficha no pintaba nada.
 */
/** Cuanto "vale" mostrar un producto en un listado: con foto y precio primero.
 *  Lo usan los relacionados y el orden por relevancia de la tienda, para que
 *  los enlaces internos apunten a fichas que se pueden vender. */
export function puntajeVitrina(p: Product): number {
  const precio = (p.salePrice ?? p.price) > 0;
  const foto = typeof p.images?.[0] === "string" && p.images[0].trim() !== "";
  return (p.featured ? 4 : 0) + (precio ? 2 : 0) + (foto ? 1 : 0);
}

export async function fetchRelatedProducts(
  categoryId: string,
  excludeId: string,
  limit = 4,
  precioReferencia = 0,
): Promise<Product[]> {
  // Se trae una muestra mas grande y se elige aqui: primero las fichas con foto
  // y precio, y entre ellas las de precio parecido (una UPS de 10 kVA no es
  // "relacionada" de una de 650 VA aunque compartan categoria).
  const copia = await leerCopia<{ productos: any[] }>("relacionados", { categoria: categoryId, excluir: excludeId });
  let filas = copia?.productos;
  if (!filas) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("category", categoryId)
      .eq("active", true)
      .neq("id", excludeId)
      .order("created_at", { ascending: false })
      .limit(Math.max(limit * 10, 40));

    if (error) throw new Error(error.message);
    filas = data ?? [];
  }
  const distancia = (p: Product) => {
    const precio = p.salePrice ?? p.price;
    if (!precioReferencia || !precio) return Number.MAX_SAFE_INTEGER;
    return Math.abs(Math.log(precio / precioReferencia));
  };
  return filas
    .map(mapRow)
    .sort((a, b) => puntajeVitrina(b) - puntajeVitrina(a) || distancia(a) - distancia(b))
    .slice(0, limit);
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapRow(data) : null;
}
