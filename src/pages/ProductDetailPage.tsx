import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useState, useEffect } from "react";
import { ShoppingCart, Minus, Plus, MessageCircle, FileText, Truck, ShieldCheck, Phone, Wrench, Globe, Loader2 } from "lucide-react";
import { products as staticProducts, categories, brands, formatCOP, getDiscountPercentage } from "@/data/store-data";
import { fetchRelatedProducts, leerFicha } from "@/hooks/useProducts";
import { useCart } from "@/contexts/CartContext";
import { useChat } from "@/contexts/ChatContext";
import type { Product } from "@/types/store";
import ProductCard from "@/components/store/ProductCard";
import { sanitizeHtml } from "@/lib/sanitize";
import { aItemGa4, trackVerProducto } from "@/lib/analytics";
import { toRawPrice } from "@/lib/utils";
import TrustBadges from "@/components/TrustBadges";
import { disponibilidad, OFERTA_ENVIO } from "@/lib/schema-oferta";
import { tituloPagina, descripcionPagina } from "@/lib/seo";
import { fichaCompleta } from "@/lib/ficha-completa";
import AccventSyndicatedContent from "@/components/product/AccventSyndicatedContent";

const WHATSAPP_NUMBER = "573020105169";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const { openChat } = useChat();
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<"desc" | "specs" | "warranty" | "shipping">("desc");
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) { setLoading(false); return; }

    const load = async () => {
      setLoading(true);
      setQty(1);

      // 1. Copia del catálogo; si no la trae, la base
      let found = await leerFicha(slug).catch(() => null);

      // 2. Fallback to static data
      if (!found) {
        const staticMatch = staticProducts.find(p => p.slug === slug);
        if (staticMatch) found = staticMatch;
      }

      setProduct(found);
      setRelated([]);
      // Pintar YA. Los relacionados se cargan aparte: antes esta linea estaba
      // despues de traerse el catalogo entero, y la ficha se quedaba en el
      // spinner hasta que esa descarga terminaba.
      setLoading(false);
    };

    load();
  }, [slug]);

  // view_item de GA4: una vez por ficha cargada.
  useEffect(() => {
    if (product) trackVerProducto([aItemGa4(product)]);
  }, [product]);

  // Relacionados, fuera del camino critico del primer pintado.
  useEffect(() => {
    if (!product) return;
    let vigente = true;
    fetchRelatedProducts(product.categoryId, product.id, 4, product.salePrice ?? product.price)
      .then((lista) => {
        if (!vigente) return;
        if (lista.length > 0) { setRelated(lista); return; }
        // La consulta respondio vacio: caemos al catalogo estatico del bundle.
        setRelated(
          staticProducts
            .filter(p => p.active && p.categoryId === product.categoryId && p.id !== product.id)
            .slice(0, 4)
        );
      })
      .catch(() => { /* sin relacionados no se rompe la ficha */ });
    return () => { vigente = false; };
  }, [product]);

  // El HTML prerenderizado trae su propio JSON-LD de Product, con el precio del
  // ultimo build. El <Helmet> de abajo publica el mismo Product con datos
  // frescos y el mismo @id, asi que Google veia dos: marca duplicada en
  // Merchant y, si el precio cambio desde el build, dos precios distintos.
  // Se quita el del prerender y queda solo el de Helmet (que lleva data-rh).
  //
  // Helmet escribe el <head> dentro de un requestAnimationFrame, que no corre
  // en pestanas ocultas. Por eso el del prerender solo se borra cuando el de
  // Helmet ya esta en la pagina: si Helmet no llega a escribir, la ficha se
  // queda con el del prerender en vez de quedarse sin ninguno.
  useEffect(() => {
    if (!product) return;
    const esProduct = (script: HTMLScriptElement) => {
      try {
        return JSON.parse(script.textContent || "")["@type"] === "Product";
      } catch {
        return false; // JSON-LD que no se puede leer: no es asunto de esta ficha.
      }
    };
    const ldJson = (selector: string) =>
      Array.from(document.querySelectorAll<HTMLScriptElement>(`script[type="application/ld+json"]${selector}`));

    let intentos = 0;
    let frame = 0;
    const limpiar = () => {
      if (!ldJson("[data-rh]").some(esProduct)) {
        if (++intentos < 20) frame = requestAnimationFrame(limpiar);
        return;
      }
      ldJson(":not([data-rh])").filter(esProduct).forEach((script) => script.remove());
    };
    frame = requestAnimationFrame(limpiar);
    return () => cancelAnimationFrame(frame);
  }, [product]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!product) {
    const waMessage = encodeURIComponent(`Hola NetPower IT, estoy buscando el producto "${slug}" pero no lo encuentro en la tienda. ¿Está disponible?`);
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-md">
        <Helmet>
          <title>Producto no encontrado | Netpower IT</title>
          <meta name="robots" content="noindex, follow" />
        </Helmet>
        <h1 className="text-2xl font-bold text-foreground mb-2">Producto no encontrado</h1>
        <p className="text-sm text-muted-foreground mb-6">¿Buscas un producto que no aparece? Pregúntanos si está disponible.</p>
        <div className="flex flex-col gap-3">
          <a
            href={`https://wa.me/573020105169?text=${waMessage}`}
            data-wa-origen="ficha_barra_movil"
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 rounded-lg bg-success text-success-foreground font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition"
          >
            Preguntar por WhatsApp
          </a>
          <Link to="/tienda" className="text-primary hover:underline text-sm">Volver a la tienda</Link>
        </div>
      </div>
    );
  }

  // For DB products, categoryId holds the category name text (e.g. "Accesorios")
  // For static products, categoryId is an ID that maps to categories array
  const category = categories.find(c => c.id === product.categoryId || c.name === product.categoryId);
  const brand = brands.find(b => b.id === product.brandId || b.name === product.brandId);
  const categoryName = category?.name || product.categoryId || "";
  const brandName = brand?.name || product.brandId || "";
  const isServer = categoryName.toLowerCase().includes("servidor");
  const discount = getDiscountPercentage(product.price, product.salePrice);

  const tabs = [
    { key: "desc", label: "Descripción" },
    { key: "specs", label: "Especificaciones" },
    { key: "warranty", label: "Garantía" },
    { key: "shipping", label: "Envío" },
  ] as const;

  const waMessage = encodeURIComponent(`Hola Netpower IT, consulto disponibilidad y precio: ${product.name} (${product.sku})`);

  // Precio 0 = bajo cotizacion. Igual que en el prerender, no se declara Offer:
  // price 0 se lee como producto gratis y Merchant lo rechaza.
  const schemaPrice = toRawPrice(product.salePrice ?? product.price);

  // Extraer FAQs del campo specs.__faqs para JSON-LD FAQPage.
  const faqList: { question: string; answer: string }[] = (() => {
    const raw = (product.specs as any)?.__faqs;
    if (!raw) return [];
    try {
      const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
      return Array.isArray(parsed)
        ? parsed.filter((f: any) => f?.question && f?.answer)
        : [];
    } catch {
      return [];
    }
  })();

  // Specs visibles (sin claves internas).
  const visibleSpecs = Object.entries(product.specs || {}).filter(
    ([k]) => !k.startsWith("__")
  );

  return (
    <>
      <Helmet>
        <title>{tituloPagina(product.metaTitle || `${product.name} | Netpower IT`)}</title>
        <meta name="description" content={descripcionPagina(product.metaDesc || product.shortDesc)} />
        <link rel="canonical" href={`https://netpowerit.co/producto/${product.slug}`} />
        {!fichaCompleta(product) && <meta name="robots" content="noindex, follow" />}
        <meta property="og:type" content="product" />
        <meta property="og:title" content={product.name} />
        <meta property="og:description" content={descripcionPagina(product.metaDesc || product.shortDesc)} />
        <meta property="og:url" content={`https://netpowerit.co/producto/${product.slug}`} />
        {product.images?.[0] && <meta property="og:image" content={product.images[0]} />}
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Product",
          "@id": `https://netpowerit.co/producto/${product.slug}#product`,
          "name": product.name,
          "description": product.description || product.shortDesc,
          "sku": product.sku,
          "brand": { "@type": "Brand", "name": brandName || "Netpower IT" },
          "image": product.images?.[0] || "https://netpowerit.co/favicon.ico",
          ...(schemaPrice > 0
            ? {
                "offers": {
                  "@type": "Offer",
                  "url": `https://netpowerit.co/producto/${product.slug}`,
                  "priceCurrency": "COP",
                  "price": schemaPrice,
                  "availability": disponibilidad(product.stock),
                  "seller": { "@type": "Organization", "@id": "https://netpowerit.co/#organization", "name": "Netpower IT" },
                  ...OFERTA_ENVIO,
                }
              }
            : {}),
        })}</script>
        {faqList.length > 0 && (
          <script type="application/ld+json">{JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": faqList.map((f) => ({
              "@type": "Question",
              "name": f.question,
              "acceptedAnswer": { "@type": "Answer", "text": f.answer },
            })),
          })}</script>
        )}
      </Helmet>

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-muted-foreground mb-6 flex-wrap">
          <Link to="/" className="hover:text-primary transition">Inicio</Link>
          <span>/</span>
          <Link to="/tienda" className="hover:text-primary transition">Tienda</Link>
          <span>/</span>
          {categoryName && <>
            <span className="hover:text-primary transition">{categoryName}</span>
            <span>/</span>
          </>}
          <span className="text-foreground font-medium truncate">{product.name}</span>
        </nav>

        {/* Server banner */}
        {isServer && (
          <div className="mb-6 p-4 rounded-lg bg-accent border border-primary/20 text-sm text-accent-foreground">
            Los servidores tienen precio diferenciado según configuración y volumen. Escríbenos y te asesoramos.
          </div>
        )}

        {/* Product */}
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-10">
          {/* Image */}
          <div className="bg-white rounded-2xl border border-border shadow-card p-6 flex items-center justify-center aspect-square relative overflow-hidden max-h-[420px]">
            {product.images && product.images.length > 0 && product.images[0] ? (
              <img
                src={product.images[0]}
                alt={product.name}
                decoding="async"
                fetchPriority="high"
                className="max-w-full max-h-full w-auto h-auto object-contain mx-auto my-auto"
              />
            ) : (
              <span className="text-8xl">{category?.icon || "📦"}</span>
            )}
            {!isServer && discount && (
              <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-destructive text-destructive-foreground text-sm font-bold">
                -{discount}%
              </span>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col">
            <div className="flex flex-wrap gap-2 mb-3">
              {/* Marca y categoria enlazan a su pagina: son los dos enlaces
                  internos mas naturales desde una ficha. */}
              {brandName && (brand?.slug
                ? <Link to={`/marcas/${brand.slug}`} className="px-2.5 py-1 rounded-full bg-accent text-accent-foreground text-xs font-semibold hover:underline">{brandName}</Link>
                : <span className="px-2.5 py-1 rounded-full bg-accent text-accent-foreground text-xs font-semibold">{brandName}</span>)}
              {categoryName && (category?.slug
                ? <Link to={`/categoria/${category.slug}`} className="px-2.5 py-1 rounded-full bg-muted text-muted-foreground text-xs hover:underline">{categoryName}</Link>
                : <span className="px-2.5 py-1 rounded-full bg-muted text-muted-foreground text-xs">{categoryName}</span>)}
              {product.sku && <span className="px-2.5 py-1 rounded-full bg-muted text-muted-foreground text-xs font-mono">SKU: {product.sku}</span>}
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold text-foreground mb-2">{product.name}</h1>
            <p className="text-muted-foreground mb-6">{product.shortDesc}</p>

            {isServer ? (
              <>
                <div className="p-4 rounded-lg bg-secondary/10 border border-secondary/30 text-secondary font-semibold mb-6 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  Precio a consultar — Cotiza con nuestros expertos
                </div>

                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waMessage}`}
                  data-wa-origen="ficha_principal"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-12 rounded-lg bg-success text-success-foreground font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition mb-3"
                >
                  <Phone className="w-5 h-5" /> Cotizar por WhatsApp
                </a>

                <button
                   onClick={() => openChat("quote", "ficha_principal")}
                   className="w-full h-12 rounded-lg border-2 border-primary text-primary font-semibold flex items-center justify-center gap-2 hover:bg-primary hover:text-primary-foreground transition mb-6"
                 >
                   <FileText className="w-5 h-5" /> Solicitar cotización formal
                 </button>

                <div className="space-y-2 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-primary" /> Precios especiales para volumen</p>
                  <p className="flex items-center gap-2"><Wrench className="w-4 h-4 text-primary" /> Asesoría técnica incluida</p>
                  <p className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-primary" /> Garantía oficial del fabricante</p>
                  <p className="flex items-center gap-2"><Wrench className="w-4 h-4 text-primary" /> Instalación y configuración disponible</p>
                  <p className="flex items-center gap-2"><Globe className="w-4 h-4 text-primary" /> Servicio en toda Colombia e internacional</p>
                </div>
              </>
            ) : (product.stock === null || product.stock === undefined || product.stock === 0 || !product.price || product.price === 0) ? (
              <>
                <div className="p-4 rounded-lg bg-secondary/10 border border-secondary/30 text-secondary font-semibold mb-6 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  Consulte disponibilidad y precio
                </div>

                <a
                  href={`https://wa.me/573020105169?text=${encodeURIComponent(`Hola, quisiera cotizar: ${product.name} (SKU: ${product.sku || "N/A"})`)}`}
                  data-wa-origen="ficha_sin_precio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-12 rounded-lg bg-success text-success-foreground font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition mb-3"
                >
                  <Phone className="w-5 h-5" /> Cotizar por WhatsApp
                </a>

                <button
                  onClick={() => openChat("quote", "ficha_sin_precio")}
                  className="w-full h-12 rounded-lg border-2 border-primary text-primary font-semibold flex items-center justify-center gap-2 hover:bg-primary hover:text-primary-foreground transition mb-6"
                >
                  <FileText className="w-5 h-5" /> Solicitar cotización formal
                </button>

                <div className="space-y-2 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-primary" /> Garantía oficial del fabricante</p>
                  <p className="flex items-center gap-2"><Truck className="w-4 h-4 text-primary" /> Envío a todo Colombia</p>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="text-3xl font-extrabold text-foreground">{formatCOP(product.salePrice || product.price)}</span>
                  {product.salePrice && (
                    <span className="text-lg text-muted-foreground line-through">{formatCOP(product.price)}</span>
                  )}
                </div>
                <p className={`text-sm font-medium mb-6 ${(product.stock ?? 0) > 5 ? "text-success" : "text-secondary"}`}>
                  {(product.stock ?? 0) > 5 ? "✓ En stock" : `⚠ Solo ${product.stock} disponibles`}
                </p>

                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center border border-border rounded-lg overflow-hidden">
                    <button aria-label="Disminuir cantidad" onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-10 flex items-center justify-center hover:bg-muted transition">
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-12 h-10 flex items-center justify-center text-sm font-semibold border-x border-border">{qty}</span>
                    <button
                      aria-label="Aumentar cantidad"
                      onClick={() => setQty(Math.min(product.stock ?? qty + 1, qty + 1))}
                      className="w-10 h-10 flex items-center justify-center hover:bg-muted transition"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    onClick={() => addItem(product, qty)}
                    className="flex-1 h-12 rounded-lg bg-primary text-primary-foreground font-semibold shadow-button hover:opacity-90 transition-all flex items-center justify-center gap-2"
                  >
                    <ShoppingCart className="w-5 h-5" /> Agregar al carrito
                  </button>
                </div>

                <div className="flex flex-wrap gap-3 mb-4">
                  <button onClick={() => openChat("quote", "ficha_secundario")} className="flex-1 h-10 rounded-lg border-2 border-primary text-primary font-semibold text-sm flex items-center justify-center gap-2 hover:bg-primary hover:text-primary-foreground transition">
                    <FileText className="w-4 h-4" /> Solicitar cotización
                  </button>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waMessage}`}
                    data-wa-origen="ficha_secundario"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 px-4 rounded-lg border border-border text-sm font-medium flex items-center gap-2 hover:bg-accent transition"
                  >
                    <MessageCircle className="w-4 h-4" /> WhatsApp
                  </a>
                </div>

                <TrustBadges className="mb-4" compact />




                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: Truck, text: "Envío a todo Colombia" },
                    { icon: ShieldCheck, text: "Garantía oficial" },
                  ].map((t, i) => (
                    <div key={i} className="flex items-center gap-2 p-3 rounded-lg bg-accent text-xs font-medium text-accent-foreground">
                      <t.icon className="w-4 h-4 text-primary" /> {t.text}
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Métodos de pago */}
            <div className="border border-border rounded-xl p-4 mt-4 space-y-3 bg-muted/30">
              <h4 className="font-semibold text-sm flex items-center gap-2">💳 Métodos de pago</h4>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { icon: "🏦", label: "Bancolombia" },
                  { icon: "📱", label: "Nequi" },
                  { icon: "📱", label: "Daviplata" },
                  { icon: "🔑", label: "Bre-b" },
                  { icon: "💳", label: "Wompi" },
                ].map((m) => (
                  <div key={m.label} className="flex items-center gap-2 text-sm text-muted-foreground bg-background rounded-lg p-2">
                    <span>{m.icon}</span>
                    <span>{m.label}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-around pt-2 border-t border-border text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Truck className="w-3.5 h-3.5 text-primary" /> Envío a toda Colombia</span>
                <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-primary" /> Garantía incluida</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-12">
          <div className="flex gap-1 border-b border-border overflow-x-auto">
            {tabs.map(t => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`px-5 py-3 text-sm font-medium whitespace-nowrap transition border-b-2 -mb-px ${activeTab === t.key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="py-8">
            {activeTab === "desc" && (
              <div
                className="prose prose-sm max-w-none text-muted-foreground
                  [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-foreground [&_h2]:mt-6 [&_h2]:mb-3
                  [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-foreground [&_h3]:mt-5 [&_h3]:mb-2
                  [&_h4]:text-base [&_h4]:font-semibold [&_h4]:text-foreground [&_h4]:mt-4 [&_h4]:mb-1.5
                  [&_p]:text-base [&_p]:leading-relaxed [&_p]:mb-3
                  [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3
                  [&_li]:text-base [&_li]:mb-1
                  [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:my-4 [&_blockquote]:bg-accent/30 [&_blockquote]:py-3 [&_blockquote]:pr-4 [&_blockquote]:rounded-r-lg
                  [&_strong]:text-foreground"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(product.description) }}
              />
            )}
            {activeTab === "specs" && (
              <div className="max-w-2xl">
                {visibleSpecs.map(([k, v]) => (
                  <div key={k} className="flex border-b border-border py-3 text-sm">
                    <span className="w-1/3 font-medium text-foreground">{k}</span>
                    <span className="w-2/3 text-muted-foreground">{v}</span>
                  </div>
                ))}
              </div>
            )}
            {activeTab === "warranty" && (
              <div className="text-muted-foreground max-w-3xl space-y-2 text-sm">
                <p>Todos nuestros productos cuentan con garantía oficial del fabricante.</p>
                <p>La garantía cubre defectos de fabricación y es gestionada directamente con el centro de servicio autorizado de la marca.</p>
                <p>Para hacer efectiva la garantía, es necesario presentar la factura de compra.</p>
              </div>
            )}
            {activeTab === "shipping" && (
              <div className="text-muted-foreground max-w-3xl space-y-2 text-sm">
                <p>Realizamos envíos a todo Colombia a través de transportadoras certificadas.</p>
                <p>Tiempos de entrega: Ciudades principales 1-3 días hábiles. Otras ciudades 3-7 días hábiles.</p>
                <p>Los costos de envío se calculan al momento del checkout según la dirección de destino.</p>
              </div>
            )}
          </div>
        </div>

        {/* Preguntas frecuentes. Hasta ahora estas FAQ solo existian dentro del
            JSON-LD, invisibles para quien entra a la pagina. Google pide que el
            contenido marcado con FAQPage este visible, y quien llega desde un
            anuncio necesita resolver la objecion aqui, no escribiendo primero. */}
        {faqList.length > 0 && (
          <section className="mt-8" aria-labelledby="faq-titulo">
            <h2 id="faq-titulo" className="text-xl font-extrabold text-foreground mb-4">
              Preguntas frecuentes
            </h2>
            <div className="divide-y divide-border rounded-lg border border-border bg-card">
              {faqList.map((f, i) => (
                <details key={i} className="group p-4" open={i === 0}>
                  <summary className="cursor-pointer list-none font-semibold text-foreground flex items-start justify-between gap-3">
                    <span>{f.question}</span>
                    <Plus className="w-4 h-4 mt-1 shrink-0 text-primary transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.answer}</p>
                </details>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={() => openChat("quote", "ficha_faq")}
                className="h-11 px-5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm flex items-center gap-2 hover:opacity-90 transition"
              >
                <FileText className="w-4 h-4" /> ¿Otra duda? Cotiza y pregunta
              </button>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waMessage}`}
                data-wa-origen="ficha_faq"
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 px-5 rounded-lg border border-border text-sm font-medium flex items-center gap-2 hover:bg-accent transition"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
            </div>
          </section>
        )}

        {/* Contenido sindicado del fabricante. Va aqui a proposito: despues de
            la ficha propia, las FAQ y las especificaciones, y antes de los
            relacionados. Es material de apoyo dentro de un iframe del
            fabricante, no contenido de esta pagina. */}
        <AccventSyndicatedContent mpn={product.mpn} marca={brandName} />

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-extrabold text-foreground mb-6">Productos Relacionados</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
