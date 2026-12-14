import { z } from "zod";

const referenceSchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    observedAt: z.iso.datetime(),
    sourceRevision: z.string().regex(/^[a-f0-9]{64}$/),
    sourceCommit: z.string().regex(/^[a-f0-9]{40}$/),
    sourceUrl: z.literal(
      "https://github.com/ivanou-siarhei/ZANO_Assets-Radar/blob/50eab10a705b6e37b69d8711516c73fa32b3d988/data/preview-snapshot.json",
    ),
    trust: z.string().max(256),
    assets: z
      .array(
        z.strictObject({
          assetId: z.string().regex(/^[a-f0-9]{64}$/),
          ticker: z.string().max(4096),
          fullName: z.string().max(4096),
        }),
      )
      .min(1)
      .max(10000),
  })
  .refine(
    (value) =>
      new Set(value.assets.map((asset) => asset.assetId)).size ===
      value.assets.length,
    "Duplicate asset IDs",
  );
export type ReferenceData = z.infer<typeof referenceSchema>;
export type IdentityMatch = ReferenceData["assets"][number] & {
  reasons: string[];
};
export type ReferenceState =
  | { status: "available" | "stale"; data: ReferenceData }
  | { status: "missing" | "invalid" };
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export function readReference(input: unknown, now: number): ReferenceState {
  if (input == null) return { status: "missing" };
  const parsed = referenceSchema.safeParse(input);
  if (!parsed.success) return { status: "invalid" };
  const observed = Date.parse(parsed.data.observedAt);
  if (!Number.isFinite(observed) || observed > now)
    return { status: "invalid" };
  return {
    status: now - observed > MAX_AGE_MS ? "stale" : "available",
    data: parsed.data,
  };
}
export function normalizeName(value: string): string {
  return value.normalize("NFKC").toLowerCase().trim().replace(/\s+/gu, " ");
}
export function identityWarnings(value: string): string[] {
  const scripts = [
    /\p{Script=Latin}/u,
    /\p{Script=Cyrillic}/u,
    /\p{Script=Greek}/u,
  ].filter((script) => script.test(value)).length;
  const warnings: string[] = [];
  if (scripts > 1)
    warnings.push("Mixed Latin, Cyrillic or Greek scripts detected.");
  if (/[\p{Cf}\u034f\u180e\ufe00-\ufe0f]/u.test(value))
    warnings.push("Invisible or formatting characters detected.");
  return warnings;
}
export function findMatches(
  data: ReferenceData,
  ticker: string,
  name: string,
): IdentityMatch[] {
  const norm = normalizeName(name);
  return data.assets.flatMap((asset) => {
    const reasons: string[] = [];
    if (ticker && asset.ticker === ticker) reasons.push("Exact ticker");
    else if (ticker && asset.ticker.toLowerCase() === ticker.toLowerCase())
      reasons.push("Case-insensitive ticker");
    if (norm && normalizeName(asset.fullName) === norm)
      reasons.push("Normalized name");
    return reasons.length ? [{ ...asset, reasons }] : [];
  });
}
