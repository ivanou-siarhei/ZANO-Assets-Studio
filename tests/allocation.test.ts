import { describe, expect, it } from "vitest";
import { calculateAllocation, parsePercentage } from "../lib/allocation";

describe("allocation planning", () => {
  it("floors each allocation in atomic units and leaves the rounding remainder", () => {
    const result = calculateAllocation(10n, [
      { id: "a", name: "A", percentage: "33.3333" },
      { id: "b", name: "B", percentage: "66.6667" },
    ]);
    expect(result.rows.map((row) => row.amount)).toEqual([3n, 6n]);
    expect(result.remainder).toBe(1n);
    expect(result.errors).toEqual([]);
  });
  it("handles large exact amounts and partial drafts", () => {
    const result = calculateAllocation(18446744073709551615n, [
      { id: "a", name: "A", percentage: "50" },
    ]);
    expect(result.rows[0].amount).toBe(9223372036854775807n);
    expect(result.remainder).toBe(9223372036854775808n);
  });
  it("rejects malformed, over-precise and over-allocated percentages", () => {
    for (const value of ["", "-1", ".5", "1e2", "1.00001", "100.0001", "10\n"])
      expect(parsePercentage(value)).toBeNull();
    expect(
      calculateAllocation(100n, [
        { id: "a", name: "A", percentage: "60" },
        { id: "b", name: "B", percentage: "41" },
      ]).errors,
    ).toContainEqual({ code: "total" });
  });
});
