// Subcategorias de UPS (por potencia y por tipo) y de gabinetes rack.
//
// Por que existen (auditoria SEO del 15 dic 2026, punto 2): las busquedas de
// compra "ups 3kva" (390/mes), "ups 1kva" (260), "ups interactiva" (260),
// "ups online" (210), "ups 1500va" (210), "ups 2kva" / "ups 2000va" (210),
// "ups 6kva" (140), "rack de comunicaciones" (1.300) y "gabinete rack" (260)
// tienen dificultad 6 a 10 en Colombia y ninguna tenia pagina propia: solo
// competian fichas sueltas en la posicion 32 a 62. Fuente: Ubersuggest,
// Colombia, espanol, 15 dic 2026.
//
// No hay tabla de subcategorias en la base: cada subcategoria es un filtro
// sobre el nombre (y el resumen) del producto, asi que no hace falta tocar
// Supabase y una ficha nueva aparece sola en su subcategoria si su nombre
// trae la potencia ("3000VA", "3 kVA", "Atlas 3K") o el tipo ("Online",
// "Interactiva").
//
// Este archivo es JavaScript plano a proposito: lo importan la app de React
// (src/pages/ShopPage.tsx) y el prerender en Node (scripts/prerender.mjs), que
// no compila TypeScript. Asi la regla y los textos tienen una sola fuente.

