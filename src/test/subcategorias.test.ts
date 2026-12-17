import { describe, expect, it } from "vitest";
import {
  SUBCATEGORIAS,
  buscarSubcategoria,
  coincideSubcategoria,
  esRack,
  esUps,
  potenciaVA,
  tipoUps,
} from "@/lib/subcategorias";

// Nombres reales del catalogo (docs/merchant-productos-sin-precio.csv y
// docs/fichas-con-noindex-2026-12-07.csv).
const en = (slug: string, name: string, shortDesc = "") => {
  const [parent, sub] = slug.split("/");
  const s = buscarSubcategoria(parent, sub);
  if (!s) throw new Error(`no existe ${slug}`);
  return coincideSubcategoria(s, { name, shortDesc });
};

describe("potencia de una UPS", () => {
  it("lee VA, kVA, kW y la K del modelo", () => {
    expect(potenciaVA("UPS APC Easy BV1000 1000VA/600W")).toBe(1000);
    expect(potenciaVA("UPS ON LINE CDP UPO11-1.5 AX 1500VA/1500W Power Factor")).toBe(1500);
    expect(potenciaVA("UPS Powest 3KVA Online Rack")).toBe(3000);
    expect(potenciaVA("UPS APC Smart SRT 6kVA 6000W Online")).toBe(6000);
    expect(potenciaVA("UPS Online Forza Zeus2 FTP-220K 20kW 208V Torre Trifásica LCD")).toBe(20000);
    expect(potenciaVA("UPS WATTANA ONLINE 2KVA EN TORRE 2KVA - 1,8KW - 4 SALIDAS - SALIDA 110VAC")).toBe(2000);
    expect(potenciaVA("Mini UPS Forza DC-140USB 14W USB")).toBeNull();
  });
});

describe("que es una UPS", () => {
  it("excluye baterias, kits, cables y chasis", () => {
    expect(esUps("UPS Online Forza FDC-2000T 2000VA / 1800W 120V 4 Tomas Monofásica")).toBe(true);
    expect(esUps("APC Smart-UPS SRT 3000XLA | 3000VA 120V Online")).toBe(true);
    expect(esUps("KIT DE BATERIAS UPS 3KVA RACK")).toBe(false);
    expect(esUps("Cable para UPS Powest 2 KVA (CABL-0373) | NetPower IT")).toBe(false);
    expect(esUps("Chasis Externo Powest para Baterías UPS 1-3 KVA Rack")).toBe(false);
    expect(esUps("Batería Sellada para UPS Forza FUB-1290 12V 9Ah")).toBe(false);
    expect(esUps("SNMP UPS RACK 3, 6 Y 10 KVA")).toBe(false);
    expect(esUps("Mini UPS Forza DC-140USB 14W USB")).toBe(false);
  });

  it("distingue online de interactiva aunque el nombre no lo diga", () => {
    expect(tipoUps("UPS APC Easy SRV2KA 2000VA 120V")).toBe("online");
    expect(tipoUps("APC Smart-UPS SRT2200XLA 2000VA/1800W")).toBe("online");
    expect(tipoUps("UPS ON LINE CDP UPO11-1.5 AX 1500VA/1500W")).toBe("online");
    expect(tipoUps("UPS APC Easy BV1000 1000VA/600W")).toBe("interactiva");
    expect(tipoUps("UPS CDP R-UPR1008 1000VA 400W")).toBe("interactiva");
    expect(tipoUps("APC BX1600M-LM | UPS 1600VA 900W")).toBe("interactiva");
    expect(tipoUps("UPS POWEST EA9940 40KVA")).toBeNull();
  });
});

describe("subcategorias de UPS", () => {
  it("por potencia", () => {
    expect(en("ups/1-kva", "UPS Interactiva Forza HT-1000LCD 1000VA / 600W 120V 12 Tomas USB")).toBe(true);
    expect(en("ups/1-kva", "UPS Interactiva Forza SL-801UL Smart 800VA / 480W 120V 6 Tomas")).toBe(false);
    expect(en("ups/1500va", "UPS Interactiva Forza NT-1801PRO Smart 1800VA / 900W 120V 10 Tomas")).toBe(true);
    expect(en("ups/2-kva", "UPS Interactiva Forza FX-2200LCD Smart 2200VA / 1200W 120V 8 Tomas")).toBe(true);
    expect(en("ups/3-kva", "UPS Online Forza Atlas 3K FDC-103K 3000VA / 3000W 120V 9 Tomas")).toBe(true);
    expect(en("ups/3-kva", "KIT DE BATERIAS UPS 3KVA RACK")).toBe(false);
    expect(en("ups/6-kva", "UPS Online Forza FDC-106KMR-ISO 6000VA / 6000W 110/220V")).toBe(true);
  });

  it("usa el resumen si el nombre no trae la potencia", () => {
    expect(en("ups/1-kva", "UPS On-Line de doble conversion monofasica APC EASY SRV1KA TORRE", "UPS online de 1000VA / 900W")).toBe(true);
  });

  it("por tipo", () => {
    expect(en("ups/online", "UPS Online Forza FDC-1000T 1000VA / 900W 120V 3 Tomas Monofásica")).toBe(true);
    expect(en("ups/online", "UPS Interactiva Forza FX-1500LCD Smart 1500VA / 840W 120V 8 Tomas")).toBe(false);
    expect(en("ups/interactiva", "UPS interactiva monofasica APC EASY BV500")).toBe(true);
    expect(en("ups/interactiva", "UPS APC Smart SRT10KXLT 10kVA On-Line")).toBe(false);
  });
});

