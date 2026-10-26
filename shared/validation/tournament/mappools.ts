import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-orm/valibot";
import * as v from "valibot";
import { tournamentMappool, tournamentMappoolEntry } from "~~/server/database/schema";

const statOverrideSchema = v.partial(
  v.object({
    cs: v.number(),
    ar: v.number(),
    od: v.number(),
    clockRate: v.number(),
  }),
);

export const mappoolEntryCreateSchema = createInsertSchema(tournamentMappoolEntry, {
  statOverrides: v.optional(statOverrideSchema),
});

export const mappoolEntryUpdateSchema = createUpdateSchema(tournamentMappoolEntry, {
  statOverrides: v.optional(statOverrideSchema),
  poolingNote: v.optional(v.nullable(v.string())),
});
export const strippedMappoolEntryUpdateSchema = v.omit(mappoolEntryUpdateSchema, [
  "tournamentMappoolId",
  "submittedByUserId",
  "beatmapId",
]);

export type UpdateMappoolEntry = v.InferOutput<typeof strippedMappoolEntryUpdateSchema>;

export const mappoolSlotSchema = v.object({
  name: v.string(),
  count: v.pipe(v.number(), v.integer(), v.minValue(1, "Count must be at least 1")),
});
export type MappoolSlot = v.InferOutput<typeof mappoolSlotSchema>;

export const mappoolSlotsSchema = v.pipe(
  v.array(mappoolSlotSchema),
  v.minLength(1, "At least one slot is required"),
  v.check(
    (slots) => new Set(slots.map((slot) => slot.name)).size === slots.length,
    "Slot names must be unique",
  ),
);

export const mappoolSchema = createSelectSchema(tournamentMappool, {
  mappoolSlots: mappoolSlotsSchema,
});
export type Mappool = v.InferOutput<typeof mappoolSchema>;

export const mappoolCreateSchema = createInsertSchema(tournamentMappool, {
  mappoolSlots: mappoolSlotsSchema,
});

export const mappoolUpdateSchema = createUpdateSchema(tournamentMappool, {
  mappoolSlots: mappoolSlotsSchema,
});
