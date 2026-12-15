import { Building2, MapPin, Phone, Mail, Clock, FileText } from "lucide-react";
import EMPRESA from "@/data/empresa.json";

/**
 * Bloque "Datos de la empresa" para inicio, contacto y nosotros.
 *
 * Por que existe: un comprador de UPS o servidores revisa quien vende antes de
 * escribir, y Google tambien. Hasta el 15 dic 2026 el NIT solo aparecia en las
 * paginas legales y /contacto y /nosotros tenian unas 20 palabras en el HTML.
 * Los datos salen de src/data/empresa.json, que tambien usa
 * scripts/prerender.mjs, asi la app y el HTML estatico no se separan.
 */
export default function EmpresaDatos({ titulo = "Datos de la empresa", className = "" }: { titulo?: string; className?: string }) {
  const filas = [
    { icon: Building2, label: "Razón social", value: EMPRESA.razonSocial },
    { icon: FileText, label: "NIT", value: EMPRESA.nit },
    { icon: MapPin, label: "Dirección", value: `${EMPRESA.direccion}, ${EMPRESA.ciudad}, ${EMPRESA.pais}`, href: EMPRESA.mapa, externo: true },
    { icon: Phone, label: "Teléfono y WhatsApp", value: EMPRESA.telefono, href: `tel:${EMPRESA.telefonoE164}` },
    { icon: Mail, label: "Correo", value: EMPRESA.email, href: `mailto:${EMPRESA.email}` },
    { icon: Clock, label: "Horario", value: EMPRESA.horario },
  ];
  const clientes = (EMPRESA.clientes as string[]).filter(Boolean);

  return (
    <section className={className} aria-labelledby="empresa-datos-titulo">
      <h2 id="empresa-datos-titulo" className="text-xl md:text-2xl font-extrabold text-foreground mb-3">{titulo}</h2>
      <p className="text-sm text-muted-foreground leading-relaxed mb-5 max-w-3xl">
        {EMPRESA.razonSocial} es una empresa colombiana con oficina en {EMPRESA.ciudad}. Vendemos UPS, baterías, servidores,
        infraestructura de red, licencias y energía solar a empresas de todo el país, con factura electrónica a nombre de la
        sociedad y garantía de fabricante. Puede verificar nuestros datos antes de comprar o cotizar.
      </p>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filas.map((f) => (
          <div key={f.label} className="flex items-start gap-3 p-4 rounded-xl bg-card border border-border">
            <f.icon className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <dt className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{f.label}</dt>
              <dd className="font-semibold text-card-foreground text-sm">
                {f.href ? (
                  <a
                    href={f.href}
                    className="hover:text-primary transition"
                    {...(f.externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    {f.value}
                  </a>
                ) : (
                  f.value
                )}
              </dd>
            </div>
          </div>
        ))}
      </dl>
      {clientes.length > 0 && (
        <div className="mt-6">
          <h3 className="font-bold text-foreground mb-2">Empresas que han comprado con nosotros</h3>
          <ul className="flex flex-wrap gap-2">
            {clientes.map((c) => (
              <li key={c} className="text-sm px-3 py-1 rounded-full bg-accent text-foreground">{c}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