describe("gabinetes rack", () => {
  it("incluye gabinetes y accesorios de rack, no UPS ni servidores", () => {
    expect(esRack("GABINETE PARED 60 X 50 X 9U (AXPXAL)")).toBe(true);
    expect(esRack("GABINETE PISO 80 X 100 X 45U (AXPXAL)")).toBe(true);
    expect(esRack("Bandeja Ventilada 1U x 35 cm para Rack 19\" | NetPower IT")).toBe(true);
    expect(esRack("Unidad PDU 2G para rack AP8841")).toBe(true);
    expect(esRack("MULTITOMA TIERRA AISLADA 12 SALIDAS - RACK PDU")).toBe(true);
    expect(esRack("UPS APC Easy SRV3KA Rack 3000VA 120V con Rieles")).toBe(false);
    expect(esRack("KIT DE BATERIAS UPS 1KVA RACK")).toBe(false);
    expect(esRack("TRANSFORMADOR DE AISLAMIENTO DE 10KVA BIF. RACK")).toBe(false);
  });
});

describe("datos de las subcategorias", () => {
  it("rutas unicas y textos dentro de los limites de Google", () => {
    const rutas = SUBCATEGORIAS.map((s) => `${s.parent}/${s.slug}`);
    expect(new Set(rutas).size).toBe(rutas.length);
    for (const s of SUBCATEGORIAS) {
      expect(s.metaTitle.length).toBeGreaterThanOrEqual(25);
      expect(s.metaTitle.length).toBeLessThanOrEqual(60);
      expect(s.metaDescription.length).toBeLessThanOrEqual(155);
      expect(s.faqs.length).toBeGreaterThan(0);
    }
  });

  it("los enlaces internos del texto apuntan a categorias o subcategorias que existen", () => {
    const categorias = ["ups", "baterias-ups", "infraestructura-tic", "servidores", "energia-solar", "licencias", "monitores", "accesorios"];
    for (const s of SUBCATEGORIAS) {
      for (const [, href] of s.html.matchAll(/href="([^"]+)"/g)) {
        const [, , parent, sub] = href.split("/");
        if (sub) expect(buscarSubcategoria(parent, sub), href).toBeDefined();
        else expect(categorias, href).toContain(parent);
      }
    }
  });
});

describe("reguladores de voltaje", () => {
  it("entran los reguladores del catalogo y quedan fuera UPS y reguladores de carga", () => {
    expect(en("ups/reguladores-de-voltaje", "Regulador de Voltaje Forza FVR-1011 1000VA / 500W 115V 4 Tomas")).toBe(true);
    expect(en("ups/reguladores-de-voltaje", "Regulador CDP R2C-AVR1008 1000VA/400W 8 Tomas | NetPower IT")).toBe(true);
    expect(en("ups/reguladores-de-voltaje", "REGULADOR ELECTRONICO DE VOLTAJE REF. PROPC1000")).toBe(true);
    expect(en("ups/reguladores-de-voltaje", "REGULADOR DE VOLTAJE WATTANA - 600VA - 300W - 8 TOMAS DE SALIDA")).toBe(true);
    expect(en("ups/reguladores-de-voltaje", "UPS CDP R-UPR508 - 500VA - 250W - 8 SALIDAS (4 REGULADAS CON RESPALDO + 4 CON SUPRESION DE PICOS)")).toBe(false);
    expect(en("ups/reguladores-de-voltaje", "Regulador de carga solar PWM 30A")).toBe(false);
  });
  it("un regulador no cae en las UPS por potencia", () => {
    expect(en("ups/1-kva", "Regulador de Voltaje Forza FVR-1011 1000VA / 500W 115V 4 Tomas")).toBe(false);
  });
});