/** Minusculas y sin tildes, para comparar nombres escritos de mil formas. */
const norm = (s) =>
  String(s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

/**
 * Potencia en VA leida de un texto, o null.
 * Acepta "3000VA", "1500 VA", "3 kVA", "1.5 kVA", "20kW" y "Atlas 3K".
 */
export function potenciaVA(texto) {
  const t = norm(texto);
  let m = t.match(/(\d{3,6})\s*va\b/);
  if (m) return Number(m[1]);
  m = t.match(/(\d+(?:[.,]\d+)?)\s*kva\b/);
  if (m) return Math.round(parseFloat(m[1].replace(",", ".")) * 1000);
  m = t.match(/(\d+(?:[.,]\d+)?)\s*kw\b/);
  if (m) return Math.round(parseFloat(m[1].replace(",", ".")) * 1000);
  m = t.match(/\b(\d{1,2})k\b/);
  if (m) return Number(m[1]) * 1000;
  return null;
}

// Accesorios que llevan "UPS" en el nombre pero no son una UPS.
const NO_ES_UPS = /bater|\bkit\b|cable|chasis|snmp|banco|tarjeta|modulo|transformador|mini ups|regulador/;

/** True si el nombre es el de una UPS (no una bateria, kit o accesorio). */
export function esUps(nombre) {
  const t = norm(nombre);
  return /\bups\b/.test(t) && !NO_ES_UPS.test(t);
}

/**
 * "online", "interactiva" o null.
 * Primero lo que dice el texto; si no lo dice, la familia del modelo:
 *  - Online de doble conversion: APC SRT y SRV (Easy UPS On-Line), CDP UPO,
 *    Forza FDC, Atlas y Zeus.
 *  - Interactivas: APC BV, BVX y BX; CDP R-UPR y R-SMART; Forza NT, SL, HT y FX.
 */
export function tipoUps(nombre, resumen = "") {
  const t = norm(`${nombre} ${resumen}`);
  const n = norm(nombre);
  if (/on[\s-]?line|doble conversion/.test(t)) return "online";
  if (/\bsrt\s?\d|\bsrv|\bupo\d|\bfdc-|\batlas\b|\bzeus/.test(n)) return "online";
  if (/interactiv/.test(t)) return "interactiva";
  if (/\b(bv|bvx|bx)\d|r-upr|r-smart|\b(nt|sl|ht|fx)-\d/.test(n)) return "interactiva";
  return null;
}

// Gabinetes y racks, y lo que se monta en ellos.
const ES_RACK = /gabinete|\brack (abierto|de piso|de pared|de comunicaciones)/;
const ACCESORIO_RACK = /\brack\b.*\b(bandeja|organizador|pdu|multitoma|patch panel)|\b(bandeja|organizador|pdu|multitoma|patch panel)\b.*\brack|organizador vertical para gabinete/;
const NO_ES_RACK = /\bups\b|bater|transformador|chasis|snmp|\bkit\b|servidor|switch|proliant/;

/** True si el producto es un gabinete o rack de comunicaciones, o un accesorio de rack. */
export function esRack(nombre) {
  const t = norm(nombre);
  return (ES_RACK.test(t) || ACCESORIO_RACK.test(t)) && !NO_ES_RACK.test(t);
}

// Reguladores de voltaje (AVR). Fuera: UPS (llevan regulador integrado),
// baterias y reguladores de carga solar o de moto.
const NO_ES_REGULADOR = /\bups\b|bater|de carga|solar|mppt|pwm|moto/;

/** True si el producto es un regulador o estabilizador de voltaje. */
export function esRegulador(nombre) {
  const t = norm(nombre);
  return /regulador|estabilizador/.test(t) && !NO_ES_REGULADOR.test(t);
}

/**
 * True si el producto entra en la subcategoria.
 * `producto` puede venir de la app ({ name, shortDesc }) o de Supabase
 * ({ name, short_description }).
 */
export function coincideSubcategoria(sub, producto) {
  const nombre = producto?.name ?? "";
  const resumen = producto?.shortDesc ?? producto?.short_description ?? "";
  const r = sub.regla;
  if (r.tipo === "rack") return esRack(nombre);
  if (r.tipo === "regulador") return esRegulador(nombre);
  if (r.tipo !== "ups" || !esUps(nombre)) return false;
  if (r.modo) return tipoUps(nombre, resumen) === r.modo;
  const va = potenciaVA(nombre) ?? potenciaVA(resumen);
  return va !== null && va >= r.vaMin && va <= r.vaMax;
}

/** Ruta publica de una subcategoria. */
export const rutaSubcategoria = (sub) => `/categoria/${sub.parent}/${sub.slug}`;

/** Subcategorias de una categoria, en el orden en que se muestran. */
export const subcategoriasDe = (parentSlug) => SUBCATEGORIAS.filter((s) => s.parent === parentSlug);

/** La subcategoria de esa ruta, o undefined. */
export const buscarSubcategoria = (parentSlug, slug) =>
  SUBCATEGORIAS.find((s) => s.parent === parentSlug && s.slug === slug);

export const SUBCATEGORIAS = [
  // ─── UPS por potencia ──────────────────────────────────────────────────────
  {
    parent: "ups",
    slug: "1-kva",
    grupo: "Por potencia",
    name: "UPS 1 kVA",
    keyword: "ups 1kva (260) · ups 1000va",
    h1: "UPS de 1 kVA (1000 VA)",
    intro: "UPS de 1.000 a 1.200 VA para un computador de escritorio, un punto de venta o un rack pequeño de red.",
    metaTitle: "UPS 1 kVA (1000 VA) Online e Interactiva | Netpower IT",
    metaDescription: "UPS de 1 kVA (1000 a 1200 VA) Forza, APC y CDP, interactivas y online, para computador, punto de venta y red. Envío a toda Colombia.",
    regla: { tipo: "ups", vaMin: 1000, vaMax: 1200 },
    html: "<h2>Para qué sirve una UPS de 1 kVA</h2><p>Una UPS de 1 kVA (1.000 VA) es la capacidad más usada en oficinas: alcanza para un computador de escritorio con su monitor, un punto de venta con impresora de tirilla o el router, el switch y el NVR de cámaras de una sede pequeña. Entrega entre 400 y 900 W según el modelo, así que el dato que hay que mirar es el de vatios, no solo el de VA.</p><h3>Interactiva u online en 1 kVA</h3><p>Para un computador o un punto de venta basta una <a href=\"/categoria/ups/interactiva\">UPS interactiva</a>: regula el voltaje y pasa a batería en pocos milisegundos cuando se va la luz. Si vas a proteger un servidor pequeño, un equipo médico o un rack que no puede parpadear, elige una <a href=\"/categoria/ups/online\">UPS online de doble conversión</a>, que entrega onda senoidal pura y no tiene tiempo de transferencia.</p><h3>Cuánto dura la batería</h3><p>Con un computador de oficina que consume unos 200 W, una UPS de 1 kVA suele dar entre 10 y 20 minutos, suficiente para guardar el trabajo y apagar con seguridad. Si necesitas más tiempo, sube a una <a href=\"/categoria/ups/1500va\">UPS de 1500 VA</a> o elige un modelo online que acepte <a href=\"/categoria/baterias-ups\">bancos de baterías externos</a>.</p>",
    faqs: [
      { question: "¿Qué puedo conectar a una UPS de 1 kVA?", answer: "Un computador de escritorio con su monitor, o un router, un switch y un grabador de cámaras. Suma los vatios de lo que vas a conectar y deja al menos un 30 % de margen sobre los vatios de la UPS." },
      { question: "¿1 kVA es lo mismo que 1000 W?", answer: "No. 1 kVA son 1.000 VA de potencia aparente; la potencia real en vatios depende del factor de potencia y en una UPS de 1 kVA va de unos 400 W en las interactivas más sencillas a 900 W en las online." },
      { question: "¿Cuánto dura una UPS de 1 kVA sin luz?", answer: "Con un computador de oficina, entre 10 y 20 minutos. Con menos carga dura más; con la UPS al límite, unos pocos minutos." }
    ]
  },
  {
    parent: "ups",
    slug: "1500va",
    grupo: "Por potencia",
    name: "UPS 1500 VA",
    keyword: "ups 1500va (210)",
    h1: "UPS de 1500 VA",
    intro: "UPS de 1.500 a 1.800 VA para dos computadores, una estación de trabajo potente o un rack de red con switch y NVR.",
    metaTitle: "UPS 1500 VA Interactiva y Online en Colombia | Netpower IT",
    metaDescription: "UPS de 1500 a 1800 VA Forza, APC y CDP para estación de trabajo, dos computadores o rack de red. Interactivas y online. Envío a Colombia.",
    regla: { tipo: "ups", vaMin: 1400, vaMax: 1800 },
    html: "<h2>Cuándo elegir una UPS de 1500 VA</h2><p>La UPS de 1500 VA es el paso siguiente cuando 1 kVA se queda corto: protege una estación de trabajo de diseño o ingeniería, dos computadores de oficina o un rack de comunicaciones con router, switch y grabador de cámaras. Según el modelo entrega de 840 a 1.500 W.</p><h3>Qué revisar antes de comprar</h3><ul><li><strong>Vatios reales:</strong> suma el consumo de los equipos y deja un 30 % de margen.</li><li><strong>Tomas con respaldo:</strong> no todas las tomas de una UPS tienen batería; algunas solo protegen contra picos.</li><li><strong>Forma de onda:</strong> los computadores con fuente PFC activa funcionan mejor con onda senoidal; las <a href=\"/categoria/ups/online\">UPS online</a> siempre la entregan.</li><li><strong>Formato:</strong> torre para escritorio o rack de 19 pulgadas si va en un <a href=\"/categoria/infraestructura-tic/gabinetes-rack\">gabinete</a>.</li></ul><p>Si tu carga es menor, mira las <a href=\"/categoria/ups/1-kva\">UPS de 1 kVA</a>; si vas a sumar un servidor, las <a href=\"/categoria/ups/2-kva\">UPS de 2 kVA</a>.</p>",
    faqs: [
      { question: "¿Cuántos computadores aguanta una UPS de 1500 VA?", answer: "Dos computadores de oficina con sus monitores, o una estación de trabajo potente. Lo que manda es la suma de vatios: debe quedar por debajo de los vatios de la UPS con margen." },
      { question: "¿Una UPS de 1500 VA sirve para un servidor?", answer: "Para un servidor pequeño sí, pero conviene que sea online de doble conversión. Para un servidor en rack con su switch, una de 2 a 3 kVA online da más margen y autonomía." }
    ]
  },
  {
    parent: "ups",
    slug: "2-kva",
    grupo: "Por potencia",
    name: "UPS 2 kVA",
    keyword: "ups 2kva (210) · ups 2000va (210)",
    h1: "UPS de 2 kVA (2000 VA)",
    intro: "UPS de 2.000 a 2.200 VA para servidores pequeños, racks de red y puestos de trabajo con varios equipos.",
    metaTitle: "UPS 2 kVA (2000 VA) Online e Interactiva | Netpower IT",
    metaDescription: "UPS de 2 kVA (2000 a 2200 VA) online e interactivas Forza y APC para servidor pequeño, rack de red y oficina. Envío a toda Colombia.",
    regla: { tipo: "ups", vaMin: 2000, vaMax: 2200 },
    html: "<h2>UPS de 2 kVA para servidor y red</h2><p>Una UPS de 2 kVA (2.000 VA) protege un servidor pequeño con su switch y su firewall, un rack de red de una sede o varios puestos de trabajo. Es la capacidad en la que más conviene una <a href=\"/categoria/ups/online\">UPS online de doble conversión</a>: el servidor recibe siempre energía regenerada, con onda senoidal pura y sin tiempo de transferencia.</p><h3>Torre o rack</h3><p>Las versiones en torre van en el piso o junto al escritorio. Las versiones para rack ocupan 2U en un <a href=\"/categoria/infraestructura-tic/gabinetes-rack\">gabinete de 19 pulgadas</a> y se instalan con rieles junto al servidor.</p><h3>Autonomía</h3><p>Con media carga, una UPS de 2 kVA da en promedio de 10 a 15 minutos. Varios modelos online aceptan <a href=\"/categoria/baterias-ups\">bancos de baterías externos</a> para llegar a 30 minutos o más. Si tu carga pasa de 1.600 W, mira las <a href=\"/categoria/ups/3-kva\">UPS de 3 kVA</a>.</p>",
    faqs: [
      { question: "¿Qué diferencia hay entre una UPS de 2000 VA y una de 2 kVA?", answer: "Ninguna: 2 kVA son 2.000 VA. Lo que cambia entre modelos es cuántos vatios entrega, que va de unos 1.200 W en las interactivas a 1.800 W en las online." },
      { question: "¿Qué UPS de 2 kVA necesito para un servidor?", answer: "Una online de doble conversión, en torre o en rack según dónde esté el servidor. Envíanos el consumo del servidor y del switch y te decimos el modelo y la autonomía." }
    ]
  },
  {
    parent: "ups",
    slug: "3-kva",
    grupo: "Por potencia",
    name: "UPS 3 kVA",
    keyword: "ups 3kva (390) · ups de 3kva · ups 3000va",
    h1: "UPS de 3 kVA (3000 VA)",
    intro: "UPS de 3.000 VA, casi todas online de doble conversión, en torre o rack, para servidores, racks de comunicaciones y salas de cómputo pequeñas.",
    metaTitle: "UPS 3 kVA (3000 VA) Online para Servidor | Netpower IT",
    metaDescription: "UPS de 3 kVA (3000 VA) online Forza, APC, SAT y Powest, en torre o rack, para servidores y racks de red. Envío a toda Colombia.",
    regla: { tipo: "ups", vaMin: 2900, vaMax: 3000 },
    html: "<h2>UPS de 3 kVA para servidores y racks</h2><p>La UPS de 3 kVA (3.000 VA) es la más pedida para salas de servidores pequeñas: sostiene uno o dos servidores con su almacenamiento, el switch y el firewall, o un rack de comunicaciones completo. En las online de doble conversión entrega hasta 2.700 o 3.000 W.</p><h3>Por qué online en 3 kVA</h3><p>A partir de esta capacidad casi siempre se protege equipo crítico, y una <a href=\"/categoria/ups/online\">UPS online</a> entrega energía regenerada todo el tiempo, filtra el ruido de la red y no tiene tiempo de transferencia. Muchas traen tarjeta de red opcional para apagar los servidores de forma ordenada cuando se agota la batería.</p><h3>Instalación eléctrica</h3><p>Algunas UPS de 3 kVA usan una toma NEMA L5-30 de 30 A en lugar del enchufe común. Revisa la ficha técnica y confirma con tu electricista que el circuito soporta la carga.</p><h3>Más autonomía</h3><p>Con media carga, una UPS de 3 kVA da de 8 a 15 minutos. Con un <a href=\"/categoria/baterias-ups\">banco de baterías externo</a> se puede llegar a 30 o 60 minutos. Si necesitas más potencia, mira las <a href=\"/categoria/ups/6-kva\">UPS de 6 kVA</a>.</p>",
    faqs: [
      { question: "¿Cuánto dura una UPS de 3 kVA?", answer: "Con media carga, entre 8 y 15 minutos con sus baterías internas. Con un banco de baterías externo puede llegar a 30 o 60 minutos, según cuántos módulos se instalen." },
      { question: "¿Qué puedo conectar a una UPS de 3 kVA?", answer: "Uno o dos servidores con su almacenamiento, switch y firewall, o un rack de comunicaciones completo. Suma los vatios de los equipos y deja un 20 a 30 % de margen." },
      { question: "¿La UPS de 3 kVA necesita una toma especial?", answer: "Algunos modelos usan una toma NEMA L5-30 de 30 A. Revisa la ficha técnica del modelo antes de instalarla." }
    ]
  },
  {
    parent: "ups",
    slug: "6-kva",
    grupo: "Por potencia",
    name: "UPS 6 kVA",
    keyword: "ups 6kva (140)",
    h1: "UPS de 6 kVA (6000 VA)",
    intro: "UPS online de 6.000 VA, monofásicas o bifásicas, para salas de servidores, laboratorios y equipos críticos.",
    metaTitle: "UPS 6 kVA Online Bifásica y Monofásica | Netpower IT",
    metaDescription: "UPS online de 6 kVA (6000 VA) Forza y APC, bifásicas y monofásicas, para salas de servidores y equipos críticos. Envío a Colombia.",
    regla: { tipo: "ups", vaMin: 5900, vaMax: 6000 },
    html: "<h2>UPS de 6 kVA para salas de servidores</h2><p>Una UPS de 6 kVA (6.000 VA) protege una sala de servidores pequeña, un laboratorio, equipos médicos o la red completa de una sede. En esta capacidad todas son online de doble conversión y muchas trabajan a 208/220 V bifásico, así que la instalación la debe hacer un electricista.</p><h3>Qué revisar antes de comprar</h3><ul><li><strong>Voltaje:</strong> monofásica a 120 V o bifásica a 208/220 V, según la acometida.</li><li><strong>Formato:</strong> torre o rack, y si incluye las baterías o van en un <a href=\"/categoria/baterias-ups\">banco externo</a>.</li><li><strong>Transformador de aislamiento:</strong> algunos modelos lo traen o lo ofrecen como opción para equipos sensibles.</li><li><strong>Monitoreo:</strong> tarjeta de red o SNMP para apagar los servidores de forma ordenada.</li></ul><p>Si tu carga cabe en menos, mira las <a href=\"/categoria/ups/3-kva\">UPS de 3 kVA</a>. Para más de 6 kVA cotizamos UPS de 10 kVA en adelante: escríbenos con la carga y el voltaje.</p>",
    faqs: [
      { question: "¿Una UPS de 6 kVA es monofásica o bifásica?", answer: "Las hay de los dos tipos. Muchas trabajan a 208/220 V bifásico y otras a 120 V monofásico. Elige según la acometida del lugar donde se va a instalar." },
      { question: "¿Cuántos vatios entrega una UPS de 6 kVA?", answer: "Las online de doble conversión de 6 kVA entregan entre 5.400 y 6.000 W, según el factor de potencia del modelo." }
    ]
  },

  // ─── UPS por tipo ──────────────────────────────────────────────────────────
  {
    parent: "ups",
    slug: "online",
    grupo: "Por tipo",
    name: "UPS online",
    keyword: "ups online (210) · ups on line · ups online doble conversion",
    h1: "UPS online de doble conversión",
    intro: "UPS online desde 1 kVA con onda senoidal pura y 0 ms de transferencia para servidores, equipos médicos e industria.",
    metaTitle: "UPS Online de Doble Conversión en Colombia | Netpower IT",
    metaDescription: "UPS online de doble conversión Forza, APC y CDP desde 1 kVA, en torre o rack, para servidores y equipos críticos. Envío a Colombia.",
    regla: { tipo: "ups", modo: "online" },
    html: "<h2>Qué es una UPS online</h2><p>Una UPS online de doble conversión convierte toda la energía de la red a corriente continua y la vuelve a convertir a alterna. Así, lo que llega a tus equipos es siempre energía regenerada, con voltaje y frecuencia estables y onda senoidal pura, sin importar los picos, bajones o ruido de la red. Cuando se va la luz, no hay ningún tiempo de transferencia: las baterías ya están en el circuito.</p><h3>Cuándo necesitas una UPS online</h3><ul><li>Servidores, almacenamiento y equipos de red que no pueden reiniciarse.</li><li>Equipos médicos y de laboratorio.</li><li>Sitios con red eléctrica inestable o con planta eléctrica, cuya frecuencia varía.</li><li>Cargas grandes: de 6 kVA en adelante prácticamente todas las UPS son online.</li></ul><h3>Por capacidad</h3><p>Tenemos UPS online desde <a href=\"/categoria/ups/1-kva\">1 kVA</a>, <a href=\"/categoria/ups/2-kva\">2 kVA</a> y <a href=\"/categoria/ups/3-kva\">3 kVA</a> para servidores, hasta <a href=\"/categoria/ups/6-kva\">6 kVA</a> y modelos trifásicos de decenas de kVA para data centers e industria. Si solo vas a proteger un computador, una <a href=\"/categoria/ups/interactiva\">UPS interactiva</a> cuesta menos y es suficiente.</p>",
    faqs: [
      { question: "¿Qué diferencia hay entre una UPS online y una interactiva?", answer: "La interactiva deja pasar la energía de la red, corrige el voltaje y pasa a batería en unos milisegundos cuando hay una falla. La online regenera toda la energía todo el tiempo, entrega onda senoidal pura y no tiene tiempo de transferencia." },
      { question: "¿Una UPS online gasta más energía?", answer: "Un poco más, porque convierte la energía dos veces: su eficiencia suele estar entre 88 y 95 %. Muchas tienen un modo ECO que la acerca al 98 % cuando la red está estable." },
      { question: "¿Qué UPS online necesito para un servidor?", answer: "Para un servidor con su switch, una de 1 a 3 kVA suele ser suficiente. Envíanos el consumo de los equipos y la autonomía que buscas y te recomendamos el modelo." }
    ]
  },
  {
    parent: "ups",
    slug: "interactiva",
    grupo: "Por tipo",
    name: "UPS interactiva",
    keyword: "ups interactiva (260) · ups interactiva 1000va · ups line interactive",
    h1: "UPS interactivas",
    intro: "UPS interactivas de 500 a 2.200 VA con regulador de voltaje integrado para computadores, puntos de venta y equipos de red.",
    metaTitle: "UPS Interactiva con Regulador para PC | Netpower IT",
    metaDescription: "UPS interactivas Forza, APC y CDP de 500 a 2200 VA con regulador de voltaje para computador, punto de venta y router. Envío a toda Colombia.",
    regla: { tipo: "ups", modo: "interactiva" },
    html: "<h2>Qué es una UPS interactiva</h2><p>Una UPS interactiva (line interactive) deja pasar la energía de la red y la corrige con un regulador automático de voltaje (AVR): sube los bajones y recorta las subidas sin gastar batería. Cuando se va la luz, pasa a batería en pocos milisegundos, un tiempo que los computadores y equipos de oficina toleran sin apagarse.</p><h3>Para qué equipos sirve</h3><ul><li>Computadores de escritorio y portátiles en base.</li><li>Puntos de venta, impresoras de tirilla y datáfonos.</li><li>Router, módem, switch pequeño y cámaras.</li><li>Televisores y consolas.</li></ul><h3>Qué capacidad elegir</h3><p>Para un computador de oficina basta una de 650 a 1.000 VA. Si son dos equipos o una estación de trabajo, mira las <a href=\"/categoria/ups/1500va\">UPS de 1500 VA</a>. Para servidores, equipos médicos o redes eléctricas muy inestables conviene una <a href=\"/categoria/ups/online\">UPS online de doble conversión</a>.</p>",
    faqs: [
      { question: "¿Una UPS interactiva reemplaza al regulador de voltaje?", answer: "Sí. Trae un regulador automático de voltaje integrado, así que no necesitas un regulador aparte, y además tiene batería para los cortes de luz." },
      { question: "¿La UPS interactiva sirve para un servidor?", answer: "Para un servidor pequeño de oficina puede servir, pero lo recomendable es una UPS online de doble conversión, que entrega onda senoidal pura y no tiene tiempo de transferencia." }
    ]
  },

  // ─── Protección ─────────────────────────────────────────────────────────────
  // "regulador de voltaje": 14.800 busquedas al mes en Colombia (Ubersuggest,
  // 15 dic 2026). Los reguladores viven en "UPS y Accesorios" en la base.
  {
    parent: "ups",
    slug: "reguladores-de-voltaje",
    grupo: "Protección",
    name: "Reguladores de voltaje",
    keyword: "regulador de voltaje (14.800) · regulador de voltaje para nevera (1.900) · regulador de voltaje para pc (390) · regulador de voltaje para tv (320) · regulador de voltaje precio (210) · regulador de voltaje forza (210) · Ubersuggest Colombia, 15 dic 2026",
    h1: "Reguladores de voltaje",
    intro: "Reguladores de voltaje de 600 a 3.600 VA para computador, oficina, televisor y electrodomésticos: corrigen subidas y bajones de la red.",
    metaTitle: "Reguladores de Voltaje para PC, TV y Nevera | Netpower IT",
    metaDescription: "Reguladores de voltaje Forza, CDP, Powest y Wattana de 600 a 3.600 VA para computador, oficina, televisor y electrodomésticos. Envío a toda Colombia.",
    regla: { tipo: "regulador" },
    html: "<h2>Qué hace un regulador de voltaje</h2><p>La energía que llega al enchufe no siempre está en 120 voltios: sube, baja y trae picos cuando cae un rayo o vuelve la luz después de un corte. Un <strong>regulador de voltaje</strong> corrige esas subidas y bajones de forma automática y entrega a tus equipos un voltaje estable, así duran más y no se reinician ni se queman las fuentes de poder.</p><h3>Regulador de voltaje o UPS</h3><p>El regulador estabiliza el voltaje, pero no tiene batería: si se va la luz, el equipo se apaga. Una <a href=\"/categoria/ups\">UPS</a> hace lo mismo y además mantiene el equipo encendido durante el corte. Si lo que te preocupa son los bajones y picos de la red, basta un regulador; si no puedes perder lo que estás haciendo cuando se va la luz, necesitas una UPS.</p><h3>Qué capacidad necesito</h3><ul><li><strong>Computador de oficina con monitor:</strong> un regulador de 1.000 VA, como el <a href=\"/producto/forza-fvr-1011usb-volt-reg\">Forza FVR-1011</a> o el <a href=\"/producto/regulador-voltaje-escritorio-c\">CDP R2C-AVR1008</a>.</li><li><strong>Televisor, consola o equipo de sonido:</strong> de 1.000 a 1.200 VA.</li><li><strong>Varios equipos de un puesto de trabajo o electrodomésticos:</strong> de 2.000 a 3.600 VA, como el <a href=\"/producto/forza-avr-fvr-2201-2200va\">Forza FVR-2201</a> o el <a href=\"/producto/regulador-voltaje-wattana-2000\">Wattana de 2.000 VA</a>.</li></ul><p>Suma los vatios de lo que vas a conectar y elige un regulador con margen. Los equipos con motor o compresor, como neveras y aires acondicionados, consumen varias veces su potencia normal en el arranque; para ellos conviene sobredimensionar y consultarnos con la potencia que dice la placa del equipo.</p><h3>Tomas reguladas y tomas con supresión</h3><p>Muchos reguladores traen 8 tomas: unas reguladas, para el computador y el monitor, y otras solo con supresión de picos, para impresoras y cargadores. La impresora láser no debe ir en una toma regulada: su consumo al calentar es muy alto.</p><p>Manejamos reguladores <a href=\"/marcas/forza\">Forza</a>, <a href=\"/marcas/cdp\">CDP</a>, <a href=\"/marcas/powest\">Powest</a> y <a href=\"/marcas/wattana\">Wattana</a>. Si necesitas respaldo durante los cortes, mira las <a href=\"/categoria/ups\">UPS</a> y sus <a href=\"/categoria/baterias-ups\">baterías</a>.</p>",
    faqs: [
      { question: "¿Cuál es la diferencia entre un regulador de voltaje y una UPS?", answer: "El regulador corrige subidas y bajones de voltaje, pero no tiene batería: si se va la luz, el equipo se apaga. La UPS regula y además mantiene el equipo encendido durante el corte." },
      { question: "¿Qué regulador de voltaje necesito para un computador?", answer: "Para un computador de escritorio con su monitor, un regulador de 1.000 VA es suficiente. Si vas a conectar también un televisor, parlantes u otro equipo, sube a 2.000 VA." },
      { question: "¿Sirve un regulador de voltaje para una nevera?", answer: "Sí, siempre que tenga la capacidad suficiente para el arranque del compresor, que consume varias veces la potencia normal de la nevera. Escríbenos con la potencia de la placa de tu nevera y te decimos qué regulador le sirve." },
      { question: "¿Puedo conectar una impresora láser al regulador?", answer: "No en una toma regulada. Las impresoras láser consumen mucho al calentar y pueden sobrecargar el regulador. Conéctala en una toma con solo supresión de picos o directo a la pared." }
    ]
  },

  // ─── Gabinetes rack ────────────────────────────────────────────────────────
  {
    parent: "infraestructura-tic",
    slug: "gabinetes-rack",
    grupo: "Racks",
    name: "Gabinetes rack",
    keyword: "rack de comunicaciones (1.300) · gabinete rack (260) · gabinete de pared (140)",
    h1: "Gabinetes rack y racks de comunicaciones",
    intro: "Gabinetes de piso y de pared de 19 pulgadas, de 5U a 45U, con bandejas, organizadores y multitomas para rack.",
    metaTitle: "Gabinetes Rack y Racks de Comunicaciones | Netpower IT",
    metaDescription: "Gabinetes rack de piso y de pared de 19 pulgadas, de 5U a 45U, con bandejas, organizadores y multitomas. Cotiza el tuyo en Colombia.",
    regla: { tipo: "rack" },
    html: "<h2>Cómo elegir un rack de comunicaciones</h2><p>Un gabinete rack ordena y protege los equipos de red y servidores de una empresa: switch, patch panel, router, firewall, grabador de cámaras, servidores y UPS. Todos los equipos de 19 pulgadas se montan en él con la misma medida de ancho; lo que cambia es la altura, que se mide en unidades de rack (1U = 4,45 cm).</p><h3>De pared o de piso</h3><p>Un <strong>gabinete de pared</strong>, de 5U a 12U, va colgado y sirve para sedes pequeñas: un switch, un patch panel, el router y el grabador de cámaras. Un <strong>gabinete de piso</strong>, de 14U a 45U, es para cuartos de comunicaciones y servidores, con espacio para crecer.</p><h3>Qué medidas revisar</h3><ul><li><strong>Altura en U:</strong> suma las U de tus equipos y deja al menos un 30 % libre para ventilación y crecimiento.</li><li><strong>Profundidad:</strong> 35 a 50 cm alcanza para switches y patch panels; los servidores en rack necesitan 80 a 100 cm.</li><li><strong>Ancho:</strong> 60 cm es el estándar; 80 cm deja espacio para organizadores verticales de cable.</li></ul><h3>Accesorios</h3><p>Completa el gabinete con bandejas para equipos que no son de rack, organizadores de cable, multitomas o PDU, y una <a href=\"/categoria/ups/2-kva\">UPS de 2 kVA</a> o <a href=\"/categoria/ups/3-kva\">3 kVA</a> en formato rack. Para equipar la red, mira <a href=\"/categoria/infraestructura-tic\">Infraestructura TIC</a> y <a href=\"/categoria/servidores\">servidores</a>.</p>",
    faqs: [
      { question: "¿Qué tamaño de rack necesito?", answer: "Suma las unidades (U) de tus equipos y deja un 30 % libre. Una sede pequeña con switch, patch panel y router cabe en un gabinete de pared de 6U a 12U; un cuarto con servidores necesita uno de piso de 28U a 45U y 80 a 100 cm de fondo." },
      { question: "¿Qué es una U en un rack?", answer: "Es la unidad de altura de los equipos de rack: 1U equivale a 1,75 pulgadas, unos 4,45 cm. Un switch suele ocupar 1U y un servidor 1U o 2U." },
      { question: "¿Qué diferencia hay entre un rack abierto y un gabinete?", answer: "El rack abierto es solo la estructura de postes, útil en cuartos de comunicaciones cerrados. El gabinete tiene puertas, laterales y llave, así que protege los equipos del polvo y de manos ajenas." }
    ]
  }
];
