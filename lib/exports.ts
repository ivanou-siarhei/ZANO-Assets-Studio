import { stringify } from "lossless-json";
import { validateAsset } from "./asset";
import { formatAmount } from "./amount";
import { calculateAllocation } from "./allocation";
import { percentage, simulateSupply } from "./simulation";
import type { StudioProject } from "./project";

/** Locally checked descriptor for the researched simplewallet input; no deployment verification. */
export function serializeDescriptor(project: StudioProject): string {
  const validation = validateAsset(project.asset);
  if (validation.issues.length || !validation.atomic)
    throw new Error("Asset validation must pass before descriptor export");
  const { maxSupply, initialSupply, precision } = validation.atomic;
  const descriptor = {
    ticker: project.asset.ticker,
    full_name: project.asset.fullName,
    total_max_supply: maxSupply,
    current_supply: initialSupply,
    decimal_point: precision,
    meta_info: project.asset.metadata,
  };
  const text = stringify(descriptor, undefined, 2);
  if (text === undefined) throw new Error("Descriptor serialization failed");
  return text;
}

function safeText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/([\\`*_{}\[\]#|!])/g, "\\$1")
    .replace(/\r?\n/g, " ");
}

export function createReport(project: StudioProject): string {
  const { asset } = project;
  const valid = validateAsset(asset);
  const lines = [
    "# Zano Asset Studio design report",
    "",
    "Locally checked planning information; not network-verified or deployment-tested. Simulations are hypothetical. Allocations do not enforce vesting, locking or distribution.",
    "",
    "## Asset draft",
    "",
    `- Ticker: ${safeText(asset.ticker)}`,
    `- Full name: ${safeText(asset.fullName)}`,
    `- Precision: ${safeText(asset.precision)}`,
    `- Maximum supply: ${safeText(asset.maxSupply)}`,
    `- Initial supply: ${safeText(asset.initialSupply)}`,
    `- Metadata: ${safeText(asset.metadata)}`,
    `- Validation issues: ${valid.issues.length}`,
    "",
  ];
  lines.push("## Allocation draft inputs", "");
  if (!project.allocations.length) lines.push("No allocation categories.");
  for (const row of project.allocations)
    lines.push(`- ${safeText(row.name)}: ${safeText(row.percentage)}%`);
  lines.push("", "## Hypothetical event inputs", "");
  if (!project.events.length) lines.push("No events.");
  for (const event of project.events)
    lines.push(
      `- ${safeText(event.date)}: ${event.kind} ${safeText(event.amount)}`,
    );
  lines.push("");
  if (
    valid.atomic &&
    !valid.issues.some((issue) =>
      ["precision", "maxSupply", "initialSupply"].includes(issue.field),
    )
  ) {
    const { initialSupply, maxSupply, precision } = valid.atomic;
    lines.push(
      `- Initial supply (atomic units): ${initialSupply}`,
      `- Maximum supply (atomic units): ${maxSupply}`,
      "",
      "## Allocation plan",
      "",
    );
    const result = calculateAllocation(initialSupply, project.allocations);
    if (result.errors.length)
      lines.push(
        "Allocation draft is invalid; exact allocation results are unavailable.",
      );
    else {
      for (const row of result.rows)
        lines.push(
          `- ${safeText(row.name)}: ${safeText(row.percentage)}% — ${formatAmount(row.amount, precision)} (${row.amount} atomic units)`,
        );
      lines.push(
        `- Unallocated remainder: ${formatAmount(result.remainder, precision)} (${result.remainder} atomic units)`,
      );
    }
    lines.push("", "## Hypothetical supply events", "");
    const simulation = simulateSupply(
      initialSupply,
      maxSupply,
      precision,
      project.events,
    );
    for (const row of simulation.rows)
      lines.push(
        `- ${row.event.date}: ${row.event.kind} ${formatAmount(row.amount, precision)}; before ${formatAmount(row.before, precision)}, after ${formatAmount(row.after, precision)}, ${percentage(row.after, maxSupply) ?? "N/A"} of maximum; remaining ${formatAmount(row.remaining, precision)}.`,
      );
    if (!project.events.length) lines.push("No events.");
    if (simulation.error)
      lines.push(
        "Simulation stops at an invalid event; subsequent events are not calculated.",
      );
  } else
    lines.push(
      "Supply calculations unavailable until the supply fields are valid.",
    );
  return lines.join("\n") + "\n";
}
