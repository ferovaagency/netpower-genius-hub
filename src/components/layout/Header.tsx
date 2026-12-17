import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShoppingCart, Search, Menu, X, Phone, ChevronDown, ExternalLink } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useChat } from "@/contexts/ChatContext";

import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";

// q lleva a /buscar; path, a una pagina propia (subcategoria con URL indexable).
type SubCat = { label: string; q?: string; path?: string };
type ParentCat = { slug: string; label: string; categoria: string; subs: SubCat[] };
type SearchProduct = {
  id: string;
  slug: string;
  name: string;
  price: number | null;
  sale_price: number | null;
  images: string[] | null;
  sku: string | null;
  brand: string | null;
};

const categoryMenu: ParentCat[] = [
  { slug: "ups", label: "UPS", categoria: "ups-accesorios", subs: [
    { label: "Interactiva", q: "ups interactiva" },
    { label: "Online", q: "ups online" },
    { label: "PDU", q: "pdu" },
    { label: "Reguladores de voltaje", path: "/categoria/ups/reguladores-de-voltaje" },
  ]},
  { slug: "servidores", label: "Servidores", categoria: "servidores", subs: [
    { label: "Torre", q: "servidor torre" },
    { label: "Rack", q: "servidor rack" },
  ]},
  { slug: "computo", label: "Cómputo", categoria: "monitores", subs: [
    { label: "PC de escritorio", q: "pc escritorio" },
    { label: "Portátiles", q: "portátil" },
    { label: "Workstation", q: "workstation" },
    { label: "Monitores", q: "monitor" },
  ]},
  { slug: "accesorios", label: "Accesorios", categoria: "accesorios", subs: [
    { label: "Cámaras", q: "cámara" },
    { label: "Teclados", q: "teclado" },
    { label: "Mouse", q: "mouse" },
    { label: "Discos Duros", q: "disco duro" },
    { label: "Diademas", q: "diadema" },
  ]},
  { slug: "licenciamiento", label: "Licenciamiento", categoria: "licencias", subs: [
    { label: "Microsoft", q: "microsoft" },
    { label: "Antivirus", q: "antivirus" },
  ]},
];

// Los dos primeros van ANTES del desplegable de categorias (slice(0,2)) y el
// resto despues (slice(2)). Si se reordena, revisar esos dos cortes.
type NavLink = { label: string; path: string; external?: boolean; destacado?: boolean };

const navLinks: NavLink[] = [
{ label: "Inicio", path: "/" },
{ label: "Tienda", path: "/tienda" },
{ label: "Forza", path: "/marcas/forza", destacado: true },
{ label: "Quiénes Somos", path: "/nosotros" },
{ label: "Contacto", path: "/contacto" }];


