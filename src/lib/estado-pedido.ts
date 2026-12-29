// Estados de `orders.status`, en palabras de quien atiende los pedidos.
// "completed" lo pone la verificacion con Wompi; "pending_verification", el
// checkout cuando el cliente sube un comprobante; el resto, el admin.
export const ESTADOS_PEDIDO: Record<string, { label: string; clase: string }> = {
  completed: { label: "Pagado (Wompi)", clase: "bg-blue-100 text-blue-800" },
  pending_verification: { label: "Comprobante por revisar", clase: "bg-orange-100 text-orange-800" },
  pending: { label: "Pago sin confirmar", clase: "bg-yellow-100 text-yellow-800" },
  paid: { label: "Pagado", clase: "bg-blue-100 text-blue-800" },
  shipped: { label: "Enviado", clase: "bg-indigo-100 text-indigo-800" },
  delivered: { label: "Entregado", clase: "bg-green-100 text-green-800" },
  cancelled: { label: "Cancelado", clase: "bg-red-100 text-red-800" },
  failed: { label: "Pago rechazado", clase: "bg-red-100 text-red-800" },
};

export const METODOS_PAGO: Record<string, string> = {
  wompi: "Wompi",
  bancolombia: "Transferencia Bancolombia",
  nequi: "Nequi",
  daviplata: "Daviplata",
  breb: "Bre-b",
};

/** Pagados que todavia no se han enviado. */
export const PAGADO_POR_ENVIAR = new Set(["completed", "paid"]);
/** Los que esperan algo de Netpower: despachar o revisar el comprobante. */
export const POR_ATENDER = new Set(["completed", "paid", "pending_verification"]);
