import { createSelectSchema, createUpdateSchema } from "drizzle-orm/valibot";
import * as v from "valibot";
import { tournaments } from "~~/server/database/schema";
import { bwsSettingsSchema } from "~~/server/utils/validation/tournament";

import { tournamentDatesSchema } from "./dates";
import { tournamentLinkItemSchema } from "./links";

export const createTournamentSchema = v.object({
  name: v.pipe(v.string(), v.minLength(2, "Tournament name must be at least 2 characters long.")),
  slug: v.pipe(v.string(), v.minLength(2, "Tournament slug must be at least 2 characters long.")),
  acronym: v.pipe(
    v.string(),
    v.minLength(2, "Tournament acronym must be at least 2 characters long."),
  ),
});

const updateSchema = createUpdateSchema(tournaments, {
  name: (schema) => v.pipe(schema, v.minLength(2, "Name must be at least 2 characters long.")),
  slug: (schema) => v.pipe(schema, v.minLength(2, "Slug must be at least 2 characters long.")),
  acronym: (schema) =>
    v.pipe(schema, v.minLength(2, "Acronym must be at least 2 characters long.")),
  links: v.optional(v.array(tournamentLinkItemSchema)),
  bwsSettings: v.optional(bwsSettingsSchema),
  lowerRankLimit: v.nullish(v.number("Lower rank limit is required")),
  upperRankLimit: v.nullish(v.number("Upper rank limit is required")),
});

const {
  bwsSettings: _bwsSettings,
  banner: _banner,
  logo: _logo,
  ...updateEntries
} = updateSchema.entries;

export const updateTournamentSchema = v.pipe(
  v.object({
    ...updateEntries,
    bwsSettings: v.pipe(
      v.nullish(bwsSettingsSchema),
      v.check(
        (input) => input?.type !== "linear" || input.z === 1,
        "Invalid BWS formula parameters",
      ),
    ),
  }),
  v.rawCheck(({ dataset, addIssue }) => {
    if (!dataset.typed) return;

    const { maxTeamSize, minTeamSize, type } = dataset.value;
    const hasBothTeamSizes = typeof maxTeamSize === "number" && typeof minTeamSize === "number";
    const isTeamTournament = type === "teams";

    for (const [key, size, label] of [
      ["maxTeamSize", maxTeamSize, "Max"],
      ["minTeamSize", minTeamSize, "Min"],
    ] as const) {
      let message: string | undefined;

      if (typeof size !== "number") {
        if (isTeamTournament) message = "Team size required";
      } else if (hasBothTeamSizes && !isTeamTournament) {
        message = "Solo tournaments cannot have a team size";
      } else if (hasBothTeamSizes && size <= 1) {
        message = `${label} team size must be greater than 1`;
      }

      if (!message) continue;

      addIssue({
        message,
        path: [
          {
            key,
            type: "object",
            origin: "value",
            input: dataset.value,
            value: dataset.value[key],
          },
        ],
      });
    }
  }),
  v.forward(
    v.check((input) => {
      if (!input.isOpenRank && input.type) {
        return input.lowerRankLimit !== null;
      }
      return true;
    }, "Lower rank limit required"),
    ["lowerRankLimit"],
  ),
  v.forward(
    v.partialCheck(
      [["lowerRankLimit"], ["upperRankLimit"]],
      (input) => {
        if (!!input.lowerRankLimit && !!input.upperRankLimit) {
          return input.upperRankLimit <= input.lowerRankLimit;
        }
        return true;
      },
      "Lower rank limit must be greater than upper rank limit",
    ),
    ["lowerRankLimit"],
  ),
);

export type UpdateTournament = v.InferOutput<typeof updateTournamentSchema>;

export const selectTournamentSchema = createSelectSchema(tournaments, {
  links: v.optional(v.array(tournamentLinkItemSchema), []),
  bwsSettings: v.nullable(bwsSettingsSchema),
  banner: v.nullable(v.pipe(v.string(), v.url())),
  logo: v.nullable(v.pipe(v.string(), v.url())),
});

export const tournamentSchema = v.object({
  ...v.omit(selectTournamentSchema, [
    "playerRegistrationStart",
    "playerRegistrationEnd",
    "staffRegistrationStart",
    "staffRegistrationEnd",
  ]).entries,
  tournamentDates: tournamentDatesSchema,
});

export type Tournament = v.InferOutput<typeof tournamentSchema>;
