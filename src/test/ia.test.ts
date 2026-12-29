import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { chatConIA, generarConIA } from "@/lib/ia";

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { functions: { invoke }, auth: { getSession: async () => ({ data: { session: { access_token: "sesion" } } }) } },
}));

const fetchReal = globalThis.fetch;
const responde = (...respuestas: Response[]) => {
  const f = vi.fn(async (..._a: unknown[]) => respuestas.shift()!);
  globalThis.fetch = f as unknown as typeof fetch;
  return f;
};
const r = (cuerpo: string, tipo: string, status = 200) => new Response(cuerpo, { status, headers: { "content-type": tipo } });

describe("IA de la web", () => {
  beforeEach(() => {
    invoke.mockReset();
    invoke.mockImplementation(async () => ({ data: { de: "lovable" }, error: null }));
  });
  afterEach(() => {
    globalThis.fetch = fetchReal;
  });

  it("usa Claude y manda la sesion del administrador", async () => {
    const f = responde(r('{"de":"claude"}', "application/json"));
    expect(await generarConIA("generate-blog-post", { tema: "UPS" })).toEqual({ data: { de: "claude" }, error: null });
    const [url, init] = f.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("/api/ia");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer sesion");
    expect(JSON.parse(String(init.body))).toEqual({ tema: "UPS", accion: "generate-blog-post" });
    expect(invoke).not.toHaveBeenCalled();
  });

  it.each([
    ["sin llave", r('{"error":"SIN_LLAVE"}', "application/json", 503)],
    ["vista previa sin /api", r("<!doctype html>", "text/html")],
  ])("%s, usa la funcion de Lovable", async (_caso, respuesta) => {
    responde(respuesta);
    expect(await generarConIA("generate-description", { productName: "UPS" })).toEqual({ data: { de: "lovable" }, error: null });
    expect(invoke).toHaveBeenCalledWith("generate-description", { body: { productName: "UPS" } });
  });

  it("el chat cae a sales-chat si Claude no responde", async () => {
    const f = responde(r('{"error":"SIN_RESPUESTA"}', "application/json", 503), r("data: [DONE]\n\n", "text/event-stream"));
    expect((await chatConIA({ messages: [], mode: "sales", catalog: "" })).ok).toBe(true);
    expect(String(f.mock.calls[1][0])).toContain("/functions/v1/sales-chat");
  });
});
