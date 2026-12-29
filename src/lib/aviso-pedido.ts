// Pide al servidor que avise por correo a Netpower de un pedido (api/aviso-pedido).
// Nunca lanza ni bloquea: si el aviso falla, la compra del cliente sigue igual.
const CLAVE = "npit_pedido_wompi_v1";

export function avisarPedido(reference: string, email: string): void {
  try {
    // keepalive: la peticion termina aunque el cliente cierre la pestaña.
    void fetch("/api/aviso-pedido", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference, email }),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    /* sin aviso */
  }
}

/** Antes de ir a Wompi: guarda con que correo se hizo el pedido, para avisar al volver. */
export function recordarPedido(reference: string, email: string): void {
  try {
    window.localStorage.setItem(CLAVE, JSON.stringify({ reference, email }));
  } catch {
    /* almacenamiento bloqueado: avisa el evento de Wompi */
  }
}

export function avisarPagoConfirmado(reference: string): void {
  try {
    const p = JSON.parse(window.localStorage.getItem(CLAVE) || "null");
    if (p?.reference !== reference) return;
    window.localStorage.removeItem(CLAVE);
    avisarPedido(reference, p.email);
  } catch {
    /* sin aviso */
  }
}
