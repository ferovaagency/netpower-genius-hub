import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MARCA_POR_ID, marcaReal } from "../../supabase/functions/generate-merchant-feed/marcas";

describe("marca del feed de Merchant Center", () => {
  it("los ids coinciden con store-data.ts", () => {
    const fuente = readFileSync("src/data/store-data.ts", "utf8");
    const bloque = fuente.slice(fuente.indexOf("export const brands"));
    const lista = bloque.slice(0, bloque.indexOf("\n];"));
    const esperado = Object.fromEntries(
      [...lista.matchAll(/id:\s*"(\d+)".*?name:\s*"([^"]+)"/g)].map((m) => [m[1], m[2]]),
    );
    expect(MARCA_POR_ID).toEqual(esperado);
  });

  it("convierte ids y nombres, y omite lo que no es marca", () => {
    expect(marcaReal("3", "UPS 1KVA")).toBe("Powest");
    expect(marcaReal("western-digital", "Disco")).toBe("Western Digital");
    expect(marcaReal("Genius", "Mouse")).toBe("Genius");
    expect(marcaReal("1", "Mini UPS APC CP12036LI")).toBe("APC");
    expect(marcaReal("1", "PATCH CORD CAT 6 7FT AZUL")).toBe("");
    for (const v of [null, "", "  ", "999", "Genérico", "N/A", "Sin marca", "NetPower IT"]) {
      expect(marcaReal(v, "Producto")).toBe("");
    }
  });
});
