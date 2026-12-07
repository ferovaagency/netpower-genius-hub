import { describe, expect, it } from "vitest";
import { fichaCompleta } from "@/lib/ficha-completa";

const completa = {
  price: 0,
  images: ["https://ejemplo.co/foto.webp"],
  description: "<p>Descripcion suficientemente larga para pasar el minimo de cincuenta.</p>",
  sku: "ABC-1",
};

describe("fichaCompleta", () => {
  it("con precio siempre es completa", () => {
    expect(fichaCompleta({ price: 1000 })).toBe(true);
  });
  it("sin precio exige foto, descripcion y SKU", () => {
    expect(fichaCompleta(completa)).toBe(true);
    expect(fichaCompleta({ ...completa, images: [] })).toBe(false);
    expect(fichaCompleta({ ...completa, description: "<p>corta</p>" })).toBe(false);
    expect(fichaCompleta({ ...completa, sku: " " })).toBe(false);
  });
});
