// Costo de envío del checkout.
//
// Los porcentajes, los mínimos y las zonas NO están aquí: viven en las tablas
// `envio_tarifas`, `envio_zonas` y `envio_destinos` de la base, y los calcula la
// función `cotizar_envio`. El pedido se valida allá con la misma función.
import { supabase } from "@/integrations/supabase/client";

/** Producto oculto de $1.000: tantas unidades como miles de pesos cueste el envío. */
const PRODUCTO_ENVIO = "00000000-0000-4000-8000-000000001000";
const VALOR_UNIDAD = 1000;

export type Envio = {
  estado: "gratis" | "digital" | "calculado" | "cotizar";
  costo: number;
  zona_nombre: string;
};

/** Con estos nombres, sin tildes y en minúsculas, busca la base la zona del destino. */
export const DEPARTAMENTOS = [
  "Bogotá D.C.", "Amazonas", "Antioquia", "Arauca", "Atlántico", "Bolívar", "Boyacá", "Caldas",
  "Caquetá", "Casanare", "Cauca", "Cesar", "Chocó", "Córdoba", "Cundinamarca", "Guainía",
  "Guaviare", "Huila", "La Guajira", "Magdalena", "Meta", "Nariño", "Norte de Santander",
  "Putumayo", "Quindío", "Risaralda", "San Andrés y Providencia", "Santander", "Sucre", "Tolima",
  "Valle del Cauca", "Vaupés", "Vichada",
];

/** Sugerencias al escribir la ciudad; se puede escribir cualquier otra. */
export const CIUDADES: Record<string, string[]> = {
  "Bogotá D.C.": ["Bogotá"],
  Antioquia: ["Medellín", "Bello", "Itagüí", "Envigado", "Sabaneta", "Rionegro", "La Estrella", "Copacabana", "Girardota", "Apartadó"],
  Atlántico: ["Barranquilla", "Soledad", "Malambo", "Puerto Colombia"],
  Bolívar: ["Cartagena", "Turbaco", "Magangué"],
  Boyacá: ["Tunja", "Duitama", "Sogamoso", "Chiquinquirá"],
  Caldas: ["Manizales", "Villamaría", "Chinchiná", "La Dorada"],
  Caquetá: ["Florencia"],
  Casanare: ["Yopal", "Aguazul", "Villanueva"],
  Arauca: ["Arauca", "Saravena", "Tame"],
  Cauca: ["Popayán", "Santander de Quilichao"],
  Cesar: ["Valledupar", "Aguachica"],
  Chocó: ["Quibdó"],
  Córdoba: ["Montería", "Cereté", "Sahagún"],
  Cundinamarca: ["Soacha", "Chía", "Cota", "Funza", "Mosquera", "Madrid", "Facatativá", "Zipaquirá", "Cajicá", "Tocancipá", "Fusagasugá", "Girardot"],
  Huila: ["Neiva", "Pitalito", "Garzón"],
  "La Guajira": ["Riohacha", "Maicao"],
  Magdalena: ["Santa Marta", "Ciénaga"],
  Meta: ["Villavicencio", "Acacías", "Granada"],
  Nariño: ["Pasto", "Ipiales", "Tumaco"],
  "Norte de Santander": ["Cúcuta", "Ocaña", "Pamplona"],
  Putumayo: ["Mocoa", "Puerto Asís"],
  Quindío: ["Armenia", "Calarcá"],
  Risaralda: ["Pereira", "Dosquebradas", "Santa Rosa de Cabal"],
  Santander: ["Bucaramanga", "Floridablanca", "Girón", "Piedecuesta", "Barrancabermeja"],
  Sucre: ["Sincelejo", "Corozal"],
  Tolima: ["Ibagué", "Espinal", "Honda"],
  "Valle del Cauca": ["Cali", "Palmira", "Yumbo", "Jamundí", "Buga", "Tuluá", "Buenaventura", "Cartago"],
};

type Linea = { productId: string; quantity: number };

export async function cotizarEnvio(items: Linea[], departamento: string, ciudad: string): Promise<Envio> {
  const { data, error } = await supabase.rpc(
    "cotizar_envio" as never,
    { _items: items, _departamento: departamento, _ciudad: ciudad } as never,
  );
  if (error) throw error;
  const e = data as unknown as Envio | null;
  if (!e || !["gratis", "digital", "calculado", "cotizar"].includes(e.estado) || !Number.isFinite(Number(e.costo)))
    throw new Error("Respuesta de envío inválida");
  return { ...e, costo: Number(e.costo) };
}

/** Línea que suma el envío al total del pedido. La base la saca y la guarda en `shipping_cost`. */
export function lineaDeEnvio(costo: number) {
  if (costo <= 0) return [];
  return [{
    productId: PRODUCTO_ENVIO,
    name: "Envío",
    sku: "ENVIO",
    quantity: Math.round(costo / VALOR_UNIDAD),
    unitPrice: VALOR_UNIDAD,
  }];
}
