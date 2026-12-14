import { describe, expect, it } from "vitest";
import fixture from "../fixtures/radar-reference-sanitized.json";
import reference from "../data/radar-reference.json";
import { findMatches, identityWarnings, readReference } from "../lib/identity";

describe("identity reference", () => {
  it("validates the full bundled snapshot", () => {
    const ref = readReference(reference, Date.parse("2026-12-13T00:00:00Z"));
    expect(ref.status).toBe("available");
    if (ref.status === "available") expect(ref.data.assets).toHaveLength(1005);
  });
  it("uses real sanitized reference data for exact, case-insensitive and normalized-name matches", () => {
    const ref = readReference(fixture, Date.parse("2026-12-13T00:00:00Z"));
    expect(ref.status).toBe("available");
    if (ref.status !== "available") throw new Error("fixture invalid");
    const asset = ref.data.assets[0];
    expect(findMatches(ref.data, asset.ticker, "")[0].reasons).toContain(
      "Exact ticker",
    );
    expect(
      findMatches(ref.data, asset.ticker.toLowerCase(), "")[0].reasons,
    ).toContain("Case-insensitive ticker");
    expect(
      findMatches(ref.data, "", ` ${asset.fullName.toLowerCase()} `)[0].reasons,
    ).toContain("Normalized name");
    expect(findMatches(ref.data, "", "")).toEqual([]);
  });
  it("reports missing, invalid and stale datasets", () => {
    expect(readReference(null, Date.now()).status).toBe("missing");
    expect(readReference({}, Date.now()).status).toBe("invalid");
    expect(
      readReference(fixture, Date.parse("2027-02-01T00:00:00Z")).status,
    ).toBe("stale");
  });
  it("warns about basic mixed-script and invisible characters", () => {
    expect(identityWarnings("AА")).toContain(
      "Mixed Latin, Cyrillic or Greek scripts detected.",
    );
    expect(identityWarnings("A\u200bB")).toContain(
      "Invisible or formatting characters detected.",
    );
    expect(identityWarnings("ABC")).toEqual([]);
  });
});
