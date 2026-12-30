import { describe, expect, it } from "vitest";
import { armarVenta } from "../../servicios/wompi-estado/lib/venta-ga4.js";

const ahora = Date.parse("2026-12-30T17:00:00Z");
const venta = {
  referencia: "NP-AB23", canal_venta: "whatsapp", origen: "Pauta Google Ads", valor: "10000000",
  cuando: "2026-12-30T16:00:00Z", cid: "11.22", sid: "1798647000",
};

describe("armarVenta", () => {
  it("une la venta a la visita y lleva valor y origen", () => {
    const m = armarVenta(venta, ahora);
    expect(m.client_id).toBe("11.22");
    expect(m.timestamp_micros).toBe(Date.parse(venta.cuando) * 1000);
    expect(m.events[0]).toMatchObject({
      name: "purchase",
      params: { transaction_id: "NP-AB23", value: 10000000, currency: "COP", origen_venta: "Pauta Google Ads", session_id: "1798647000" },
    });
  });
  it("sin visita usa un id fijo por venta, y no fecha ventas de hace mas de 72 horas", () => {
    const a = armarVenta({ ...venta, cid: null, sid: null, cuando: "2026-12-20T16:00:00Z" }, ahora);
    const b = armarVenta({ ...venta, cid: "" }, ahora);
    expect(a.client_id).toMatch(/^\d+\.\d+$/);
    expect(a.client_id).toBe(b.client_id);
    expect(a.timestamp_micros).toBeUndefined();
    expect(a.events[0].params.session_id).toBeUndefined();
  });
});
