import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, ShieldCheck, Truck, CreditCard, Loader2 } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { formatCOP, categories, findProductById, decreaseInventory } from "@/data/store-data";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import DataConsentCheckbox from "@/components/DataConsentCheckbox";
import { avisarPedido, recordarPedido } from "@/lib/aviso-pedido";
import { CIUDADES, cotizarEnvio, DEPARTAMENTOS, lineaDeEnvio, type Envio } from "@/lib/envio";
import { aItemGa4, guardarCompraPendiente, trackInicioCheckout, trackWhatsAppClick } from "@/lib/analytics";

const WHATSAPP = "573020105169";

/**
 * Comprobantes de pago.
 *
 * El cuello de botella no era el bucket ni los permisos: `receipts` no
 * restringe tipos ni tamano y la politica permite subir a anonimos. Eran el
 * selector de archivos y el tope de 5 MB, que ademas solo avisaba al enviar el
 * formulario, ya con todos los campos llenos.
 *
 * Dos cosas que hay que tener presentes con iPhone:
 *  - Las fotos en "Alta eficiencia" son HEIC. Al elegirlas desde Fotos, iOS las
 *    convierte a JPEG; al elegirlas desde Archivos, llegan como .heic.
 *  - Varios navegadores reportan `file.type` VACIO para HEIC. Por eso la
 *    validacion acepta tambien por extension: exigir el MIME romperia justo el
 *    caso que se quiere arreglar.
 */
const COMPROBANTE_MAX_MB = 15;
const COMPROBANTE_MAX = COMPROBANTE_MAX_MB * 1024 * 1024;

const COMPROBANTE_ACCEPT = [
  "image/*",
  "image/jpeg", "image/png", "image/heic", "image/heif",
  "application/pdf",
  ".jpg", ".jpeg", ".png", ".heic", ".heif", ".pdf",
].join(",");

const EXT_VALIDAS = ["jpg", "jpeg", "png", "heic", "heif", "pdf", "webp"];

const extensionDe = (nombre: string) => {
  const partes = nombre.toLowerCase().split(".");
  return partes.length > 1 ? partes.pop()! : "";
};

