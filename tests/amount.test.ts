import { describe, expect, it } from "vitest";
import {
  AmountError,
  formatAmount,
  MAX_ATOMIC_AMOUNT,
  parseAmount,
} from "../lib/amount";

describe("exact atomic amounts", () => {
  it("handles uint64 boundaries and amounts above the safe integer range", () => {
    expect(parseAmount("18446744073709551615", 0)).toBe(MAX_ATOMIC_AMOUNT);
    expect(parseAmount("18.446744073709551615", 18)).toBe(MAX_ATOMIC_AMOUNT);
    expect(formatAmount(MAX_ATOMIC_AMOUNT, 18)).toBe("18.446744073709551615");
    expect(parseAmount("9007199254740993", 0)).toBe(9007199254740993n);
    expect(() => parseAmount("18446744073709551616", 0)).toThrow(AmountError);
  });
  it("rejects malformed, negative, over-precise and exponential input", () => {
    for (const input of [
      "",
      "-1",
      "+1",
      ".1",
      "1.",
      "1e3",
      " 1",
      "1\n",
      "1,0",
    ]) {
      expect(() => parseAmount(input, 2), input).toThrow(AmountError);
    }
    expect(() => parseAmount("1.001", 2)).toThrow(AmountError);
    expect(() => parseAmount("1", 19)).toThrow(AmountError);
  });
  it("round-trips atomic units without rounding", () => {
    for (const precision of [0, 1, 8, 18]) {
      for (const value of [0n, 1n, 12345678901234567n, MAX_ATOMIC_AMOUNT]) {
        expect(parseAmount(formatAmount(value, precision), precision)).toBe(
          value,
        );
      }
    }
  });
});
