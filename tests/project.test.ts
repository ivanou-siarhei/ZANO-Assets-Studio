import { describe, expect, it } from "vitest";
import { validateAsset } from "../lib/asset";
import {
  parseProject,
  serializeProject,
  type StudioProject,
} from "../lib/project";

const project: StudioProject = {
  schemaVersion: 1,
  asset: {
    ticker: "TEST",
    fullName: "Test Asset",
    precision: "0",
    maxSupply: "18446744073709551615",
    initialSupply: "9007199254740993",
    metadata: "",
  },
  allocations: [{ id: "a", name: "Community", percentage: "12.5" }],
  events: [{ id: "b", date: "2026-12-14", kind: "mint", amount: "1" }],
};

describe("asset validation and project serialization", () => {
  it("round-trips large amounts as exact strings and validates their values", () => {
    const restored = parseProject(serializeProject(project));
    expect(restored).toEqual(project);
    expect(validateAsset(restored.asset).atomic?.initialSupply).toBe(
      9007199254740993n,
    );
    expect(validateAsset(restored.asset).issues).toEqual([]);
  });
  it("rejects numeric amounts, unknown fields, unsupported versions and conflicting duplicate keys", () => {
    const text = serializeProject(project);
    expect(() =>
      parseProject(text.replace('"9007199254740993"', "9007199254740993")),
    ).toThrow();
    expect(() =>
      parseProject(text.replace('"schemaVersion": 1', '"schemaVersion": 2')),
    ).toThrow();
    expect(() =>
      parseProject(
        text.replace(
          '"schemaVersion": 1',
          '"schemaVersion": 1, "schemaVersion": 2',
        ),
      ),
    ).toThrow();
    expect(() =>
      parseProject(
        text.replace(
          '"schemaVersion": 1',
          '"schemaVersion": 1, "unknown": true',
        ),
      ),
    ).toThrow();
  });
  it("separates wallet validation from application supply checks", () => {
    const result = validateAsset({
      ...project.asset,
      ticker: "A\n",
      initialSupply: "2",
      maxSupply: "1",
      metadata: "😀".repeat(1001),
    });
    expect(result.issues).toContainEqual({
      field: "ticker",
      code: "wallet-ticker",
      source: "wallet",
    });
    expect(result.issues).toContainEqual({
      field: "metadata",
      code: "wallet-metadata-bytes",
      source: "wallet",
    });
    expect(result.issues).toContainEqual({
      field: "initialSupply",
      code: "above-maximum",
      source: "application",
    });
  });
  it("preserves partial drafts without declaring them valid", () => {
    const draft = {
      ...project,
      asset: { ...project.asset, ticker: "", precision: "", maxSupply: "" },
    };
    expect(parseProject(serializeProject(draft))).toEqual(draft);
    expect(validateAsset(draft.asset).issues.length).toBeGreaterThan(0);
  });
});
