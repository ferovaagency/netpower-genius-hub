// src/lib/analytics.ts
//
// Unica puerta de salida de eventos de analitica de netpowerit.co.
// Regla: ningun componente llama a gtag/dataLayer directamente.
//
// Garantias:
//  - Nunca lanza. Un fallo de analitica no puede romper un checkout.
//  - Seguro sin window y sin gtag (SSR, tests, bloqueadores).
//  - Nunca envia datos personales: allowlist de claves + filtro de valores.

const TRANSPORT: "gtag" | "gtm" = "gtag";

export type LeadSource = "neti_chat" | "contact_form";
export type Currency = "COP" | "USD";

/** Item de ecommerce de GA4. Solo datos de catalogo, nunca del comprador. */
export type Ga4Item = {
  item_id: string;
  item_name: string;
  price?: number;
  quantity?: number;
};

type EventMap = {
  page_view: { page_path: string; page_location: string };
  /** Nombre recomendado de GA4 para un lead. Se llamaba `cotizacion_enviada`;
   *  se renombro el 22 sep 2026, cuando aun no habia llegado ni un solo evento
   *  y por tanto no habia historico que partir en dos. */
  generate_lead: {
    lead_source: LeadSource;
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    /** true si hay gclid/wbraid/gbraid. NUNCA se envia el id en si. */
    tiene_gclid?: boolean;
    /** GA4 los acepta en `generate_lead` para valorar el lead. Hoy no se
     *  envian: no hay un valor por cotizacion definido. */
    value?: number;
    currency?: Currency;
    /** Pagina donde se completo el lead (para Neti, donde se abrio el chat). */
    page_path?: string;
    /** Primera pagina de la visita: la que trajo a la persona desde Google. */
    pagina_entrada?: string;
  };
  /** Clics de contacto. Todos llevan de donde salio el clic (`origen`), en que
   *  pagina estaba la persona (`page_path`) y por que pagina entro al sitio
   *  (`pagina_entrada`). Con eso se responde "que paginas generan contactos". */
  whatsapp_click: ContactoParams;
  /** Clic en un enlace tel:. */
  phone_click: ContactoParams;
  /** Clic en un enlace mailto:. */
  email_click: ContactoParams;
  /** Intencion de cotizar: abrir a Neti en modo cotizacion o ir a /cotizacion
   *  o /contacto. El lead completo sigue siendo `generate_lead`. */
  cotizar_click: ContactoParams;
  /** Nombre estandar de GA4: la propiedad ya lo trae marcado como evento clave
   *  y alimenta los informes de Monetizacion con transaction_id + value +
   *  currency. Los informes por producto necesitan ademas un arreglo `items[]`
   *  que hoy no se envia, e `item_count` no es parametro estandar. */
  view_item: { currency: Currency; value?: number; items: Ga4Item[] };
  add_to_cart: { currency: Currency; value?: number; items: Ga4Item[] };
  begin_checkout: { currency: Currency; value?: number; items: Ga4Item[] };
  purchase: {
    transaction_id: string;
    /** Opcional a proposito: en el retorno de Wompi desde otro dispositivo no
     *  hay forma de saber el monto sin exponerlo en la respuesta publica de la
     *  funcion de verificacion. Mejor una compra sin valor que ninguna. */
    value?: number;
    currency: Currency;
    payment_method: string;
    item_count?: number;
    items?: Ga4Item[];
  };
};

type ContactoParams = { origen: string; page_path: string; pagina_entrada?: string };

export type AnalyticsEventName = keyof EventMap;
type Params<K extends AnalyticsEventName> = EventMap[K];

const PARAM_ALLOWLIST: Record<AnalyticsEventName, readonly string[]> = {
  page_view: ["page_path", "page_location"],
  generate_lead: ["lead_source", "utm_source", "utm_medium", "utm_campaign", "tiene_gclid", "value", "currency", "page_path", "pagina_entrada"],
  whatsapp_click: ["origen", "page_path", "pagina_entrada"],
  phone_click: ["origen", "page_path", "pagina_entrada"],
  email_click: ["origen", "page_path", "pagina_entrada"],
  cotizar_click: ["origen", "page_path", "pagina_entrada"],
  view_item: ["currency", "value", "items"],
  add_to_cart: ["currency", "value", "items"],
  begin_checkout: ["currency", "value", "items"],
  purchase: ["transaction_id", "value", "currency", "payment_method", "item_count", "items"],
};

