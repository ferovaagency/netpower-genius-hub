import React, { Suspense, lazy } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { CartProvider } from "@/contexts/CartContext";
import { ChatProvider } from "@/contexts/ChatContext";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import WhatsAppClickTracker from "@/components/analytics/WhatsAppClickTracker";
import { trackPageView } from "@/lib/analytics";
import { captureAttribution } from "@/lib/attribution";
import HomePage from "./pages/HomePage";

import DeferredMount from "@/components/layout/DeferredMount";

// Lazy-load para mejorar LCP/TTI: solo HomePage se carga eager.
// AIChatWidget y SocialProofPopup se difieren hasta que el navegador esté idle
// o haya interacción del usuario — así no bloquean el primer render.
const AIChatWidget = lazy(() => import("@/components/layout/AIChatWidget"));
const SocialProofPopup = lazy(() => import("@/components/layout/SocialProofPopup"));
const ShopPage = lazy(() => import("./pages/ShopPage"));
const ProductDetailPage = lazy(() => import("./pages/ProductDetailPage"));
const CartPage = lazy(() => import("./pages/CartPage"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const QuotePage = lazy(() => import("./pages/QuotePage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const BrandsPage = lazy(() => import("./pages/BrandsPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ProductSheetGeneratorPage = lazy(() => import("./pages/ProductSheetGeneratorPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AdminPage = lazy(() => import("./pages/AdminPage"));
const MyAccountPage = lazy(() => import("./pages/MyAccountPage"));
const VCardNetpower = lazy(() => import("./pages/VCardNetpower"));
const PaymentResult = lazy(() => import("./pages/PaymentResult"));
const AdminBrandsPage = lazy(() => import("./pages/AdminBrandsPage"));
const SearchPage = lazy(() => import("./pages/SearchPage"));
const BlogPage = lazy(() => import("./pages/BlogPage"));
const BlogPostPage = lazy(() => import("./pages/BlogPostPage"));
const AdminBlogGeneratorPage = lazy(() => import("./pages/AdminBlogGeneratorPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const LegalPage = lazy(() => import("./pages/LegalPage"));
const PoliticaDatosPage = lazy(() => import("./pages/PoliticaDatosPage"));
// Tambien diferidos (21 dic 2026, LCP movil): BrandPage arrastraba al bundle
// principal el segundo cliente de Supabase y los textos SEO de marcas, y
// ProtectedAdminRoute solo se usa en /admin. El Toaster de Radix se monta
// diferido: el estado de use-toast vive fuera del componente, asi que un toast
// lanzado antes de montarlo aparece igual en cuanto monta.
const ProtectedAdminRoute = lazy(() => import("./components/auth/ProtectedAdminRoute"));
const BrandPage = lazy(() => import("./pages/BrandPage"));
const Toaster = lazy(() => import("@/components/ui/toaster").then((m) => ({ default: m.Toaster })));

function ScrollToTop() {
  const { pathname } = useLocation();
  React.useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  return null;
}

// Emite page_view en cada cambio de ruta. Necesario porque index.html carga GA4
// con send_page_view:false: en una SPA la vista automatica solo cuenta la carga
// inicial y todas las paginas internas quedan sin contar.
function RouteAnalytics() {
  const { pathname, search } = useLocation();
  React.useEffect(() => {
    // Antes del pageview: si el aterrizaje trae ?gclid= o ?utm_*, queda
    // persistido aunque esta ruta redirija enseguida a otra.
    captureAttribution();
    // setTimeout(0): las rutas son lazy(); da un tick para que el chunk monte.
    // El clearTimeout cancela el doble efecto de StrictMode en desarrollo.
    // Sin page_title a proposito: en este tick Helmet aun no aplico el titulo
    // de la ruta nueva y se enviaria el de la anterior. GA4 lo resuelve solo.
    const id = window.setTimeout(() => {
      trackPageView({
        page_path: pathname + search,
        page_location: window.location.href,
      });
    }, 0);
    return () => window.clearTimeout(id);
  }, [pathname, search]);
  return null;
}
const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60 * 1000, refetchOnWindowFocus: false } },
});

const PageFallback = () => (
  <div className="min-h-[40vh] flex items-center justify-center text-muted-foreground text-sm">
    Cargando…
  </div>
);

function AppContent() {
  const { pathname } = useLocation();
  const isDigitalContact = pathname === "/contacto-digital";
  // El panel /admin tiene su propia barra lateral y cabecera (como el admin de
  // Ferova), asi que no lleva el header, el footer ni los botones de la tienda.
  const esAdmin = pathname === "/admin";
  const sinMarcoTienda = isDigitalContact || esAdmin;

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <RouteAnalytics />
      <WhatsAppClickTracker />
      {!sinMarcoTienda && <Header />}
      <main className={isDigitalContact ? "min-h-dvh" : "flex-1"}>
        <Suspense fallback={<PageFallback />}>
          <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/tienda" element={<ShopPage />} />
                      <Route path="/categoria/:slug/:sub?" element={<ShopPage />} />
                      <Route path="/producto/:slug" element={<ProductDetailPage />} />
                      <Route path="/carrito" element={<CartPage />} />
                      <Route path="/checkout" element={<CheckoutPage />} />
                      <Route path="/cotizacion" element={<QuotePage />} />
                      <Route path="/contacto" element={<ContactPage />} />
                      <Route path="/marcas" element={<BrandsPage />} />
                      <Route path="/marcas/:slug" element={<BrandPage />} />
                      <Route path="/nosotros" element={<AboutPage />} />
                      <Route path="/auth" element={<AuthPage />} />
                      <Route path="/admin/generador-fichas" element={<ProtectedAdminRoute><ProductSheetGeneratorPage /></ProtectedAdminRoute>} />
                      <Route path="/legal" element={<LegalPage />} />
                      <Route path="/politica-datos" element={<PoliticaDatosPage />} />
                      <Route path="/admin" element={<ProtectedAdminRoute><AdminPage /></ProtectedAdminRoute>} />
                      <Route path="/admin/marcas" element={<ProtectedAdminRoute><AdminBrandsPage /></ProtectedAdminRoute>} />
                      <Route path="/admin/generador-blogs" element={<ProtectedAdminRoute><AdminBlogGeneratorPage /></ProtectedAdminRoute>} />
                      <Route path="/blog" element={<BlogPage />} />
                      <Route path="/blog/:slug" element={<BlogPostPage />} />
                      <Route path="/buscar" element={<SearchPage />} />
                      <Route path="/mi-cuenta" element={<MyAccountPage />} />
                      <Route path="/contacto-digital" element={<VCardNetpower />} />
                      <Route path="/resultado-pago" element={<PaymentResult />} />
                      <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {!sinMarcoTienda && (
        <>
          <Footer />
          <WhatsAppButton />
          <DeferredMount>
            <Suspense fallback={null}>
              <AIChatWidget />
              <SocialProofPopup />
            </Suspense>
          </DeferredMount>
        </>
      )}
    </div>
  );
}

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <ChatProvider>
          {/* Sin TooltipProvider global: ningun componente de la tienda usa
              Tooltip; el sidebar del admin trae su propio provider. */}
          <DeferredMount>
            <Suspense fallback={null}>
              <Toaster />
            </Suspense>
          </DeferredMount>
          <Sonner />
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </ChatProvider>
      </CartProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
