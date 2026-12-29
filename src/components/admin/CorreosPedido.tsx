// Correos al cliente de un pedido: el acuse automatico y la confirmacion a mano.
// La base decide si se puede enviar y a quien; aqui solo se pide y se muestra.
import { useCallback, useEffect, useState } from "react";
import { Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

type Tipo = "recibido" | "confirmado";
type Correo = { tipo: Tipo; estado: string; para: string; actualizado: string };
type Pedido = { id: string; status: string; customer_email: string };

const MOTIVOS: Record<string, string> = {
  apagado: "Los correos al cliente todavía no están activados.",
  correo_invalido: "El correo del cliente está mal escrito. Escríbele por WhatsApp.",
  sin_pago: "Primero cambia el estado del pedido a Pagado.",
  cancelado: "El pedido está cancelado o su pago fue rechazado.",
  ya_estaba: "Este correo ya se había enviado o va en camino.",
  no_existe: "Este pedido ya no existe.",
};

const EN_CAMINO = ["pendiente", "enviando"];
/** Pasado este tiempo sin respuesta, la base deja repetirlo. */
const SIN_RESPUESTA = 3 * 60 * 1000;

const fecha = (f: string) => new Date(f).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });

export default function CorreosPedido({ pedido }: { pedido: Pedido }) {
  const [correos, setCorreos] = useState<Correo[] | null>(null);
  const [preguntar, setPreguntar] = useState(false);
  const [enviando, setEnviando] = useState<Tipo | null>(null);
  const [aviso, setAviso] = useState("");

  const cargar = useCallback(async () => {
    const { data, error } = await supabase
      .from("correos_pedido" as never)
      .select("tipo, estado, para, actualizado")
      .eq("order_id", pedido.id);
    if (error) {
      console.error("Correos del pedido:", error);
      setAviso("No se pudieron consultar los correos de este pedido.");
      return null;
    }
    const filas = data as unknown as Correo[];
    setCorreos(filas);
    return filas;
  }, [pedido.id]);

  useEffect(() => {
    setCorreos(null);
    setPreguntar(false);
    setAviso("");
    cargar();
  }, [cargar]);

  const enviar = async (tipo: Tipo) => {
    setEnviando(tipo);
    setAviso("");
    try {
      const { data, error } = await supabase.rpc(
        "enviar_correo_pedido" as never,
        { _order_id: pedido.id, _tipo: tipo } as never,
      );
      if (error) throw error;
      if ((data as unknown as string) !== "pendiente") {
        setAviso(MOTIVOS[data as unknown as string] ?? "No se pudo enviar el correo.");
        await cargar();
        return;
      }
      // El envío tarda unos segundos: se espera el resultado para no dar por
      // enviado algo que falló.
      for (let i = 0; i < 15; i++) {
        await new Promise((r) => setTimeout(r, 2000));
        const estado = (await cargar())?.find((c) => c.tipo === tipo)?.estado;
        if (estado && !EN_CAMINO.includes(estado)) return;
      }
      setAviso("El correo sigue en camino. Vuelve a abrir el pedido en unos minutos para ver si salió.");
    } catch (e) {
      console.error("Correo del pedido:", e);
      setAviso("No se pudo enviar el correo. Intenta de nuevo.");
    } finally {
      setEnviando(null);
      setPreguntar(false);
    }
  };

  const linea = (tipo: Tipo) => {
    const c = correos?.find((x) => x.tipo === tipo);
    const colgado = !!c && EN_CAMINO.includes(c.estado) && Date.now() - new Date(c.actualizado).getTime() > SIN_RESPUESTA;
    return { c, colgado, repetir: !!c && (colgado || ["fallo", "omitido"].includes(c.estado)) };
  };
  const texto = ({ c, colgado }: ReturnType<typeof linea>, vacio: string) =>
    !c ? vacio
    : c.estado === "enviado" ? `Enviado el ${fecha(c.actualizado)}`
    : c.estado === "omitido" ? "No se envió: hubo demasiados pedidos seguidos"
    : c.estado === "fallo" ? "No salió"
    : colgado ? "Sin respuesta, no se sabe si salió"
    : "Enviando…";

  const acuse = linea("recibido");
  const confirmacion = linea("confirmado");
  const pagado = ["completed", "paid"].includes(pedido.status);
  const cerrado = ["cancelled", "failed"].includes(pedido.status);

  return (
    <section aria-label="Correos al cliente" className="border border-border rounded-xl p-4 mb-4 text-sm space-y-2">
      <h4 className="font-semibold flex items-center gap-2"><Mail className="w-4 h-4 text-primary" aria-hidden="true" /> Correos al cliente</h4>
      {correos === null ? (
        !aviso && <p className="text-muted-foreground">Cargando…</p>
      ) : (
        <>
          <p className="flex flex-wrap items-center gap-x-2">
            <span>“Recibimos tu pedido”:</span>
            <span className="text-muted-foreground">{texto(acuse, "No se ha enviado")}</span>
            {acuse.repetir && !cerrado && (
              <Button size="sm" variant="link" className="h-auto p-0" disabled={!!enviando} onClick={() => enviar("recibido")}>Enviar de nuevo</Button>
            )}
          </p>
          <p className="flex flex-wrap items-center gap-x-2">
            <span>“Confirmamos tu pedido”:</span>
            <span className="text-muted-foreground">{texto(confirmacion, "No se ha enviado")}</span>
          </p>
          {(!confirmacion.c || confirmacion.repetir) && !cerrado && (
            !pagado ? (
              <p className="text-muted-foreground">Para confirmarlo por correo, revisa el pago y cambia el estado a Pagado.</p>
            ) : preguntar ? (
              <div className="rounded-lg bg-muted/50 p-3 space-y-3">
                <p>
                  Le dirá a <strong className="break-all">{pedido.customer_email}</strong> que ya verificaste el pago, que
                  tienes los productos y que preparas la entrega.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" disabled={!!enviando} onClick={() => enviar("confirmado")}>
                    {enviando === "confirmado" && <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />}
                    {enviando === "confirmado" ? "Enviando…" : "Enviar confirmación"}
                  </Button>
                  <Button size="sm" variant="outline" disabled={!!enviando} onClick={() => setPreguntar(false)}>Cancelar</Button>
                </div>
              </div>
            ) : (
              <Button size="sm" disabled={!!enviando} onClick={() => { setAviso(""); setPreguntar(true); }}>
                {confirmacion.repetir ? "Confirmar de nuevo" : "Confirmar pedido"}
              </Button>
            )
          )}
        </>
      )}
      <p role="status" className="text-destructive empty:hidden">{aviso}</p>
    </section>
  );
}