// Un valor que huela a dato personal se descarta, aunque su clave este permitida.
const PII_PATTERNS: RegExp[] = [
  /[\w.+-]+@[\w-]+\.[\w.-]+/,
  /(?:\+?57)?[\s-]?3\d{2}[\s-]?\d{3}[\s-]?\d{4}/,
  /\b\d{7,}\b/,
];

const MAX_STRING = 100;
const MAX_ITEMS = 50;

/** items[] de GA4: solo item_id, item_name, price y quantity. item_id es el
 *  SKU (puede tener muchos digitos), asi que no pasa por el filtro de PII. */
function sanitizeItems(raw: unknown): Ga4Item[] {
  if (!Array.isArray(raw)) return [];
  const out: Ga4Item[] = [];
  for (const it of raw.slice(0, MAX_ITEMS)) {
    if (!it || typeof it !== "object") continue;
    const r = it as Record<string, unknown>;
    const id = typeof r.item_id === "string" ? r.item_id.trim().slice(0, MAX_STRING) : "";
    const name = typeof r.item_name === "string" ? r.item_name.trim() : "";
    if (!id || !name) continue;
    const item: Ga4Item = {
      item_id: id,
      // Correo o celular dentro del nombre: se reemplaza por el id.
      item_name: PII_PATTERNS.slice(0, 2).some((re) => re.test(name)) ? id : name.slice(0, MAX_STRING),
    };
    if (typeof r.price === "number" && Number.isFinite(r.price) && r.price > 0) item.price = r.price;
    if (typeof r.quantity === "number" && Number.isFinite(r.quantity) && r.quantity > 0) {
      item.quantity = Math.floor(r.quantity);
    }
    out.push(item);
  }
  return out;
}

/** Convierte un producto del catalogo en item de GA4. */
export function aItemGa4(
  p: { id: string; sku?: string | null; name: string; price: number; salePrice?: number | null },
  quantity = 1,
): Ga4Item {
  const precio = p.salePrice || p.price;
  return {
    item_id: (p.sku && p.sku.trim()) || p.id,
    item_name: p.name,
    ...(precio > 0 ? { price: precio } : {}),
    quantity,
  };
}

function valorItems(items: Ga4Item[]): number | undefined {
  const v = items.reduce((s, i) => s + (i.price ?? 0) * (i.quantity ?? 1), 0);
  return v > 0 ? v : undefined;
}

