// Textos de los correos al cliente. Reciben los datos que entrega la base
// (correo_tomar) y devuelven asunto, texto y HTML. Nada de lo que escribio el
// cliente entra sin escapar.
const HORARIO = "lunes a viernes de 8:00 a.m. a 6:00 p.m. y sábados de 9:00 a.m. a 1:00 p.m.";  // el mismo de src/data/empresa.json
const WHATSAPP = "302 010 5169";

const limpiar = (v, max = 200) => String(v ?? "").replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, " ").trim().slice(0, max);
const escapar = (v) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const pesos = (v) => `$${Math.round(Number(v) || 0).toString().replace(/\B(?=(\d{3})+$)/g, ".")}`;

function envio(p) {
  if (p.digital) return "Entrega digital, por correo";
  if (["por_cotizar", "por_cobrar"].includes(p.envio_estado)) return "Por acordar, no está incluido en el total";
  if (p.envio_estado === "gratis") return "Gratis";
  return Number(p.envio_costo) > 0 ? pesos(p.envio_costo) : "";
}

export function armarCorreo(p) {
  const confirmado = p.tipo === "confirmado";
  const ref = limpiar(p.referencia, 100);
  const nombre = limpiar(p.nombre, 20);
  const items = (p.items || []).map((i) => `${Math.max(1, Math.floor(Number(i.cantidad)) || 1)} x ${limpiar(i.nombre)}`);
  const cuentas = [["Envío", envio(p)], ["Total", `${pesos(p.total)} (IVA incluido)`]].filter(([, v]) => v);
  const envioAparte = !p.digital && ["por_cotizar", "por_cobrar"].includes(p.envio_estado);

  // Cada bloque es un parrafo, o un titulo con su lista.
  const antes = confirmado
    ? [`Ya verificamos tu pago y tenemos tus productos: tu pedido ${ref} está confirmado.`]
    : [`Recibimos tu pedido ${ref}. Gracias por comprar en Netpower IT.`];

  const despues = [];
  if (confirmado) {
    const entrega = p.digital
      ? []
      : [
          limpiar(p.recibe, 120) && `Recibe: ${limpiar(p.recibe, 120)}`,
          [p.direccion, p.ciudad, p.departamento].map((x) => limpiar(x)).filter(Boolean).join(", "),
        ].filter(Boolean);
    if (entrega.length) despues.push({ titulo: "Datos de entrega", lista: entrega });
    if (p.digital) despues.push("Ahora preparamos la entrega, que te llega por correo electrónico.");
    else if (envioAparte) despues.push("Antes de despachar te escribimos para acordar el valor del envío.");
    else despues.push("Ahora preparamos el despacho.");
    if (entrega.length) despues.push("Si algún dato de entrega está mal, avísanos cuanto antes.");
  } else {
    despues.push({
      titulo: "Qué sigue",
      lista: [
        "Revisamos el pago y la disponibilidad de los productos.",
        "Te confirmamos el pedido por correo o por WhatsApp.",
        p.digital ? "Te entregamos el producto por correo." : "Preparamos el despacho.",
      ],
      numerada: true,
    });
    despues.push("Este mensaje confirma que recibimos el pedido, todavía no el pago.");
    despues.push(`Atendemos de ${HORARIO} Si compraste fuera de ese horario, lo revisamos apenas abramos.`);
  }
  despues.push(`¿Tienes dudas? Responde este correo o escríbenos por WhatsApp al ${WHATSAPP}.`);

  const saludo = nombre ? `Hola, ${nombre}:` : "Hola:";
  const lineas = (b) =>
    typeof b === "string" ? b : [`${b.titulo}:`, ...b.lista.map((l, i) => `${b.numerada ? `${i + 1}.` : "-"} ${l}`)].join("\n");
  const text = [
    saludo,
    ...antes,
    lineas({ titulo: "Tu pedido", lista: [...items, ...cuentas.map(([k, v]) => `${k}: ${v}`)] }),
    ...despues.map(lineas),
    "Netpower IT\nnetpowerit.co",
  ].join("\n\n");

  const parrafo = (t) => `<p style="margin:0 0 16px">${escapar(t)}</p>`;
  const bloque = (b) =>
    typeof b === "string"
      ? parrafo(b)
      : `<p style="margin:0 0 6px;font-weight:bold">${escapar(b.titulo)}</p>` +
        (b.numerada
          ? `<ol style="margin:0 0 16px;padding-left:20px">${b.lista.map((l) => `<li>${escapar(l)}</li>`).join("")}</ol>`
          : `<p style="margin:0 0 16px">${b.lista.map(escapar).join("<br>")}</p>`);
  const fila = (a, b, fuerte) =>
    `<tr><td style="padding:8px 0;border-top:1px solid #dde3e6${fuerte ? ";font-weight:bold" : ""}">${escapar(a)}</td>` +
    `<td align="right" style="padding:8px 0 8px 12px;border-top:1px solid #dde3e6${fuerte ? ";font-weight:bold" : ""}">${escapar(b)}</td></tr>`;
  const html =
    `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>` +
    `<body style="margin:0;background:#f3f6f7"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-top:4px solid #04a996">` +
    `<tr><td style="padding:28px 24px;font:16px/1.5 Arial,Helvetica,sans-serif;color:#1d2b30">` +
    `<p style="margin:0 0 20px;font-size:18px;font-weight:bold">Netpower IT</p>` +
    parrafo(saludo) +
    antes.map(parrafo).join("") +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;font-size:15px">` +
    items.map((l) => `<tr><td colspan="2" style="padding:8px 0;border-top:1px solid #dde3e6">${escapar(l)}</td></tr>`).join("") +
    cuentas.map(([k, v]) => fila(k, v, k === "Total")).join("") +
    `</table>` +
    despues.map(bloque).join("") +
    `<p style="margin:0">Netpower IT<br><a href="https://netpowerit.co" style="color:#037a6d">netpowerit.co</a></p>` +
    `</td></tr></table></td></tr></table></body></html>`;

  return { subject: `${confirmado ? "Confirmamos" : "Recibimos"} tu pedido ${ref}`, text, html };
}
