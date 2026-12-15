import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Mail, Phone, MapPin, Clock, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import DataConsentCheckbox from "@/components/DataConsentCheckbox";
import EmpresaDatos from "@/components/EmpresaDatos";
import { trackCotizacionEnviada } from "@/lib/analytics";
import { getAttributionForDetails, hasClickId, getCanal } from "@/lib/attribution";

export default function ContactPage() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", nit_cedula: "", email: "", phone: "", city: "", message: "" });
  // Antispam. `empresaWeb` es un honeypot: invisible para personas, los bots lo llenan.
  const [empresaWeb, setEmpresaWeb] = useState("");
  // Marca de montaje: un envio en menos de 1,5 s no lo hace una persona escribiendo.
  const montadoEn = useRef<number>(Date.now());
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [consent, setConsent] = useState(false);

  const schema = z.object({
    name: z.string().trim().min(2, "Nombre requerido").max(100),
    nit_cedula: z.string().trim().min(5, "NIT o cédula requerido").max(40),
    email: z.string().trim().email("Email inválido").max(255),
    phone: z.string().trim().min(7, "Teléfono inválido").max(30),
    city: z.string().trim().min(2, "Ciudad requerida").max(80),
    message: z.string().trim().min(5, "Mensaje requerido").max(1500),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Honeypot lleno: es un bot. Exito falso para que no reintente, sin insertar.
    if (empresaWeb.trim() !== "") {
      setSent(true);
      return;
    }
    // Envio muy rapido: NO se descarta, porque el autocompletado del navegador
    // rellena en menos de un segundo y perderiamos un lead real. Se marca.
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
    setLoading(true);
    const atribucion = getAttributionForDetails();
    const { error } = await supabase.from("quote_requests").insert({
      details: { atribucion, canal: getCanal(), sospecha_bot: sospechaBot },
      source: "contact_form",
      customer_name: parsed.data.name,
      customer_email: parsed.data.email,
      customer_phone: parsed.data.phone,
      city: parsed.data.city,
      nit_cedula: parsed.data.nit_cedula,
      subject: "Mensaje desde formulario de contacto",
      message: parsed.data.message,
      status: "new",
    });
    if (!error) {
      supabase.functions.invoke("brevo-sync-contact", {
        body: {
          email: parsed.data.email,
          name: parsed.data.name,
          phone: parsed.data.phone,
          city: parsed.data.city,
          nit_cedula: parsed.data.nit_cedula,
          project: parsed.data.message,
          source: "contact_form",
        },
      }).catch((err) => console.error("Brevo sync failed:", err));
    }
    setLoading(false);
    if (error) {
      toast({ title: "Error al enviar", description: error.message, variant: "destructive" });
      return;
    }
    // Conversion principal. Va aqui, despues del return por error:
    // solo se emite cuando la fila entro de verdad en quote_requests.
    trackCotizacionEnviada({
      lead_source: "contact_form",
      utm_source: atribucion.utm_source,
      utm_medium: atribucion.utm_medium,
      utm_campaign: atribucion.utm_campaign,
      tiene_gclid: hasClickId(),
    });
    setSent(true);
    setForm({ name: "", nit_cedula: "", email: "", phone: "", city: "", message: "" });
    setConsent(false);
    toast({ title: "✅ Mensaje enviado", description: "Te contactaremos en menos de 1 hora hábil." });
  };

  return (
    <>
      <Helmet>
        <title>Contacto | Netpower IT — Tecnología TIC en Bogotá Colombia</title>
        <meta name="description" content="Contáctenos para cotizar computadores, servidores y equipos de red para su empresa en Colombia. Asesoría especializada TIC." />
        <link rel="canonical" href="https://netpowerit.co/contacto" />
        <meta property="og:title" content="Contacto — Netpower IT Colombia" />
        <meta property="og:description" content="Cotiza UPS, servidores, redes y cómputo empresarial con asesoría especializada en Colombia." />
        <meta property="og:url" content="https://netpowerit.co/contacto" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ContactPage",
          "@id": "https://netpowerit.co/contacto#page",
          "name": "Contacto — Netpower IT",
          "url": "https://netpowerit.co/contacto",
          "description": "Contáctenos para asesoría en tecnología TIC para empresas en Colombia",
          "mainEntity": { "@id": "https://netpowerit.co/#organization" },
          "breadcrumb": {
            "@type": "BreadcrumbList",
            "itemListElement": [
              {"@type":"ListItem","position":1,"name":"Inicio","item":"https://netpowerit.co"},
              {"@type":"ListItem","position":2,"name":"Contacto","item":"https://netpowerit.co/contacto"}
            ]
          }
        })}</script>
      </Helmet>

      <div className="container mx-auto px-4 py-12">
        <nav className="flex items-center gap-2 text-xs text-muted-foreground mb-6">
          <Link to="/" className="hover:text-primary transition">Inicio</Link>
          <span>/</span>
          <span className="text-foreground font-medium">Contacto</span>
        </nav>

        <h1 className="text-2xl md:text-3xl font-extrabold text-foreground mb-3">Contacto</h1>
        <p className="text-muted-foreground leading-relaxed mb-8 max-w-3xl">
          Escríbanos para cotizar UPS, servidores, equipos de red, licencias o energía solar para su empresa. Puede usar el
          formulario, WhatsApp o correo; respondemos en menos de 1 hora hábil. Atendemos en nuestra oficina de NorthPoint, en
          el norte de Bogotá, y despachamos a toda Colombia.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="space-y-6">
            {[
              { icon: Mail, label: "Email", value: "aosorio@netpowerit.co", href: "mailto:aosorio@netpowerit.co" },
              { icon: Phone, label: "Teléfono / WhatsApp", value: "+57 350 460 9431", href: "tel:+573504609431" },
              { icon: MapPin, label: "Ubicación", value: "AK 7 #156-80, NorthPoint Torre 2, Oficina 1004, Bogotá", href: "https://maps.google.com/?q=AK+7+%23156-80+NorthPoint+Torre+2+Bogota" },
              { icon: Clock, label: "Horario", value: "Lun-Vie 8am-6pm | Sáb 9am-1pm", href: undefined },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-4 p-5 bg-card rounded-xl border border-border shadow-card">
                <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{item.label}</p>
                  {item.href ? (
                    <a href={item.href} target={item.label === "Ubicación" ? "_blank" : undefined} rel={item.label === "Ubicación" ? "noopener noreferrer" : undefined} className="font-semibold text-card-foreground hover:text-primary transition">{item.value}</a>
                  ) : (
                    <p className="font-semibold text-card-foreground">{item.value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="bg-card rounded-xl border border-border shadow-card p-6 space-y-4">
            {/* Honeypot: fuera de pantalla, sin tabIndex y sin autocompletado. */}
            <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
              <label htmlFor="contact-empresa-web">No completar</label>
              <input id="contact-empresa-web" name="empresa_web" type="text" tabIndex={-1}
                autoComplete="off" value={empresaWeb} onChange={e => setEmpresaWeb(e.target.value)} />
            </div>
            <h2 className="font-bold text-foreground mb-2">Envíanos un mensaje</h2>
            {sent && (
              <div className="rounded-lg bg-success/10 border border-success/30 px-4 py-3 text-sm text-success font-medium">
                ✅ Mensaje recibido. Te responderemos en menos de 1 hora hábil.
              </div>
            )}
            {[
              { id: "name", label: "Nombre", type: "text", placeholder: "Tu nombre completo" },
              { id: "nit_cedula", label: "NIT o Cédula", type: "text", placeholder: "900123456-7 / 1023456789" },
              { id: "email", label: "Email", type: "email", placeholder: "tu@email.com" },
              { id: "phone", label: "Teléfono", type: "tel", placeholder: "+57 350 460 9431" },
              { id: "city", label: "Ciudad", type: "text", placeholder: "Bogotá" },
            ].map(f => (
              <div key={f.id}>
                <label htmlFor={`contact-${f.id}`} className="text-sm font-medium text-foreground mb-1 block">{f.label}</label>
                <input
                  id={`contact-${f.id}`}
                  type={f.type}
                  required
                  value={(form as any)[f.id]}
                  onChange={e => setForm(p => ({ ...p, [f.id]: e.target.value }))}
                  placeholder={f.placeholder}
                  className="w-full h-10 px-4 rounded-lg border border-border bg-muted/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                />
              </div>
            ))}
            <div>
              <label htmlFor="contact-message" className="text-sm font-medium text-foreground mb-1 block">Mensaje</label>
              <textarea
                id="contact-message"
                required
                value={form.message}
                onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                placeholder="¿En qué podemos ayudarte?"
                rows={4}
                className="w-full px-4 py-3 rounded-lg border border-border bg-muted/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition resize-none"
              />
            </div>
            <DataConsentCheckbox checked={consent} onChange={setConsent} id="contact-consent" />
            <button
              type="submit"
              disabled={loading || !consent}
              className="w-full h-11 rounded-lg bg-primary text-primary-foreground font-semibold shadow-button hover:opacity-90 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Enviando...</> : "Enviar Mensaje"}
            </button>
          </form>

        </div>

        <EmpresaDatos className="mt-12" />
      </div>
    </>
  );
}
