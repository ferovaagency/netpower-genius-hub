import { describe, expect, it } from "vitest";
import { leerIdsGa } from "@/lib/ga-ids";

describe("leerIdsGa", () => {
  it("lee el formato GS1 y el GS2", () => {
    expect(leerIdsGa("_ga=GA1.1.1234567890.1798000000; _ga_MWRV7ZNCB9=GS1.1.1798647000.3.1.1798647100.0.0.0"))
      .toEqual({ ga_cid: "1234567890.1798000000", ga_sid: "1798647000" });
    expect(leerIdsGa("x=1; _ga_MWRV7ZNCB9=GS2.1.s1798647000$o3$g1$t1798647100$j60; _ga=GA1.1.55.66"))
      .toEqual({ ga_cid: "55.66", ga_sid: "1798647000" });
  });
  it("no confunde otra propiedad ni inventa datos", () => {
    expect(leerIdsGa("_ga_QG2G6QB9TE=GS1.1.1798647000.3.1; otra_ga=GA1.1.1.2")).toEqual({});
    expect(leerIdsGa("")).toEqual({});
  });
});
