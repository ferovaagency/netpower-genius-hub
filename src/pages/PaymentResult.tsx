import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  trackCompraCompletada,
  leerCompraPendiente,
  limpiarCompraPendiente,
} from "@/lib/analytics";

type Status = "loading" | "success" | "pending" | "confirming" | "error";

// Respuestas de Wompi que si dicen que el pago no paso.
const RECHAZADO = new Set(["DECLINED", "VOIDED", "ERROR"]);

/** Consulta con la llave privada, en el servidor. Vacio si no se pudo saber. */
async function estadoEnWompi(reference: string, id: string): Promise<string> {
  try {
    const r = await fetch(`/api/wompi-estado?${new URLSearchParams({ reference, id })}`);
    return r.ok ? ((await r.json()).status ?? "") : "";
  } catch {
    return "";
  }
}

/**
 * Correo "recibimos tu pedido" para quien vuelve de Wompi. La base lo manda una
 * sola vez y solo al correo del pedido. Si falla, la compra sigue igual.
 */
async function pedirAcuse(reference: string) {
  try {
    await supabase.rpc("pedir_acuse" as never, { _reference: reference } as never);
  } catch (e) {
    console.error("Acuse del pedido:", e);
  }
}

export default function PaymentResult() {
  const [params] = useSearchParams();
  const orderId = params.get("order") || "—";
  const wompiTxId = params.get("id"); // present when Wompi redirects back
  const explicitStatus = params.get("status"); // 'pending' for manual transfers

  const [status, setStatus] = useState<Status>(
    wompiTxId ? "loading" : (explicitStatus === "pending" ? "pending" : "loading")
  );

  // Emite la compra cuando —y solo cuando— el pago quedo confirmado.
  // Es idempotente por referencia dentro de trackCompraCompletada, asi que
  // recargar esta pagina o volver con el boton atras no duplica el ingreso.
  const emitirCompra = (referencia: string) => {
    if (!referencia || referencia === "—") return;
    const pendiente = leerCompraPendiente(referencia);
    trackCompraCompletada({
      transaction_id: referencia,
      // Si el comprador volvio desde otro dispositivo o borro el
      // almacenamiento, se emite sin valor antes que no emitir nada.
      value: pendiente?.value,
      currency: "COP",
      payment_method: pendiente?.payment_method ?? "wompi",
      item_count: pendiente?.item_count,
      items: pendiente?.items,
    });
    limpiarCompraPendiente();
  };

  useEffect(() => {
    let cancelled = false;

    const verify = async () => {
      // Manual transfer flow → already explicit
      if (!wompiTxId && explicitStatus === "pending") {
        setStatus("pending");
        return;
      }

      // Wompi flow → verify against Wompi via edge function (NEVER trust URL alone)
      if (wompiTxId) {
        try {
          // Un pedido ya confirmado no se vuelve a verificar: si se despacho, la
          // verificacion lo devolveria a "completed" en Pedidos.
          const { data: filas } = await supabase.rpc("get_order_status_by_reference", { _reference: orderId });
          if (cancelled) return;
          const actual = Array.isArray(filas) && filas.length ? (filas[0] as { status: string }).status : "";
          if (["completed", "paid", "shipped", "delivered"].includes(actual)) { void pedirAcuse(orderId); emitirCompra(orderId); setStatus("success"); return; }

          const { data } = await supabase.functions.invoke("verify-wompi-transaction", {
            body: { transactionId: wompiTxId, reference: orderId },
          });
          let resultado: string = data?.status ?? "";
          if (!["APPROVED", "PENDING"].includes(resultado) && !RECHAZADO.has(resultado))
            resultado = await estadoEnWompi(orderId, wompiTxId);
          if (cancelled) return;
          if (!RECHAZADO.has(resultado)) void pedirAcuse(orderId);

          if (resultado === "APPROVED") { emitirCompra(orderId); setStatus("success"); }
          else if (RECHAZADO.has(resultado)) setStatus("error");
          // No saber no es un rechazo: decirle "no se confirmo, reintenta" a
          // alguien que ya pago lo lleva a pagar dos veces.
          else setStatus("confirming");
        } catch (e) {
          console.error("Wompi verification failed:", e);
          if (!cancelled) setStatus("confirming");
        }
        return;
      }

      // No tx id and no explicit pending → check the order in DB as a fallback
      if (orderId && orderId !== "—") {
        const { data } = await supabase.rpc("get_order_status_by_reference", { _reference: orderId });
        const row = Array.isArray(data) && data.length ? data[0] as { status: string } : null;
        if (cancelled) return;
        if (row?.status === "completed") { emitirCompra(orderId); setStatus("success"); }
        else if (row?.status === "pending_verification" || row?.status === "pending") setStatus("pending");
        else setStatus("error");
      } else {
        setStatus("error");
      }
    };

    verify();
    return () => { cancelled = true; };
  }, [wompiTxId, orderId, explicitStatus]);

  return (
    <>
      <Helmet>
        <title>Resultado del Pago | Netpower IT</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="container mx-auto px-4 py-16 max-w-xl">
        <div className="bg-card rounded-2xl border border-border shadow-card p-8">
          {status === "loading" && (
            <div className="text-center space-y-4 py-8">
              <h1 className="sr-only">Verificando pago</h1>
              <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto" aria-hidden="true" />
              <p className="text-muted-foreground" role="status">Verificando tu pago…</p>
            </div>
          )}

          {status === "success" && (
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10 text-success" />
              </div>
              <h1 className="text-2xl font-bold text-foreground">¡Pago confirmado!</h1>
              <p className="text-muted-foreground">Tu pedido fue procesado con éxito.</p>
              <p className="text-3xl font-bold text-primary font-mono">{orderId}</p>
              <Link to="/" className="inline-block bg-primary text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition">
                Volver al inicio
              </Link>
            </div>
          )}

          {status === "pending" && (
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-secondary/15 rounded-full flex items-center justify-center mx-auto">
                <span className="text-4xl">⏳</span>
              </div>
              <h1 className="text-2xl font-bold text-foreground">¡Pedido recibido!</h1>
              <p className="text-muted-foreground">Tu número de pedido es:</p>
              <p className="text-3xl font-bold text-primary font-mono">{orderId}</p>
              <div className="bg-secondary/10 border border-secondary/30 rounded-xl p-4 text-sm text-foreground text-left">
                <p className="font-semibold mb-2">¿Qué sigue?</p>
                <ol className="space-y-1 list-decimal list-inside text-muted-foreground">
                  <li>Revisamos tu comprobante de pago</li>
                  <li>Te confirmamos por WhatsApp en máx. 2 horas hábiles</li>
                  <li>Procesamos y despachamos tu pedido</li>
                </ol>
              </div>
              <a
                href="https://wa.me/573020105169"
                data-wa-origen="resultado_pago_ok"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-success text-success-foreground px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition"
              >
                Verificar estado por WhatsApp
              </a>
            </div>
          )}

          {status === "confirming" && (
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-secondary/15 rounded-full flex items-center justify-center mx-auto">
                <span className="text-4xl">⏳</span>
              </div>
              <h1 className="text-2xl font-bold text-foreground">Estamos confirmando tu pago</h1>
              <p className="text-muted-foreground">Tu número de pedido es:</p>
              <p className="text-3xl font-bold text-primary font-mono">{orderId}</p>
              <p className="text-muted-foreground">
                Si Wompi te mostró el pago como aprobado, no lo hagas otra vez. Lo verificamos y te
                escribimos por WhatsApp.
              </p>
              <a
                href="https://wa.me/573020105169"
                data-wa-origen="resultado_pago_confirmando"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-success text-success-foreground px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition"
              >
                Escribir por WhatsApp
              </a>
            </div>
          )}

          {status === "error" && (
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
                <AlertCircle className="w-10 h-10 text-destructive" />
              </div>
              <h1 className="text-2xl font-bold text-foreground">No pudimos confirmar tu pago</h1>
              <p className="text-muted-foreground">
                La transacción no fue aprobada o no pudo verificarse. No se confirmó el pedido.
                Si ya pagaste, contáctanos con tu número de referencia.
              </p>
              {orderId !== "—" && <p className="text-lg font-mono text-foreground">{orderId}</p>}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link to="/checkout" className="inline-block bg-primary text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition">
                  Reintentar pago
                </Link>
                <a
                  href="https://wa.me/573020105169"
                  data-wa-origen="resultado_pago_error"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block bg-success text-success-foreground px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition"
                >
                  Contactar por WhatsApp
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