/** Devuelve null si el archivo sirve, o el motivo en palabras del cliente. */
function revisarComprobante(f: File): string | null {
  if (f.size === 0) return "El archivo llegó vacío. Vuelve a seleccionarlo.";
  if (f.size > COMPROBANTE_MAX) {
    const mb = (f.size / 1024 / 1024).toFixed(1);
    return `Pesa ${mb} MB y el máximo son ${COMPROBANTE_MAX_MB} MB. Si es una foto, mándala por WhatsApp.`;
  }
  const ext = extensionDe(f.name);
  const tipo = (f.type || "").toLowerCase();
  const sirve =
    tipo.startsWith("image/") ||
    tipo === "application/pdf" ||
    EXT_VALIDAS.includes(ext) ||
    // HEIC sin extension ni MIME: no se puede descartar sin equivocarse.
    (tipo === "" && ext === "");
  if (!sirve) return "Formato no admitido. Sube una imagen (JPG, PNG, HEIC) o un PDF.";
  return null;
}

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"" | "wompi" | "bancolombia" | "nequi" | "daviplata" | "breb">("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);

  // begin_checkout una vez por visita al checkout, con lo que hay en el carrito.
  const checkoutEmitido = useRef(false);
  useEffect(() => {
    if (checkoutEmitido.current || items.length === 0) return;
    checkoutEmitido.current = true;
    trackInicioCheckout(items.map((i) => aItemGa4(i.product, i.quantity)));
  }, [items]);

  const [form, setForm] = useState({
    name: "", email: "", phone: "", idType: "CC", idNumber: "",
    address: "", city: "", department: "", notes: "",
  });
  // Quien recibe: mientras no se toque, es la misma persona que compra.
  const [recipientName, setRecipientName] = useState<string | null>(null);
  const [recipientPhone, setRecipientPhone] = useState<string | null>(null);
  const recibeNombre = recipientName ?? form.name;
  const recibeTelefono = recipientPhone ?? form.phone;

  // Los precios ya incluyen IVA — no se suma
  const subtotal = totalPrice;

  // ─── Descuento Mundialista 3% (transferencias, 1 mayo - 30 junio 2026) ───
  const DISCOUNT_ACTIVE = true;
  const DISCOUNT_START = new Date("2026-05-01");
  const DISCOUNT_END = new Date("2026-06-30T23:59:59");
  const transferMethods = ["bancolombia", "nequi", "daviplata", "breb"] as const;
  const today = new Date();
  const inDateRange = today >= DISCOUNT_START && today <= DISCOUNT_END;
  const discountApplies =
    DISCOUNT_ACTIVE &&
    inDateRange &&
    (transferMethods as readonly string[]).includes(paymentMethod);
  const discount = discountApplies ? Math.round(subtotal * 0.03) : 0;

  // ─── Envío: lo calcula la base con el carrito y la ciudad (src/lib/envio.ts) ───
  const [envio, setEnvio] = useState<Envio | null>(null);
  const [envioError, setEnvioError] = useState(false);
  const [envioIntento, setEnvioIntento] = useState(0);
  const ciudad = form.city.trim();
  const destinoListo = !!form.department && ciudad.length >= 3;
  const lineasEnvio = JSON.stringify(items.map((i) => ({ productId: i.product.id, quantity: i.quantity })));

  useEffect(() => {
    // Lo calculado antes ya no vale: con otro destino u otro carrito cambia el total.
    setEnvio(null);
    setEnvioError(false);
    if (!destinoListo || lineasEnvio === "[]") return;
    let vigente = true;
    const espera = window.setTimeout(() => {
      cotizarEnvio(JSON.parse(lineasEnvio), form.department, ciudad)
        .then((e) => { if (vigente) setEnvio(e); })
        .catch((err) => {
          console.error("Cotizar envío:", err);
          if (vigente) setEnvioError(true);
        });
    }, 500);
    return () => { vigente = false; window.clearTimeout(espera); };
  }, [destinoListo, lineasEnvio, form.department, ciudad, envioIntento]);

  const envioPorCotizar = envio?.estado === "cotizar";
  const envioListo = !!envio && !envioPorCotizar;
  const costoEnvio = envioListo ? envio.costo : 0;

  const totalProductos = subtotal - discount;
  const total = totalProductos + costoEnvio;

  const update = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  const isFormValid = !!(form.name && form.email && form.phone && form.idNumber && form.address && ciudad && form.department && recibeNombre && recibeTelefono);
  const requiresReceipt = ["bancolombia", "nequi", "daviplata", "breb"].includes(paymentMethod);

  const validateStock = () => {
    // Solo bloquea si el producto está en data local Y no cumple. Productos de Supabase pasan.
    const stockIssue = items.find((item) => {
      const latest = findProductById(item.product.id);
      if (!latest) return false; // Producto de Supabase: no validar contra data local
      if (!latest.active) return true;
      if (latest.stock === null || latest.stock === undefined) return false; // sin stock asignado: permitido
      return latest.stock < item.quantity;
    });
    return stockIssue;
  };

  const pedirCotizacionEnvio = () => {
    const lineas = items.map((i) => `• ${i.product.name} (x${i.quantity})`).join("\n");
    const msg =
      `Hola, quiero comprar en netpowerit.co y necesito el valor del envío.\n\n` +
      `📦 *Productos:*\n${lineas}\n\n💵 *Valor de los productos:* ${formatCOP(totalProductos)}\n` +
      `📍 *Destino:* ${ciudad}, ${form.department}` +
      (form.name ? `\n👤 *Nombre:* ${form.name}` : "");
    trackWhatsAppClick({ origen: "checkout_envio" });
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) { toast.error("Completa todos los campos obligatorios"); return; }
    if (envioPorCotizar) { toast.error("Este envío se cotiza antes de pagar. Escríbenos por WhatsApp"); return; }
    if (!envioListo) { toast.error("Espera a que se calcule el envío"); return; }
    if (!paymentMethod) { toast.error("Selecciona un método de pago"); return; }
    if (!consent) { toast.error("Debes aceptar la Política de Tratamiento de Datos Personales"); return; }
    if (requiresReceipt && !receipt) { toast.error("Sube tu comprobante de pago"); return; }
    if (requiresReceipt && receipt) {
      const problema = revisarComprobante(receipt);
      if (problema) { setReceiptError(problema); toast.error(problema); return; }
    }

    const stockIssue = validateStock();
    if (stockIssue) {
      toast.error(`Inventario insuficiente para "${stockIssue.product.name}". Ajusta tu carrito.`);
      navigate("/carrito");
      return;
    }

    setLoading(true);

    try {
      const orderRef = `ORD-${Date.now()}`;

      const orderItems = items.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        sku: i.product.sku,
        quantity: i.quantity,
        unitPrice: i.product.salePrice || i.product.price,
      }));

      // El envío va como una línea más para que el total cuadre en el servidor.
      const lineasPedido = [...orderItems, ...lineaDeEnvio(costoEnvio)];

      const shippingAddress = {
        recipient_name: recibeNombre,
        recipient_phone: recibeTelefono,
        address: form.address,
        city: ciudad,
        department: form.department,
        idType: form.idType,
        idNumber: form.idNumber,
        notes: form.notes,
      };

      // ─── Wompi: create signed checkout and redirect (NO confirmation here) ───
      if (paymentMethod === "wompi") {
        const { data, error } = await supabase.functions.invoke("create-wompi-checkout", {
          body: {
            reference: orderRef,
            amountCOP: total,
            customer: { name: form.name, email: form.email, phone: form.phone },
            items: lineasPedido,
            shipping_address: shippingAddress,
            redirectBaseUrl: window.location.origin,
          },
        });
        if (error) throw error;
        if (!data?.checkoutUrl) throw new Error("No se pudo generar el enlace de pago");

        // El evento de compra NO se emite aqui: todavia no hay pago. Se guarda
        // lo minimo para poder emitirlo con su valor cuando Wompi devuelva al
        // comprador a /resultado-pago y la verificacion diga APPROVED.
        guardarCompraPendiente({
          reference: orderRef,
          value: totalProductos,
          currency: "COP",
          payment_method: "wompi",
          item_count: orderItems.length,
          items: items.map((i) => aItemGa4(i.product, i.quantity)),
        });

        recordarPedido(orderRef, form.email);
        // Redirect to Wompi — payment must complete there before order is confirmed
        window.location.href = data.checkoutUrl;
        return;
      }

      // ─── Manual transfer methods: upload receipt + create order pending_verification ───
      let receiptUrl: string | null = null;
      if (requiresReceipt && receipt) {
        const formData = new FormData();
        formData.append("orderRef", orderRef);
        formData.append("file", receipt);
        const { data: uploadData, error: uploadErr } = await supabase.functions.invoke("upload-receipt", {
          body: formData,
        });
        if (uploadErr) throw uploadErr;
        if (!uploadData?.path) throw new Error("No se pudo guardar el comprobante");
        // Bucket is private; store the path. Admin viewer generates a signed URL on demand.
        receiptUrl = uploadData.path;
      }

      const { error: orderErr } = await supabase.from("orders").insert({
        reference: orderRef,
        customer_name: form.name,
        customer_email: form.email,
        customer_phone: form.phone,
        customer_city: ciudad,
        items: lineasPedido,
        subtotal,
        discount_amount: discount,
        total,
        status: "pending_verification",
        payment_method: paymentMethod,
        payment_provider: "manual",
        receipt_url: receiptUrl,
        shipping_address: shippingAddress,
      } as never);
      if (orderErr) throw orderErr;
      avisarPedido(orderRef, form.email);

      // El pedido queda en `pending_verification`: el cliente dice que pago,
      // pero nadie ha confirmado el pago todavia. Una compra es una compra solo
      // cuando el dinero entro, asi que aqui NO se emite `compra_completada`.
      // Se guarda el dato y el evento se emite en /resultado-pago cuando el
      // pedido figure `completed`.
      guardarCompraPendiente({
        reference: orderRef,
        value: totalProductos,
        currency: "COP",
        payment_method: paymentMethod,
        item_count: orderItems.length,
        items: items.map((i) => aItemGa4(i.product, i.quantity)),
      });

      decreaseInventory(items.map((item) => ({ productId: item.product.id, quantity: item.quantity })));

      const itemLines = items
        .map((i) => `• ${i.product.name} (x${i.quantity}) - ${formatCOP((i.product.salePrice || i.product.price) * i.quantity)}`)
        .join("\n");

      const methodLabel = {
        bancolombia: "Transferencia Bancolombia",
        nequi: "Nequi",
        daviplata: "Daviplata",
        breb: "Bre-b",
      }[paymentMethod as "bancolombia" | "nequi" | "daviplata" | "breb"];

      const msg =
        `🛒 *NUEVO PEDIDO #${orderRef} - NetPower IT*\n\n` +
        `👤 *Cliente:* ${form.name}\n📧 ${form.email}\n📱 ${form.phone}\n🪪 ${form.idType} ${form.idNumber}\n\n` +
        `📍 *Envío:*\nRecibe: ${recibeNombre}, ${recibeTelefono}\n${form.address}\n${ciudad}, ${form.department}\n\n` +
        `📦 *Productos:*\n${itemLines}\n\n` +
        `🚚 *Envío:* ${costoEnvio > 0 ? formatCOP(costoEnvio) : envio?.estado === "digital" ? "No aplica, entrega digital" : "Gratis"}\n` +
        `💵 *TOTAL: ${formatCOP(total)}* (IVA incluido)\n\n` +
        `💳 *Método:* ${methodLabel}\n` +
        (receiptUrl ? `📎 Comprobante: ${receiptUrl}\n` : "") +
        (form.notes ? `\n📝 Notas: ${form.notes}` : "");

      const waUrl = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

      clearCart();
      // window.open no pasa por WhatsAppClickTracker: se mide aqui.
      trackWhatsAppClick({ origen: "checkout_pedido" });
      window.open(waUrl, "_blank");

      toast.success("¡Pedido recibido! Verificaremos tu comprobante.");
      navigate(`/resultado-pago?order=${orderRef}&status=pending`);
    } catch (err: any) {
      console.error("Checkout error:", err);
      toast.error("Error al procesar el pedido. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-lg font-semibold text-foreground mb-4">Tu carrito está vacío</p>
        <Link to="/tienda" className="text-primary hover:underline">Ir a la tienda</Link>
      </div>
    );
  }

  const PaymentOption = ({ value, icon, title, subtitle }: { value: typeof paymentMethod; icon: string; title: string; subtitle: string }) => (
    <label className={`flex items-start gap-3 border-2 rounded-xl p-4 cursor-pointer transition-all ${
      paymentMethod === value ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
    }`}>
      <input type="radio" name="payment" value={value} checked={paymentMethod === value}
        onChange={() => setPaymentMethod(value)} className="mt-1" />
      <div>
        <p className="font-semibold text-foreground">{icon} {title}</p>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
    </label>
  );

  return (
    <>
      <Helmet>
        <title>Checkout | Netpower IT</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="container mx-auto px-4 py-8">
        <Link to="/carrito" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition mb-6">
          <ArrowLeft className="w-4 h-4" /> Volver al carrito
        </Link>

        <h1 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8">Finalizar Compra</h1>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Client info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-card rounded-xl border border-border p-6 shadow-card space-y-4">
              <h2 className="font-bold text-foreground text-lg">Información del Cliente</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Nombre completo *</label>
                  <input type="text" value={form.name} onChange={e => update("name", e.target.value)} className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Email *</label>
                  <input type="email" value={form.email} onChange={e => update("email", e.target.value)} className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Teléfono *</label>
                  <input type="tel" value={form.phone} onChange={e => update("phone", e.target.value)} className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition" required />
                </div>
                <div className="flex gap-2">
                  <div className="w-24">
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Doc *</label>
                    <select value={form.idType} onChange={e => update("idType", e.target.value)} className="w-full h-10 px-2 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition">
                      <option value="CC">CC</option>
                      <option value="NIT">NIT</option>
                      <option value="CE">CE</option>
                      <option value="PP">PP</option>
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Número *</label>
                    <input type="text" value={form.idNumber} onChange={e => update("idNumber", e.target.value)} className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition" required />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-xl border border-border p-6 shadow-card space-y-4">
              <h2 className="font-bold text-foreground text-lg flex items-center gap-2"><Truck className="w-5 h-5 text-primary" /> Datos de Envío</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="envio-nombre" className="block text-xs font-semibold text-muted-foreground mb-1">Nombre de quien recibe *</label>
                  <input id="envio-nombre" type="text" value={recibeNombre} onChange={e => setRecipientName(e.target.value)} autoComplete="shipping name" className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition" required />
                </div>
                <div>
                  <label htmlFor="envio-telefono" className="block text-xs font-semibold text-muted-foreground mb-1">Teléfono de quien recibe *</label>
                  <input id="envio-telefono" type="tel" value={recibeTelefono} onChange={e => setRecipientPhone(e.target.value)} autoComplete="shipping tel" className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition" required />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Dirección *</label>
                <input type="text" value={form.address} onChange={e => update("address", e.target.value)} placeholder="Calle, número, barrio" className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition" required />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="envio-departamento" className="block text-xs font-semibold text-muted-foreground mb-1">Departamento *</label>
                  <select
                    id="envio-departamento"
                    value={form.department}
                    onChange={e => {
                      const department = e.target.value;
                      // Bogotá no necesita escribir la ciudad; al cambiar de departamento la anterior ya no sirve.
                      setForm(prev => ({ ...prev, department, city: department === "Bogotá D.C." ? "Bogotá" : "" }));
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
                    required
                  >
                    <option value="">Elige el departamento</option>
                    {DEPARTAMENTOS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="envio-ciudad" className="block text-xs font-semibold text-muted-foreground mb-1">Ciudad o municipio *</label>
                  <input id="envio-ciudad" type="text" list="envio-ciudades" value={form.city} onChange={e => update("city", e.target.value)} disabled={!form.department} placeholder={form.department ? "" : "Primero elige el departamento"} className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition placeholder:text-muted-foreground disabled:opacity-60" required />
                  <datalist id="envio-ciudades">
                    {(CIUDADES[form.department] ?? []).map(c => <option key={c} value={c} />)}
                  </datalist>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Notas del pedido</label>
                <textarea value={form.notes} onChange={e => update("notes", e.target.value)} placeholder="Instrucciones especiales de entrega..." rows={3} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition resize-none" />
              </div>
            </div>

            {/* Método de pago */}
            <div className="bg-card rounded-xl border border-border p-6 shadow-card space-y-4">
              <h2 className="font-bold text-foreground text-lg flex items-center gap-2"><CreditCard className="w-5 h-5 text-primary" /> Método de Pago</h2>
              <div className="space-y-3">
                <PaymentOption value="wompi" icon="💳" title="Wompi" subtitle="Tarjeta crédito o débito — pago inmediato y verificado" />
                <PaymentOption value="bancolombia" icon="🏦" title="Transferencia Bancolombia" subtitle="Transfiere y sube tu comprobante" />
                <PaymentOption value="nequi" icon="📱" title="Nequi" subtitle="Transfiere y sube tu comprobante" />
                <PaymentOption value="daviplata" icon="📱" title="Daviplata" subtitle="Transfiere y sube tu comprobante" />
                <PaymentOption value="breb" icon="🔑" title="Bre-b" subtitle="Transfiere con tu llave Bre-b y sube tu comprobante" />
              </div>

              {requiresReceipt && (
                <div className="bg-muted rounded-xl p-4 mt-2 space-y-3">
                  {paymentMethod === "bancolombia" && (
                    <div className="text-sm space-y-1.5 text-muted-foreground">
                      <p className="font-semibold text-foreground">Datos para transferencia:</p>
                      <p>🏦 Banco: Bancolombia S.A.</p>
                      <p>Tipo: Cuenta de Ahorros</p>
                      <p className="font-mono font-bold text-foreground text-base">Cuenta: 05200002860</p>
                      <p>Titular: NET POWER IT SAS</p>
                      <p>NIT: 901.881.682</p>
                    </div>
                  )}

                  {paymentMethod === "nequi" && (
                    <div className="text-sm space-y-1.5 text-muted-foreground">
                      <p className="font-semibold text-foreground">Datos para transferencia Nequi:</p>
                      <p className="font-mono font-bold text-foreground text-base">📱 315 888 5961</p>
                      <p>Titular: María Calderón</p>
                    </div>
                  )}

                  {paymentMethod === "daviplata" && (
                    <div className="text-sm space-y-1.5 text-muted-foreground">
                      <p className="font-semibold text-foreground">Datos para transferencia Daviplata:</p>
                      <p className="font-mono font-bold text-foreground text-base">📱 315 888 5961</p>
                      <p>Titular: María Calderón</p>
                    </div>
                  )}

                  {paymentMethod === "breb" && (
                    <div className="text-sm space-y-1.5 text-muted-foreground">
                      <p className="font-semibold text-foreground">Datos para Bre-b:</p>
                      <p className="font-mono font-bold text-foreground text-base">🔑 Llave: 0091042041</p>
                    </div>
                  )}

                  <div className="space-y-2 pt-2 border-t border-border">
                    <label className="text-sm font-semibold block text-foreground">📎 Subir comprobante de pago *</label>
                    <input
                      type="file"
                      accept={COMPROBANTE_ACCEPT}
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null;
                        if (!f) { setReceipt(null); setReceiptError(null); return; }
                        const problema = revisarComprobante(f);
                        // Avisar aqui y no al enviar: antes el error aparecia
                        // con el formulario entero ya lleno.
                        setReceiptError(problema);
                        setReceipt(problema ? null : f);
                        if (problema) e.target.value = "";
                      }}
                      className="w-full border border-border rounded-lg p-2 text-sm bg-background"
                    />
                    {receiptError ? (
                      <p className="text-xs font-medium text-destructive">{receiptError}</p>
                    ) : receipt ? (
                      <p className="text-xs font-medium text-success">
                        ✓ {receipt.name} ({(receipt.size / 1024 / 1024).toFixed(1)} MB)
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Foto o PDF: JPG, PNG, HEIC (fotos de iPhone) o PDF — hasta {COMPROBANTE_MAX_MB} MB
                      </p>
                    )}
                  </div>

                  <div className="bg-secondary/10 border border-secondary/30 rounded-lg p-3 text-xs text-foreground">
                    ⏳ Una vez recibamos y verifiquemos tu comprobante, confirmaremos tu pedido por WhatsApp en máximo 2 horas hábiles.
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-32 bg-card rounded-xl border border-border shadow-card p-6 space-y-4">
              <h2 className="font-bold text-foreground">Resumen del Pedido</h2>
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {items.map(item => {
                  const cat = categories.find(c => c.id === item.product.categoryId);
                  const unitPrice = item.product.salePrice || item.product.price;
                  return (
                    <div key={item.product.id} className="flex gap-3 text-sm">
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-lg shrink-0">
                        {cat?.icon || "📦"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground truncate">{item.product.name}</p>
                        <p className="text-xs text-muted-foreground">x{item.quantity}</p>
                      </div>
                      <span className="font-semibold text-foreground text-xs">{formatCOP(unitPrice * item.quantity)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="border-t border-border pt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium text-foreground">{formatCOP(subtotal)}</span>
                </div>

                {discountApplies && (
                  <div className="flex justify-between text-green-600">
                    <span className="flex items-center gap-1">🎉 Descuento Mundialista 3%</span>
                    <span className="font-medium">- {formatCOP(discount)}</span>
                  </div>
                )}

                {paymentMethod &&
                  !discountApplies &&
                  (transferMethods as readonly string[]).includes(paymentMethod) &&
                  !inDateRange && (
                    <div className="text-xs text-muted-foreground bg-yellow-50 border border-yellow-200 rounded-lg p-2">
                      ℹ️ Descuento Mundialista válido del 1 mayo al 30 junio pagando con transferencia.
                    </div>
                  )}

                {paymentMethod === "wompi" && (
                  <div className="text-xs text-muted-foreground bg-orange-50 border border-orange-200 rounded-lg p-2">
                    ℹ️ El descuento Mundialista no aplica pagando con Wompi.
                  </div>
                )}

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Envío</span>
                  {envioListo ? (
                    <span className="font-medium text-foreground">
                      {costoEnvio > 0 ? formatCOP(costoEnvio) : envio.estado === "digital" ? "Entrega digital" : "Gratis"}
                    </span>
                  ) : (
                    <span className="font-medium text-muted-foreground italic">
                      {envioPorCotizar ? "Por cotizar" : envioError ? "Sin calcular" : destinoListo ? "Calculando..." : "Elige tu ciudad"}
                    </span>
                  )}
                </div>

                {envioPorCotizar && (
                  <div className="text-xs text-foreground bg-muted rounded-lg p-3 space-y-2">
                    <p>Por el tamaño del equipo o por el destino, este envío lo cotizamos antes de que pagues.</p>
                    <button type="button" onClick={pedirCotizacionEnvio} className="w-full h-10 rounded-lg bg-success text-success-foreground font-semibold hover:opacity-90 transition">
                      Pedir el valor del envío por WhatsApp
                    </button>
                  </div>
                )}
                {envioError && (
                  <div className="text-xs text-foreground bg-muted rounded-lg p-3 flex items-center justify-between gap-2">
                    <span>No pudimos calcular el envío.</span>
                    <button type="button" onClick={() => setEnvioIntento(n => n + 1)} className="font-semibold text-primary hover:underline">Reintentar</button>
                  </div>
                )}
              </div>
              <div className="border-t border-border pt-3 flex justify-between">
                <span className="font-bold text-foreground">{envioListo ? "Total" : "Total sin envío"}</span>
                <span className="text-xl font-extrabold text-primary">{formatCOP(total)}</span>
              </div>

              <p className="text-[10px] text-muted-foreground">
                * Precios incluyen IVA. El envío depende de los productos y de la ciudad.
              </p>

              <DataConsentCheckbox checked={consent} onChange={setConsent} id="checkout-consent" />
              <button
                type="submit"
                disabled={loading || !isFormValid || !envioListo || !paymentMethod || (requiresReceipt && !receipt) || !consent}
                className="w-full h-12 rounded-lg bg-primary text-primary-foreground font-semibold shadow-button hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Procesando...</>
                ) : (
                  <><CreditCard className="w-5 h-5" /> Confirmar Pedido</>
                )}
              </button>

              <div className="flex items-center justify-center gap-3 text-[10px] text-muted-foreground pt-1">
                <span className="flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> Compra segura</span>
                <span>•</span>
                <span>✓ Garantía oficial</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
