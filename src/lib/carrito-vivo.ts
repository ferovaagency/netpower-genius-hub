import type { CartItem } from "@/types/store";

/** Lo que se le vuelve a preguntar a la base por cada producto del carrito. */
export interface FilaViva {
  id: string;
  price: number | string | null;
  sale_price: number | string | null;
  stock: number | null;
  active: boolean | null;
}

const pesos = (n: number) => `$${Math.round(n).toLocaleString("es-CO")}`;

/**
 * Pone el carrito al dia con la base. La tienda muestra una copia de hasta una
 * hora, y un carrito guardado puede tener dias: aqui se corrigen precio,
 * existencias y productos retirados antes de pagar.
 */
export function revisarCarrito(items: CartItem[], filas: FilaViva[]): { items: CartItem[]; avisos: string[] } {
  const viva = new Map(filas.map((f) => [f.id, f]));
  const avisos: string[] = [];
  const quedan: CartItem[] = [];

  for (const item of items) {
    const { product, quantity } = item;
    const fila = viva.get(product.id);
    if (!fila || fila.active === false) {
      avisos.push(`${product.name} ya no está disponible y salió del carrito`);
      continue;
    }
    const price = Number(fila.price ?? 0);
    const salePrice = Number(fila.sale_price ?? 0) > 0 ? Number(fila.sale_price) : null;
    const ahora = salePrice ?? price;
    if (!(ahora > 0) || fila.stock === null) {
      avisos.push(`${product.name} ahora se cotiza por WhatsApp y salió del carrito`);
      continue;
    }
    if (fila.stock <= 0) {
      avisos.push(`${product.name} se agotó y salió del carrito`);
      continue;
    }
    const cantidad = Math.min(quantity, fila.stock);
    if (cantidad < quantity) avisos.push(`Quedan ${fila.stock} unidades de ${product.name}: ajustamos la cantidad`);
    if (ahora !== (product.salePrice || product.price)) avisos.push(`${product.name} ahora vale ${pesos(ahora)}`);
    quedan.push({ ...item, quantity: cantidad, product: { ...product, price, salePrice, stock: fila.stock, active: true } });
  }
  return { items: quedan, avisos };
}