const isDev = (): boolean => {
  try {
    return Boolean((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV);
  } catch {
    return false;
  }
};

/** Conserva utm_* y click ids; descarta el resto de la query, que es donde
 *  acaban correos y telefonos por accidente. */
export function stripQuery(url: string): string {
  try {
    const hasOrigin = /^https?:\/\//i.test(url);
    const u = new URL(url, hasOrigin ? undefined : "https://netpowerit.co");
    const kept = new URLSearchParams();
    u.searchParams.forEach((v, k) => {
      if (/^(utm_|gclid$|wbraid$|gbraid$|fbclid$)/i.test(k)) kept.set(k, v);
    });
    const q = kept.toString();
    const path = u.pathname + (q ? `?${q}` : "");
    return hasOrigin ? u.origin + path : path;
  } catch {
    return url.split("?")[0];
  }
}

function sanitize(
  name: AnalyticsEventName,
  raw: Record<string, unknown>
): Record<string, string | number | boolean | Ga4Item[]> {
  const allowed = PARAM_ALLOWLIST[name];
  const out: Record<string, string | number | boolean | Ga4Item[]> = {};

  for (const key of Object.keys(raw)) {
    if (!allowed.includes(key)) continue;
    const value = raw[key];
    if (key === "items") {
      const items = sanitizeItems(value);
      if (items.length) out.items = items;
      continue;
    }
    if (value === undefined || value === null || value === "") continue;

    if (typeof value === "number") {
      if (Number.isFinite(value)) out[key] = value;
      continue;
    }
    if (typeof value === "boolean") {
      out[key] = value;
      continue;
    }
    if (typeof value === "string") {
      const cleaned = key.startsWith("page_") || key === "pagina_entrada" ? stripQuery(value) : value;
      if (PII_PATTERNS.some((re) => re.test(cleaned))) continue;
      out[key] = cleaned.slice(0, MAX_STRING);
    }
  }
  return out;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function send(name: AnalyticsEventName, raw: Record<string, unknown>): void {
  try {
    if (typeof window === "undefined") return;
    const params = sanitize(name, raw);
    if (isDev()) console.debug("[analytics]", name, params);

    if (TRANSPORT === "gtm") {
      if (!Array.isArray(window.dataLayer)) window.dataLayer = [];
      window.dataLayer.push({ event: name, ...params });
      return;
    }
    if (typeof window.gtag !== "function") return;
    // gtag rellena page_location solo, con la URL cruda. Lo sobreescribimos
    // saneado para que ningun parametro con datos personales entre a GA4.
    window.gtag("event", name, {
      ...params,
      page_location: stripQuery(window.location.href),
    });
  } catch (err) {
    if (isDev()) console.warn("[analytics] fallo al enviar", name, err);
  }
}

const sentInSession = new Set<string>();

/** Una vez por navegador (sobrevive recargas y boton atras). */
function oncePersisted(key: string, fn: () => void): void {
  const storageKey = `npit_analytics_once:${key}`;
  try {
    if (typeof window === "undefined") return;
    if (window.localStorage.getItem(storageKey)) return;
    window.localStorage.setItem(storageKey, String(Date.now()));
  } catch {
    if (sentInSession.has(storageKey)) return;
    sentInSession.add(storageKey);
  }
  fn();
}

export function trackPageView(p: Params<"page_view">): void {
  send("page_view", p);
}

// ─── Ecommerce de GA4 ────────────────────────────────────────────────────────
// Embudo estandar: view_item -> add_to_cart -> begin_checkout -> purchase.
// Producto sin precio ("a cotizar"): el evento sale igual, sin value.

export function trackVerProducto(items: Ga4Item[]): void {
  if (!items.length) return;
  send("view_item", { currency: "COP", value: valorItems(items), items });
}

export function trackAgregarAlCarrito(items: Ga4Item[]): void {
  if (!items.length) return;
  send("add_to_cart", { currency: "COP", value: valorItems(items), items });
}

export function trackInicioCheckout(items: Ga4Item[]): void {
  if (!items.length) return;
  send("begin_checkout", { currency: "COP", value: valorItems(items), items });
}

// ─── Google Ads ──────────────────────────────────────────────────────────────
//
// La conversion de Ads viaja aparte del evento de GA4: Ads necesita su propio
// `send_to` con el identificador completo de la accion de conversion, que se
// ve asi: AW-18420851379/AbCdEfGhIj. Ese sufijo lo genera Google Ads al crear
// la accion, asi que vive en variables de entorno y no en el codigo.
//
// Si la variable esta vacia no se emite nada. Es deliberado: mejor sin
// conversion que con una etiqueta inventada, que registraria datos falsos.
//
// Alternativa sin etiquetas: marcar `generate_lead` como evento clave en GA4
// e importarlo a Ads. En ese caso estas variables se quedan vacias y esta
// funcion no hace nada.
//
// CUIDADO con el doble conteo: si algun dia se importa `purchase` de GA4 a Ads
// y ademas queda puesta VITE_ADS_CONV_COMPRA, la misma venta se cuenta dos
// veces. Hoy esa variable no esta definida, asi que no hay conflicto.

const env = (import.meta as unknown as { env?: Record<string, string> }).env ?? {};

const ADS_CONVERSIONES = {
  cotizacion: env.VITE_ADS_CONV_COTIZACION ?? "",
  whatsapp: env.VITE_ADS_CONV_WHATSAPP ?? "",
  llamada: env.VITE_ADS_CONV_LLAMADA ?? "",
  compra: env.VITE_ADS_CONV_COMPRA ?? "",
} as const;

function enviarConversionAds(
  cual: keyof typeof ADS_CONVERSIONES,
  extra?: Record<string, unknown>,
): void {
  try {
    const sendTo = ADS_CONVERSIONES[cual];
    if (!sendTo) return;
    if (typeof window === "undefined" || typeof window.gtag !== "function") return;
    window.gtag("event", "conversion", { send_to: sendTo, ...(extra ?? {}) });
  } catch (err) {
    if (isDev()) console.warn("[analytics] fallo la conversion de Ads", cual, err);
  }
}

/** Ruta (sin query) de la primera pagina de la visita, leida de la atribucion
 *  guardada en el primer aterrizaje. Vacia si no hay registro. */
function paginaEntrada(): string | undefined {
  try {
    if (typeof window === "undefined") return undefined;
    for (const nombre of ["localStorage", "sessionStorage"] as const) {
      const crudo = window[nombre]?.getItem("npit_attr_v1");
      if (!crudo) continue;
      const lp = (JSON.parse(crudo) as { data?: { landing_page?: string } })?.data?.landing_page;
      if (typeof lp === "string" && lp) return stripQuery(lp).split("?")[0];
    }
  } catch { /* sin atribucion */ }
  return undefined;
}

function paginaActual(): string {
  try {
    return typeof window === "undefined" ? "" : window.location.pathname;
  } catch {
    return "";
  }
}

export function trackCotizacionEnviada(p: Params<"generate_lead">): void {
  send("generate_lead", {
    ...p,
    page_path: p.page_path || paginaActual(),
    pagina_entrada: p.pagina_entrada || paginaEntrada(),
  });
  // La cotizacion es la conversion principal: en UPS de ticket alto nadie paga
  // con tarjeta, pide cotizacion. La compra llega despues y por otro canal.
  // Nota: `generate_lead` es un evento *recomendado*, no uno que GA4 marque
  // como clave por si solo. Hay que marcarlo a mano cuando llegue el primero.
  enviarConversionAds("cotizacion");
}

type ClicContacto = { origen: string; page_path?: string };

function conContexto(p: ClicContacto): ContactoParams {
  return {
    origen: p.origen || "no_marcado",
    page_path: p.page_path || paginaActual(),
    pagina_entrada: paginaEntrada(),
  };
}

export function trackWhatsAppClick(p: ClicContacto): void {
  send("whatsapp_click", conContexto(p));
  enviarConversionAds("whatsapp");
}

export function trackLlamadaClick(p: ClicContacto): void {
  send("phone_click", conContexto(p));
  enviarConversionAds("llamada");
}

export function trackCorreoClick(p: ClicContacto): void {
  send("email_click", conContexto(p));
}

export function trackCotizarClick(p: ClicContacto): void {
  send("cotizar_click", conContexto(p));
}

/** Idempotente por transaction_id: recargar la confirmacion no duplica la compra. */
export function trackCompraCompletada(p: Params<"purchase">): void {
  if (!p.transaction_id) return;
  oncePersisted(`purchase:${p.transaction_id}`, () => {
    send("purchase", p);
    enviarConversionAds("compra", {
      value: p.value,
      currency: p.currency,
      transaction_id: p.transaction_id,
    });
  });
}

// ─── Compra pendiente de confirmar (pasarela externa) ────────────────────────
//
// Wompi se lleva al comprador fuera del sitio. Al volver a /resultado-pago ya
// no existe el carrito ni el total: quedan la referencia y el id de la
// transaccion. Aqui se guarda lo minimo para poder emitir `purchase`
// con su valor cuando la verificacion diga APPROVED.
//
// No se guarda ningun dato personal: solo referencia, monto, moneda, metodo y
// numero de lineas.

const COMPRA_PENDIENTE_KEY = "npit_compra_pendiente_v1";

export type CompraPendiente = {
  reference: string;
  value: number;
  currency: Currency;
  payment_method: string;
  item_count: number;
  /** Opcional: las compras pendientes guardadas antes de este cambio no lo traen. */
  items?: Ga4Item[];
  guardada_en: number;
};

/** Vale 24 horas: pasado ese plazo el dato es basura y se descarta. */
const COMPRA_PENDIENTE_TTL_MS = 24 * 60 * 60 * 1000;

export function guardarCompraPendiente(c: Omit<CompraPendiente, "guardada_en">): void {
  try {
    if (typeof window === "undefined") return;
    const payload: CompraPendiente = { ...c, guardada_en: Date.now() };
    window.localStorage.setItem(COMPRA_PENDIENTE_KEY, JSON.stringify(payload));
  } catch {
    /* almacenamiento bloqueado: se emitira la compra sin valor */
  }
}

export function leerCompraPendiente(reference: string): CompraPendiente | null {
  try {
    if (typeof window === "undefined") return null;
    const crudo = window.localStorage.getItem(COMPRA_PENDIENTE_KEY);
    if (!crudo) return null;
    const c = JSON.parse(crudo) as CompraPendiente;
    if (c.reference !== reference) return null;
    if (Date.now() - c.guardada_en > COMPRA_PENDIENTE_TTL_MS) return null;
    return c;
  } catch {
    return null;
  }
}

export function limpiarCompraPendiente(): void {
  try {
    if (typeof window !== "undefined") window.localStorage.removeItem(COMPRA_PENDIENTE_KEY);
  } catch {
    /* nada que limpiar */
  }
}

