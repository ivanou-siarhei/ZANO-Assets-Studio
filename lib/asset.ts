import { z } from "zod";
import { AmountError, MAX_WALLET_PRECISION, parseAmount } from "./amount";

// Strings preserve incomplete user input and avoid floating-point coercion.
export const assetDraftSchema = z.strictObject({
  ticker: z.string().max(4096),
  fullName: z.string().max(4096),
  precision: z.string().max(16),
  maxSupply: z.string().max(128),
  initialSupply: z.string().max(128),
  metadata: z.string().max(16000),
});

export type AssetDraft = z.infer<typeof assetDraftSchema>;
export type ValidationIssue = {
  field: keyof AssetDraft;
  code: string;
  source: "application" | "wallet";
};
export type AssetValidation = {
  issues: ValidationIssue[];
  atomic?: { maxSupply: bigint; initialSupply: bigint; precision: number };
};

/** Wallet rules describe the researched release, not all consensus rules. */
export function validateAsset(draft: AssetDraft): AssetValidation {
  const issues: ValidationIssue[] = [];
  const issue = (
    field: keyof AssetDraft,
    code: string,
    source: ValidationIssue["source"],
  ) => {
    issues.push({ field, code, source });
  };
  if (!/^[A-Za-z0-9]{1,14}(?![\s\S])/.test(draft.ticker))
    issue("ticker", "wallet-ticker", "wallet");
  if (!/^[A-Za-z0-9.,:!?\-() ]{0,400}(?![\s\S])/.test(draft.fullName))
    issue("fullName", "wallet-name", "wallet");
  if (new TextEncoder().encode(draft.metadata).length > 4000)
    issue("metadata", "wallet-metadata-bytes", "wallet");
  if (
    !/^(?:0|[1-9]\d*)(?![\s\S])/.test(draft.precision) ||
    draft.precision.length > 2 ||
    Number(draft.precision) > MAX_WALLET_PRECISION
  ) {
    issue("precision", "wallet-precision", "wallet");
    return { issues };
  }
  const precision = Number(draft.precision);
  const parse = (field: "maxSupply" | "initialSupply"): bigint | undefined => {
    try {
      return parseAmount(draft[field], precision);
    } catch (error) {
      if (!(error instanceof AmountError)) throw error;
      issue(field, error.code, "application");
      return undefined;
    }
  };
  const maxSupply = parse("maxSupply");
  const initialSupply = parse("initialSupply");
  if (maxSupply !== undefined && initialSupply !== undefined) {
    if (initialSupply > maxSupply)
      issue("initialSupply", "above-maximum", "application");
    return { issues, atomic: { maxSupply, initialSupply, precision } };
  }
  return { issues };
}
