export const MAX_ATOMIC_AMOUNT = (1n << 64n) - 1n;
export const MAX_WALLET_PRECISION = 18;

export class AmountError extends Error {
  constructor(
    public readonly code: "precision" | "format" | "fraction" | "overflow",
  ) {
    super(code);
    this.name = "AmountError";
  }
}

function checkPrecision(precision: number): void {
  if (
    !Number.isInteger(precision) ||
    precision < 0 ||
    precision > MAX_WALLET_PRECISION
  ) {
    throw new AmountError("precision");
  }
}

/** Parse a human-readable decimal without floating point or rounding. */
export function parseAmount(input: string, precision: number): bigint {
  checkPrecision(precision);
  // Limit work on untrusted input before constructing a BigInt.
  if (input.length > 128 || !/^\d+(?:\.\d+)?(?![\s\S])/.test(input)) {
    throw new AmountError("format");
  }
  const [whole, fraction = ""] = input.split(".");
  if (fraction.length > precision) throw new AmountError("fraction");
  const value =
    BigInt(whole) * 10n ** BigInt(precision) +
    BigInt(fraction.padEnd(precision, "0") || "0");
  if (value > MAX_ATOMIC_AMOUNT) throw new AmountError("overflow");
  return value;
}

/** Format an atomic amount exactly, keeping all specified decimal places. */
export function formatAmount(value: bigint, precision: number): string {
  checkPrecision(precision);
  if (value < 0n || value > MAX_ATOMIC_AMOUNT)
    throw new AmountError("overflow");
  if (precision === 0) return value.toString();
  const scale = 10n ** BigInt(precision);
  return `${value / scale}.${(value % scale).toString().padStart(precision, "0")}`;
}
