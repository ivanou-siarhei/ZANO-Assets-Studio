import { z } from "zod";
import { parseProject, serializeProject, type StudioProject } from "./project";

export const DRAFTS_KEY = "zano-asset-studio:drafts:v1";
export const MAX_DRAFTS = 30;
const MAX_STORAGE_BYTES = 5_000_000;
const savedSchema = z
  .strictObject({
    version: z.literal(1),
    drafts: z
      .array(
        z.strictObject({
          name: z.string().min(1).max(80),
          project: z.string().max(1_000_000),
        }),
      )
      .max(MAX_DRAFTS),
  })
  .refine(
    (value) =>
      new Set(value.drafts.map((draft) => draft.name)).size ===
      value.drafts.length,
  );
export type SavedDraft = { name: string; project: StudioProject };

export function readDrafts(storage: Pick<Storage, "getItem">): SavedDraft[] {
  const text = storage.getItem(DRAFTS_KEY);
  if (text === null) return [];
  if (new TextEncoder().encode(text).length > MAX_STORAGE_BYTES)
    throw new Error("Saved drafts are too large to load");
  const saved = savedSchema.parse(JSON.parse(text));
  return saved.drafts.map(({ name, project }) => ({
    name,
    project: parseProject(project),
  }));
}

export function writeDrafts(
  storage: Pick<Storage, "setItem">,
  drafts: SavedDraft[],
): void {
  const data = savedSchema.parse({
    version: 1,
    drafts: drafts.map(({ name, project }) => ({
      name,
      project: serializeProject(project),
    })),
  });
  const text = JSON.stringify(data);
  if (new TextEncoder().encode(text).length > MAX_STORAGE_BYTES)
    throw new Error("Saved drafts are too large");
  storage.setItem(DRAFTS_KEY, text);
}
