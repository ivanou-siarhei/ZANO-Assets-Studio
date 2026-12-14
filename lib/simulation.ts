import { AmountError, parseAmount } from "./amount";

export type SupplyEvent = {
  id: string;
  date: string;
  kind: "mint" | "burn";
  amount: string;
};
export type SimulationRow = {
  event: SupplyEvent;
  before: bigint;
  amount: bigint;
  after: bigint;
  remaining: bigint;
};
export type EventError = {
  id: string;
  code: "date" | "amount" | "exceeds-maximum" | "exceeds-supply";
};

export function percentage(value: bigint, maximum: bigint): string | null {
  if (maximum === 0n) return null;
  const hundredths = (value * 10000n) / maximum;
  return `${hundredths / 100n}.${(hundredths % 100n).toString().padStart(2, "0")}%`;
}

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

/** Same-date events retain their order in the editable list. Stop at the first invalid event. */
export function simulateSupply(
  initial: bigint,
  maximum: bigint,
  precision: number,
  events: SupplyEvent[],
): { rows: SimulationRow[]; error?: EventError } {
  if (initial < 0n || maximum < 0n || initial > maximum)
    throw new RangeError("Invalid starting supply");
  const ordered = events
    .map((event, index) => ({ event, index }))
    .sort(
      (a, b) => a.event.date.localeCompare(b.event.date) || a.index - b.index,
    );
  const rows: SimulationRow[] = [];
  let current = initial;
  for (const { event } of ordered) {
    if (!validDate(event.date))
      return { rows, error: { id: event.id, code: "date" } };
    let amount: bigint;
    try {
      amount = parseAmount(event.amount, precision);
    } catch (error) {
      if (!(error instanceof AmountError)) throw error;
      return { rows, error: { id: event.id, code: "amount" } };
    }
    if (event.kind === "mint" && amount > maximum - current)
      return { rows, error: { id: event.id, code: "exceeds-maximum" } };
    if (event.kind === "burn" && amount > current)
      return { rows, error: { id: event.id, code: "exceeds-supply" } };
    const after = event.kind === "mint" ? current + amount : current - amount;
    rows.push({
      event,
      before: current,
      amount,
      after,
      remaining: maximum - after,
    });
    current = after;
  }
  return { rows };
}
