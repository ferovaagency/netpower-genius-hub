import { useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import DataConsentCheckbox from "@/components/DataConsentCheckbox";
import { trackCotizacionEnviada } from "@/lib/analytics";
import { getAttributionForDetails, hasClickId, getCanal } from "@/lib/attribution";

// Formulario corto de cotizacion: no exige NIT y no depende de que el chat termine.
// Guarda directo en `quote_requests` (sin migracion: producto y cantidad van en
// `details` y en `message`).
const schema = z.object({
  name: z.string().trim().min(2, "Nombre requerido").max(100),
  company: z.string().trim().min(2, "Empresa requerida").max(120),
  contact: z.string().trim().min(7, "Escribe tu WhatsApp o correo").max(255),
  product: z.string().trim().min(2, "Cuéntanos qué producto necesitas").max(300),
  quantity: z.string().trim().min(1, "Cantidad requerida").max(20),
  city: z.string().trim().min(2, "Ciudad requerida").max(80),
  nit_cedula: z.string().trim().max(40).optional(),
});

const EMPTY = { name: "", company: "", contact: "", product: "", quantity: "", city: "", nit_cedula: "" };
const input = "w-full h-10 px-4 rounded-lg border border-border bg-muted/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition";

export default function QuickQuoteForm() {
  const { toast } = useToast();
  const [form, setForm] = useState(EMPTY);
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [empresaWeb, setEmpresaWeb] = useState(""); // honeypot
  const montadoEn = useRef<number>(Date.now());

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (empresaWeb.trim() !== "") { setSent(true); return; }
    const sospechaBot = Date.now() - montadoEn.current < 1500;
    if (!consent) {
      toast({ title: "Autorización requerida", description: "Debes aceptar la Política de Tratamiento de Datos Personales.", variant: "destructive" });
      return;
    }
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast({ title: "Revisa el formulario", description: parsed.error.issues[0].message, variant: "destructive" });
      return;
    }
    const d = parsed.data;
    const esCorreo = d.contact.includes("@");
    if (esCorreo && !z.string().email().safeParse(d.contact).success) {
      toast({ title: "Revisa el formulario", description: "Correo inválido", variant: "destructive" });
      return;
    }
    setLoading(true);
    const atribucion = getAttributionForDetails();
    const { error } = await supabase.from("quote_requests").insert({
      source: "quote_form_short",
      customer_name: d.name,
      customer_email: esCorreo ? d.contact : null,
      customer_phone: esCorreo ? null : d.contact,
      city: d.city,
      nit_cedula: d.nit_cedula || null,
      subject: `Cotización rápida: ${d.product}`,
      message: `Producto: ${d.product}\nCantidad: ${d.quantity}\nEmpresa: ${d.company}`,
      details: {
        empresa: d.company,
        producto: d.product,
        cantidad: d.quantity,
        atribucion,
        canal: getCanal(),
        sospecha_bot: sospechaBot,
      },
      status: "new",
    });
    setLoading(false);
    if (error) {
      toast({ title: "Error al enviar", description: "No pudimos guardar tu solicitud. Intenta de nuevo o escríbenos por WhatsApp.", variant: "destructive" });
      return;
    }
    trackCotizacionEnviada({
      lead_source: "quote_form_short",
      utm_source: atribucion.utm_source,
      utm_medium: atribucion.utm_medium,
      utm_campaign: atribucion.utm_campaign,
      tiene_gclid: hasClickId(),
    });
    setSent(true);
    setForm(EMPTY);
    setConsent(false);
  };

  if (sent) {
    return (
      <div className="rounded-lg bg-success/10 border border-success/30 px-4 py-4 text-sm text-success font-medium text-center">
        ✅ Solicitud recibida. Un asesor te responderá en menos de 1 hora hábil.
      </div>
    );
  }

  const fields: { k: keyof typeof EMPTY; label: string; ph: string; type?: string }[] = [
    { k: "name", label: "Nombre", ph: "Tu nombre" },
    { k: "company", label: "Empresa", ph: "Nombre de tu empresa" },
    { k: "contact", label: "WhatsApp o correo", ph: "300 123 4567 o tu@empresa.com" },
    { k: "product", label: "Producto", ph: "Ej. UPS 3 kVA, rack 42U, servidor…" },
    { k: "quantity", label: "Cantidad", ph: "1", type: "number" },
    { k: "city", label: "Ciudad", ph: "Bogotá" },
    { k: "nit_cedula", label: "NIT (opcional)", ph: "Puedes dejarlo vacío" },
  ];

  return (
    <form onSubmit={handleSubmit} className="relative bg-card rounded-xl border border-border shadow-card p-6 space-y-3 max-w-xl mx-auto text-left" aria-label="Cotización rápida">
      <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="quick-quote-empresa-web">No completar</label>
        <input id="quick-quote-empresa-web" name="empresa_web" type="text" tabIndex={-1} autoComplete="off" value={empresaWeb} onChange={(e) => setEmpresaWeb(e.target.value)} />
      </div>
      <h2 className="font-bold text-foreground">Cotización rápida (1 minuto)</h2>
      {fields.map((f) => (
        <div key={f.k}>
          <label htmlFor={`qq-${f.k}`} className="block text-xs font-medium text-foreground mb-1">{f.label}</label>
          <input id={`qq-${f.k}`} type={f.type ?? "text"} min={f.type === "number" ? 1 : undefined} value={form[f.k]} onChange={set(f.k)} placeholder={f.ph} className={input} />
        </div>
      ))}
      <DataConsentCheckbox id="quick-quote-consent" checked={consent} onChange={setConsent} />
      <button type="submit" disabled={loading} className="w-full h-11 rounded-lg bg-primary text-primary-foreground font-semibold shadow-button hover:opacity-90 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
        {loading && <Loader2 className="w-4 h-4 animate-spin" />} Solicitar cotización
      </button>
    </form>
  );
}
