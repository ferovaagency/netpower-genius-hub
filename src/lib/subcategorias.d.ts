// Tipos de src/lib/subcategorias.js (JavaScript plano para que lo lea el
// prerender en Node sin compilar).

export type ReglaSubcategoria =
  | { tipo: "ups"; vaMin: number; vaMax: number; modo?: undefined }
  | { tipo: "ups"; modo: "online" | "interactiva"; vaMin?: undefined; vaMax?: undefined }
  | { tipo: "rack" }
  | { tipo: "regulador" };

export type Subcategoria = {
  parent: string;
  slug: string;
  grupo: string;
  name: string;
  keyword: string;
  h1: string;
  intro: string;
  metaTitle: string;
  metaDescription: string;
  regla: ReglaSubcategoria;
  html: string;
  faqs: { question: string; answer: string }[];
};

export const SUBCATEGORIAS: Subcategoria[];
export function potenciaVA(texto: string | null | undefined): number | null;
export function esUps(nombre: string | null | undefined): boolean;
export function tipoUps(nombre: string | null | undefined, resumen?: string | null): "online" | "interactiva" | null;
export function esRack(nombre: string | null | undefined): boolean;
export function esRegulador(nombre: string | null | undefined): boolean;
export function coincideSubcategoria(
  sub: Subcategoria,
  producto: { name?: string | null; shortDesc?: string | null; short_description?: string | null },
): boolean;
export function rutaSubcategoria(sub: Subcategoria): string;
export function subcategoriasDe(parentSlug: string): Subcategoria[];
export function buscarSubcategoria(parentSlug: string, slug: string): Subcategoria | undefined;
