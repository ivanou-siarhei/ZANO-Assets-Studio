import { describe, expect, it } from "vitest";
import { parse, LosslessNumber } from "lossless-json";
import { createReport, serializeDescriptor } from "../lib/exports";
import { DRAFTS_KEY, readDrafts, writeDrafts } from "../lib/drafts";
import {
  parseProject,
  serializeProject,
  type StudioProject,
} from "../lib/project";

const project: StudioProject = {
  schemaVersion: 1,
  asset: {
    ticker: "TEST",
    fullName: "Test",
    precision: "0",
    maxSupply: "18446744073709551615",
    initialSupply: "9007199254740993",
    metadata: "Hello",
  },
  allocations: [{ id: "a", name: "Team", percentage: "50" }],
  events: [{ id: "b", date: "2026-01-01", kind: "mint", amount: "1" }],
};

describe("descriptor and report export", () => {
  it("writes documented fields and exact uint64 JSON number tokens", () => {
    const text = serializeDescriptor(project);
    const value = parse(text) as Record<string, unknown>;
    expect(Object.keys(value)).toEqual([
      "ticker",
      "full_name",
      "total_max_supply",
      "current_supply",
      "decimal_point",
      "meta_info",
    ]);
    expect(value.total_max_supply).toBeInstanceOf(LosslessNumber);
    expect(String(value.total_max_supply)).toBe("18446744073709551615");
    expect(String(value.current_supply)).toBe("9007199254740993");
    expect(text).toContain('"total_max_supply": 18446744073709551615');
    expect(text).not.toContain('"allocations"');
  });
  it("rejects invalid descriptor input and escapes untrusted report content", () => {
    expect(() =>
      serializeDescriptor({
        ...project,
        asset: { ...project.asset, ticker: "!" },
      }),
    ).toThrow();
    const report = createReport({
      ...project,
      asset: { ...project.asset, metadata: '<img src="https://example.com">' },
    });
    expect(report).not.toContain('<img src="https://example.com">');
    expect(report).toContain("&lt;img");
    expect(report).toContain("4503599627370496");
    expect(report).toContain("hypothetical");
  });
});

describe("local drafts and project validation", () => {
  it("round-trips multiple named drafts and preserves exact amounts", () => {
    const data = new Map<string, string>();
    const storage = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => {
        data.set(key, value);
      },
    };
    writeDrafts(storage, [
      { name: "First", project },
      { name: "Second", project },
    ]);
    expect(readDrafts(storage)).toEqual([
      { name: "First", project },
      { name: "Second", project },
    ]);
    expect(data.has(DRAFTS_KEY)).toBe(true);
  });
  it("rejects invalid persisted data and propagates storage failures", () => {
    expect(() =>
      readDrafts({ getItem: () => '{"version":1,"drafts":[{}]}' }),
    ).toThrow();
    expect(() =>
      writeDrafts(
        {
          setItem: () => {
            throw new Error("quota");
          },
        },
        [{ name: "A", project }],
      ),
    ).toThrow("quota");
  });
  it("rejects duplicate event IDs before importing", () => {
    const value = {
      ...project,
      events: [project.events[0], project.events[0]],
    };
    expect(() => parseProject(JSON.stringify(value))).toThrow();
    expect(() => serializeProject(value)).toThrow();
  });
});
