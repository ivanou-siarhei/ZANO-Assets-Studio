import { parse, stringify, LosslessNumber } from "lossless-json";
import { z } from "zod";
import { assetDraftSchema } from "./asset";

export const MAX_PROJECT_BYTES = 1_000_000;
const allocationSchema = z.strictObject({
  id: z.string().min(1).max(128),
  name: z.string().max(256),
  percentage: z.string().max(128),
});
const eventSchema = z.strictObject({
  id: z.string().min(1).max(128),
  date: z.string().max(32),
  kind: z.enum(["mint", "burn"]),
  amount: z.string().max(128),
});
export const projectSchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    asset: assetDraftSchema,
    allocations: z.array(allocationSchema).max(1000),
    events: z.array(eventSchema).max(1000),
  })
  .refine(
    (value) =>
      new Set(value.allocations.map((item) => item.id)).size ===
      value.allocations.length,
    "Duplicate allocation IDs",
  )
  .refine(
    (value) =>
      new Set(value.events.map((item) => item.id)).size === value.events.length,
    "Duplicate event IDs",
  );
export type StudioProject = z.infer<typeof projectSchema>;

/** Only the version is numeric; all editable amounts remain exact decimal strings. */
export function parseProject(text: string): StudioProject {
  if (new TextEncoder().encode(text).length > MAX_PROJECT_BYTES)
    throw new Error("Project file is too large");
  const value = parse(text, undefined, {
    parseNumber: (number) => (number === "1" ? 1 : new LosslessNumber(number)),
  });
  return projectSchema.parse(value);
}

export function serializeProject(project: StudioProject): string {
  const value = projectSchema.parse(project);
  const result = stringify(value, undefined, 2);
  if (result === undefined) throw new Error("Could not serialize project");
  if (new TextEncoder().encode(result).length > MAX_PROJECT_BYTES)
    throw new Error("Project file is too large");
  return result;
}
