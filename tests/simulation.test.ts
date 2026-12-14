import { describe, expect, it } from "vitest";
import {
  percentage,
  simulateSupply,
  type SupplyEvent,
} from "../lib/simulation";

const event = (
  id: string,
  date: string,
  kind: "mint" | "burn",
  amount: string,
): SupplyEvent => ({ id, date, kind, amount });
describe("hypothetical supply", () => {
  it("orders by date and preserves list order for the same date", () => {
    const result = simulateSupply(10n, 20n, 0, [
      event("c", "2026-03-02", "burn", "4"),
      event("a", "2026-03-01", "mint", "8"),
      event("b", "2026-03-01", "burn", "3"),
    ]);
    expect(
      result.rows.map((row) => [
        row.event.id,
        row.before,
        row.after,
        row.remaining,
      ]),
    ).toEqual([
      ["a", 10n, 18n, 2n],
      ["b", 18n, 15n, 5n],
      ["c", 15n, 11n, 9n],
    ]);
  });
  it("stops at the first invalid event without calculating subsequent rows", () => {
    const over = simulateSupply(10n, 20n, 0, [
      event("a", "2026-01-01", "mint", "11"),
      event("b", "2026-01-02", "burn", "1"),
    ]);
    expect(over.error).toEqual({ id: "a", code: "exceeds-maximum" });
    expect(over.rows).toHaveLength(0);
    expect(
      simulateSupply(10n, 20n, 0, [event("b", "2026-01-01", "burn", "11")])
        .error?.code,
    ).toBe("exceeds-supply");
    expect(
      simulateSupply(10n, 20n, 0, [event("b", "2026-02-30", "burn", "1")]).error
        ?.code,
    ).toBe("date");
    expect(
      simulateSupply(10n, 20n, 0, [event("b", "2026-01-01", "burn", "0.1")])
        .error?.code,
    ).toBe("amount");
  });
  it("calculates percentages with integer arithmetic and handles a zero maximum", () => {
    expect(percentage(9007199254740993n, 18014398509481986n)).toBe("50.00%");
    expect(percentage(1n, 3n)).toBe("33.33%");
    expect(percentage(0n, 0n)).toBeNull();
  });
});
