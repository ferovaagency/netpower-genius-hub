/**
 * Marca real para `g:brand`. `products.brand` guarda unas veces el id estatico
 * ("3"), otras el nombre ("Forza") y otras nada.
 *
 * Los ids son los de `brands` en src/data/store-data.ts (la funcion no puede
 * importarlo porque trae los logos); el test marcas-feed vigila que coincidan.
 */
export const MARCA_POR_ID: Record<string, string> = {
  "1": "APC", "2": "CDP", "3": "Powest", "4": "HP", "5": "Samsung",
  "6": "Logitech", "7": "Epson", "8": "Dahua", "9": "Hikvision", "10": "ADATA",
  "11": "AOC", "12": "Brother", "13": "Targus", "14": "Wattana", "15": "Genius",
  "16": "Caixun", "17": "Xkim", "18": "Microsoft", "19": "SAT", "20": "3nStar",
  "21": "Dell", "22": "HPE", "23": "Kingston", "24": "Lenovo", "25": "Teltonika",
  "26": "Vertiv", "27": "Forza", "28": "TP-Link", "29": "Kaspersky", "30": "Mercusys",
  "31": "Canon", "32": "SanDisk", "33": "Huawei", "34": "Linksys", "35": "ViewSonic",
  "36": "ASUS", "37": "BenQ", "38": "Foocus", "39": "Western Digital", "40": "Attech",
};

/** Valores que no son una marca. "Genius" si lo es. */
const NO_ES_MARCA = /^(gen[eé]ric[oa]|sin marca|no aplica|n\/?a|otr[oa]s?|net ?power( it)?|-+)$/i;

const NOMBRES = Object.values(MARCA_POR_ID);

/** Devuelve el nombre de la marca, o "" si no se conoce (se omite el campo). */
export function marcaReal(bruto: unknown, nombreProducto: unknown): string {
  const v = typeof bruto === "string" ? bruto.trim() : "";
  if (!v || NO_ES_MARCA.test(v)) return "";

  if (/^\d+$/.test(v)) {
    // El id "1" quedo como valor por defecto en la importacion (cableado,
    // inversores...): solo es APC si el propio producto lo dice.
    if (v === "1" && !/\bAPC\b/i.test(String(nombreProducto ?? ""))) return "";
    return MARCA_POR_ID[v] ?? "";
  }

  const clave = v.toLowerCase();
  return NOMBRES.find((n) => n.toLowerCase() === clave || n.toLowerCase().replace(/ /g, "-") === clave) ?? v;
}
