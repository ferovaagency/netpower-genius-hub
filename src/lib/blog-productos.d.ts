export type ReglaArticulo = { titulo: string; terminos: string[] };
export const PRODUCTOS_POR_ARTICULO: Record<string, ReglaArticulo>;
export function sinTildes(v: unknown): string;
export function precioVenta(p: { price?: number | null; sale_price?: number | null; salePrice?: number | null }): number;
export function productosParaArticulo<T extends { slug: string; name: string }>(slug: string, productos: T[]): T[];