export default function Header() {
  const { totalItems } = useCart();
  const { openChat } = useChat();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchProduct[]>([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [mobileCatOpen, setMobileCatOpen] = useState(false);
  const [mobileParent, setMobileParent] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const catRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const goSearch = (term?: string) => {
    const t = (term ?? query).trim();
    if (!t) return;
    setShowResults(false);
    setSearchOpen(false);
    setQuery("");
    navigate(`/buscar?q=${encodeURIComponent(t)}`);
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(e.target as Node)) setCatOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMobileCatOpen(false);
    setMobileParent(null);
    setSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setResults([]);
      setShowResults(false);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      const term = `%${query}%`;
      const { data } = await supabase
        .from("products")
        .select("id, slug, name, price, sale_price, images, sku, brand, short_description")
        .eq("active", true)
        .or(`name.ilike.${term},sku.ilike.${term},brand.ilike.${term},short_description.ilike.${term}`)
        .limit(6);
      setResults(data || []);
      setShowResults(true);
      setSearching(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <header className="sticky top-0 z-50">
      {/* Top bar */}
      <div className="bg-surface-dark">
        <div className="container mx-auto flex min-h-9 items-center justify-between px-4 py-1.5 text-[11px] font-medium text-surface-dark-foreground/85 md:px-6 md:text-xs">
          <span className="truncate pr-3">Envío gratis en Bogotá · Cobertura nacional · Garantía oficial</span>
          <a
            href="tel:+573020105163"
            className="hidden min-h-8 items-center gap-1.5 rounded-sm font-bold text-white transition-colors duration-150 hover:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary sm:flex"
          >
            <Phone className="w-4 h-4" /> +57 302 010 5163
          </a>
        </div>
      </div>

      {/* Main header */}
      <div className="border-b border-border bg-card shadow-sm">
        <div className="container mx-auto flex h-16 items-center justify-between gap-3 px-4 md:h-20 md:px-6">
          <Link to="/" className="shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40">
            <img alt="Netpower IT" className="h-10 w-auto md:h-12" src="/lovable-uploads/netpower-by-natan.jpeg" />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-4 xl:flex">
            {navLinks.slice(0, 2).map((l) =>
            <Link
              key={l.label}
              to={l.path}
              className={`rounded-sm py-2 text-sm font-semibold transition-colors duration-150 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${location.pathname === l.path ? "text-primary" : "text-foreground"}`}>
              
                {l.label}
              </Link>
            )}

            {/* Categories megadropdown */}
            <div ref={catRef} className="relative" onMouseEnter={() => setCatOpen(true)} onMouseLeave={() => setCatOpen(false)}>
              <button
                onClick={() => setCatOpen(!catOpen)}
                aria-expanded={catOpen}
                aria-haspopup="true"
                className="flex items-center gap-1.5 rounded-sm py-2 text-sm font-semibold text-foreground transition-colors duration-150 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40">
                Categorías <ChevronDown className={`w-3.5 h-3.5 transition-transform ${catOpen ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence initial={false}>
                {catOpen &&
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-0 top-full z-50 grid w-[680px] grid-cols-5 gap-3 rounded-xl border border-border bg-card p-4 shadow-elevated">
                    {categoryMenu.map((parent) => (
                      <div key={parent.slug} className="flex flex-col">
                        <Link
                          to={`/categoria/${parent.categoria}`}
                          onClick={() => setCatOpen(false)}
                          className="text-sm font-bold text-foreground hover:text-primary transition pb-2 border-b border-border/40 mb-2"
                        >
                          {parent.label}
                        </Link>
                        <ul className="space-y-1">
                          {parent.subs.map((sub) => (
                            <li key={sub.label}>
                              <Link
                                to={sub.path ?? `/buscar?q=${encodeURIComponent(sub.q ?? sub.label)}`}
                                onClick={() => setCatOpen(false)}
                                className="block text-xs text-muted-foreground hover:text-primary transition py-1"
                              >
                                {sub.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </motion.div>
                }
              </AnimatePresence>
            </div>

            {navLinks.slice(2).map((l) =>
              l.external ? (
                <a
                  key={l.label}
                  href={l.path}
                  target="_blank"
                  rel="noopener noreferrer"
                    className="flex items-center gap-1 rounded-sm py-2 text-sm font-semibold text-foreground transition-colors duration-150 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  {l.label}
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
              ) : (
                <Link
                  key={l.label}
                  to={l.path}
                  className={
                    l.destacado
                      ? `rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1.5 text-sm font-bold transition-colors duration-150 hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${location.pathname === l.path ? "bg-primary text-primary-foreground" : "text-primary"}`
                      : `rounded-sm py-2 text-sm font-semibold transition-colors duration-150 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${location.pathname === l.path ? "text-primary" : "text-foreground"}`
                  }>
                  {l.label}
                </Link>
              )
            )}
          </nav>

          {/* Desktop Search */}
          <div className="relative mx-2 hidden min-w-[14rem] max-w-md flex-1 md:flex xl:mx-4">
            <div ref={searchRef} className="relative w-full">
              <form onSubmit={(e) => { e.preventDefault(); goSearch(); }} className="relative">
                <button type="submit" aria-label="Buscar" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition">
                  <Search className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  placeholder="Buscar productos, marca, SKU..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") goSearch(); }}
                  className="h-11 w-full rounded-lg border border-input bg-background pl-10 pr-10 text-sm outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-primary/40" />
                {searching && <div className="absolute right-3 top-1/2 -translate-y-1/2"><div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>}
              </form>
              {showResults && (
                <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-border bg-card shadow-elevated">
                  {results.length > 0 ? (
                    <>
                      {results.map((product) => (
                        <Link
                          key={product.id}
                          to={`/producto/${product.slug}`}
                          onClick={() => { setShowResults(false); setQuery(""); }}
                          className="flex items-center gap-3 p-3 hover:bg-muted transition-colors border-b border-border/40 last:border-b-0"
                        >
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                            <img src={product.images?.[0] || "/placeholder.svg"} alt={product.name} className="w-full h-full object-contain p-1" onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-foreground line-clamp-1">{product.name}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              {product.brand && <span className="text-xs text-muted-foreground">{product.brand}</span>}
                              {product.sku && <span className="text-xs text-muted-foreground font-mono">· {product.sku}</span>}
                            </div>
                            <p className="text-sm font-bold text-primary mt-0.5">
                              {product.sale_price
                                ? new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(product.sale_price)
                                : product.price
                                  ? new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(product.price)
                                  : "Consultar precio"}
                            </p>
                          </div>
                        </Link>
                      ))}
                      <button
                        onClick={() => goSearch()}
                        className="block w-full text-center text-sm text-primary font-semibold py-3 border-t border-border hover:bg-muted transition-colors"
                      >
                        Ver todos los resultados para "{query}" →
                      </button>
                    </>
                  ) : (
                    <div className="p-4 text-center">
                      <p className="text-sm text-muted-foreground">No encontramos productos para "{query}"</p>
                      <button onClick={() => goSearch()} className="text-xs text-primary font-semibold mt-2 hover:underline">Buscar de todas formas →</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 md:gap-2">
            <button onClick={() => openChat("quote", "encabezado_cotizar")} className="hidden h-11 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground shadow-button transition-opacity duration-150 hover:opacity-90 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 lg:inline-flex">
              Cotizar Proyecto
            </button>

            <button onClick={() => setSearchOpen(!searchOpen)} aria-label={searchOpen ? "Cerrar búsqueda" : "Abrir búsqueda"} className="flex h-11 w-11 items-center justify-center rounded-lg text-foreground transition-colors duration-150 hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 md:hidden">
              <Search className="w-5 h-5" />
            </button>

            <Link to="/carrito" aria-label={`Carrito de compras${totalItems > 0 ? ` (${totalItems} artículos)` : ""}`} className="relative flex h-11 w-11 items-center justify-center rounded-lg text-foreground transition-colors duration-150 hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40">
              <ShoppingCart className="w-5 h-5" />
              {totalItems > 0 &&
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                  {totalItems}
                </span>
              }
            </Link>

            <button onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"} aria-expanded={mobileOpen} className="flex h-11 w-11 items-center justify-center rounded-lg text-foreground transition-colors duration-150 hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 xl:hidden">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence initial={false}>
        {mobileOpen &&
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="max-h-[calc(100vh-7rem)] overflow-y-auto border-b border-border bg-card xl:hidden">
          
            <nav className="flex flex-col p-5 gap-1">
              {navLinks.map((l) =>
                l.external ? (
                  <a key={l.label} href={l.path} target="_blank" rel="noopener noreferrer" className="py-3 px-4 rounded-lg text-sm font-medium transition text-foreground hover:bg-muted flex items-center gap-1">
                    {l.label}
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </a>
                ) : (
                  <Link
                    key={l.label}
                    to={l.path}
                    className={
                      l.destacado
                        ? `py-3 px-4 rounded-lg text-sm font-bold border border-primary/40 bg-primary/10 text-primary transition hover:bg-primary hover:text-primary-foreground ${location.pathname === l.path ? "bg-primary text-primary-foreground" : ""}`
                        : `py-3 px-4 rounded-lg text-sm font-medium transition ${location.pathname === l.path ? "text-primary bg-accent" : "text-foreground hover:bg-muted"}`
                    }>
                    {l.label}
                  </Link>
                )
            )}
              {/* Categorías plegadas: en móvil abiertas ocupaban toda la pantalla. */}
              <button
                type="button"
                onClick={() => setMobileCatOpen((v) => !v)}
                aria-expanded={mobileCatOpen}
                className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-sm font-medium text-foreground transition hover:bg-muted"
              >
                Categorías
                <ChevronDown className={`h-4 w-4 transition-transform ${mobileCatOpen ? "rotate-180" : ""}`} />
              </button>
              {mobileCatOpen && (
                <div className="mb-1 ml-4 border-l border-border/60 pl-2">
                  {categoryMenu.map((parent) => {
                    const abierta = mobileParent === parent.slug;
                    return (
                      <div key={parent.slug}>
                        <div className="flex items-center">
                          <Link
                            to={`/categoria/${parent.categoria}`}
                            className="flex-1 rounded-lg px-3 py-2.5 text-sm font-semibold text-foreground transition hover:text-primary"
                          >
                            {parent.label}
                          </Link>
                          <button
                            type="button"
                            onClick={() => setMobileParent(abierta ? null : parent.slug)}
                            aria-expanded={abierta}
                            aria-label={`${abierta ? "Ocultar" : "Ver"} subcategorías de ${parent.label}`}
                            className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-primary"
                          >
                            <ChevronDown className={`h-4 w-4 transition-transform ${abierta ? "rotate-180" : ""}`} />
                          </button>
                        </div>
                        {abierta && (
                          <ul className="mb-1 pl-5">
                            {parent.subs.map((sub) => (
                              <li key={sub.label}>
                                <Link
                                  to={sub.path ?? `/buscar?q=${encodeURIComponent(sub.q ?? sub.label)}`}
                                  className="block py-2 text-sm text-muted-foreground transition hover:text-primary"
                                >
                                  {sub.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              <a href="tel:+573020105163" className="py-3 px-4 flex items-center gap-2 text-sm text-secondary font-medium">
                <Phone className="w-4 h-4" /> +57 302 010 5163
              </a>
              <button
              onClick={() => openChat("quote", "menu_movil_cotizar")}
              className="mt-2 py-3 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold text-center w-full">
              
                Cotizar Proyecto
              </button>
            </nav>
          </motion.div>
        }
      </AnimatePresence>

      {/* Mobile search */}
      <AnimatePresence initial={false}>
        {searchOpen &&
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="md:hidden border-b border-border overflow-hidden bg-card p-4">
          
            <form onSubmit={(e) => { e.preventDefault(); goSearch(); }} className="relative">
              <button type="submit" aria-label="Buscar" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                <Search className="w-4 h-4" />
              </button>
              <input
              type="text"
              placeholder="Buscar productos, marca, SKU..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-border bg-muted/50 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40" />
            </form>
          </motion.div>
        }
      </AnimatePresence>
    </header>);

}
