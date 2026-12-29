// TEMPORAL, solo para la vista previa: mira si el hosting del correo de
// netpowerit.co acepta conexiones SMTP desde Vercel. No recibe parametros, no
// usa claves y no envia nada. Se borra antes de unir a main.
import dns from "node:dns/promises";
import net from "node:net";
import tls from "node:tls";

const D = "netpowerit.co";
const intentar = async (f) => { try { return await f(); } catch (e) { return `${e.code || ""} ${e.message}`.trim(); } };

function smtp(host, port, directo) {
  return new Promise((ok) => {
    const t0 = Date.now();
    const pasos = [];
    let s, buf = "", fase = "saludo", listo = false;
    const fin = (extra) => { if (listo) return; listo = true; clearTimeout(reloj); s?.destroy(); ok({ host, port, ms: Date.now() - t0, pasos, ...extra }); };
    const reloj = setTimeout(() => fin({ error: `sin respuesta en ${fase}` }), 9000);
    const cert = (c) => { const p = c.getPeerCertificate(); pasos.push(`TLS ${c.getProtocol()} valido=${c.authorized} ${c.authorizationError || ""} cn=${p.subject?.CN} san=${(p.subjectaltname || "").slice(0, 200)} vence=${p.valid_to}`); };
    const leer = (d) => {
      buf += d;
      if (!/^\d{3} .*\r\n$/m.test(buf)) return;
      pasos.push(buf.trim().replace(/\r\n/g, " | ").slice(0, 400)); buf = "";
      if (fase === "saludo") { fase = "ehlo"; s.write(`EHLO ${D}\r\n`); }
      else if (fase === "ehlo" && !directo) { fase = "starttls"; s.write("STARTTLS\r\n"); }
      else if (fase === "starttls") { fase = "tls"; s.removeAllListeners("data"); const c = tls.connect({ socket: s, servername: host, rejectUnauthorized: false }, () => { cert(c); s = c; fase = "ehlo2"; c.on("data", leer); c.write(`EHLO ${D}\r\n`); }); c.on("error", (e) => fin({ error: e.message })); }
      else { s.write("QUIT\r\n"); fin({ bien: true }); }
    };
    s = directo ? tls.connect({ host, port, servername: host, rejectUnauthorized: false }, () => cert(s)) : net.connect({ host, port });
    s.on("data", leer); s.on("error", (e) => fin({ error: `${e.code || ""} ${e.message}` }));
  });
}

export async function GET() {
  const r = {};
  r.mx = await intentar(() => dns.resolveMx(D));
  r.ns = await intentar(() => dns.resolveNs(D));
  r.a = await intentar(() => dns.resolve4(D));
  r.txt = await intentar(async () => (await dns.resolveTxt(D)).map((x) => x.join("")));
  r.dmarc = await intentar(async () => (await dns.resolveTxt(`_dmarc.${D}`)).map((x) => x.join("")));
  for (const sel of ["default", "x", "mail", "dkim", "google"]) r[`dkim_${sel}`] = await intentar(async () => (await dns.resolveTxt(`${sel}._domainkey.${D}`)).map((x) => x.join("").slice(0, 80)));
  for (const h of ["mail", "webmail", "cpanel", "autodiscover", "smtp", "ftp"]) {
    r[`cname_${h}`] = await intentar(() => dns.resolveCname(`${h}.${D}`));
    r[`a_${h}`] = await intentar(() => dns.resolve4(`${h}.${D}`));
  }
  const ips = new Set([r.a_mail, r.a_cpanel, r.a_webmail, r.a_ftp].filter(Array.isArray).flat());
  r.ptr = {};
  for (const ip of ips) r.ptr[ip] = await intentar(() => dns.reverse(ip));
  const hosts = new Set([`mail.${D}`, ...Object.values(r.ptr).filter(Array.isArray).flat()]);
  if (Array.isArray(r.mx) && r.mx[0]) hosts.add(r.mx[0].exchange);
  r.smtp = await Promise.all([...hosts].slice(0, 4).flatMap((h) => [smtp(h, 465, true), smtp(h, 587, false)]));
  return new Response(JSON.stringify(r, null, 1), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
