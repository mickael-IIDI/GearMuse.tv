import { describe, expect, it } from "vitest";
import { decode, encode } from "@/server/cache";

describe("cache du catalogue", () => {
  it("restitue les dates, y compris imbriquées", () => {
    const d = new Date("2026-11-10T13:38:13.000Z");
    const v = { publishedAt: d, evidence: [{ occurredAt: d, title: "x" }], nothing: null, text: d.toISOString() };
    const out = decode<typeof v>(encode(v));
    expect(out).toEqual(v);
    expect(out.publishedAt).toBeInstanceOf(Date);
    expect(typeof out.text).toBe("string");
  });

  it("restitue les valeurs absentes", () => {
    expect(decode(encode(null))).toBeNull();
    expect(decode(encode(undefined))).toBeUndefined();
    expect(decode(encode([]))).toEqual([]);
  });
});
