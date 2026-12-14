export type Allocation = { id: string; name: string; percentage: string };
export type AllocationRow = Allocation & { amount: bigint; units: bigint };
export type AllocationResult = {
  rows: AllocationRow[];
  allocated: bigint;
  remainder: bigint;
  totalUnits: bigint;
  errors: { id?: string; code: "percentage" | "total" }[];
};
export const PERCENT_SCALE = 1_000_000n; // 100%, with four digits after the decimal point.

export function parsePercentage(input: string): bigint | null {
  if (input.length > 16 || !/^\d+(?:\.\d{1,4})?(?![\s\S])/.test(input))
    return null;
  const [whole, fraction = ""] = input.split(".");
  const value = BigInt(whole) * 10000n + BigInt(fraction.padEnd(4, "0") || "0");
  return value <= PERCENT_SCALE ? value : null;
}

/** Floors each category independently; fractional atoms remain unallocated. */
export function calculateAllocation(
  initial: bigint,
  allocations: Allocation[],
): AllocationResult {
  if (initial < 0n) throw new RangeError("Initial supply must not be negative");
  const errors: AllocationResult["errors"] = [];
  const rows: AllocationRow[] = [];
  let totalUnits = 0n;
  for (const allocation of allocations) {
    const units = parsePercentage(allocation.percentage);
    if (units === null) {
      errors.push({ id: allocation.id, code: "percentage" });
      continue;
    }
    totalUnits += units;
    rows.push({
      ...allocation,
      units,
      amount: (initial * units) / PERCENT_SCALE,
    });
  }
  if (totalUnits > PERCENT_SCALE) errors.push({ code: "total" });
  const allocated = rows.reduce((sum, row) => sum + row.amount, 0n);
  return {
    rows,
    allocated,
    remainder: initial - allocated,
    totalUnits,
    errors,
  };
}
