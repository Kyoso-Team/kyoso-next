import { defineRelations } from "drizzle-orm";

import * as schema from "./schema";

export const relations = defineRelations(schema, (r) => ({
  tournaments: {
    tournamentDates: r.many.tournamentDates({
      from: r.tournaments.id,
      to: r.tournamentDates.tournamentId,
    }),
    staff: r.many.users({
      from: r.tournaments.id.through(r.tournamentAccess.tournamentId),
      to: r.users.id.through(r.tournamentAccess.userId),
    }),
    rounds: r.many.tournamentRounds({
      from: r.tournaments.id,
      to: r.tournamentRounds.tournamentId,
    }),
  },
  sessions: {
    user: r.one.users({
      from: r.sessions.userId,
      to: r.users.id,
      optional: false,
    }),
  },
  accounts: {
    user: r.one.users({
      from: r.accounts.userId,
      to: r.users.id,
      optional: false,
    }),
  },
  users: {
    discord: r.one.discordUsers({
      from: r.users.id,
      to: r.discordUsers.userId,
    }),
    country: r.one.countries({
      from: r.users.countryCode,
      to: r.countries.code,
      optional: false,
    }),
    badges: r.many.badges({
      from: r.users.id.through(r.userAwardedBadges.userId),
      to: r.badges.id.through(r.userAwardedBadges.badgeId),
    }),
    userAwardedBadges: r.many.userAwardedBadges({
      from: r.users.id,
      to: r.userAwardedBadges.userId,
    }),
    ranks: r.one.userRanks({
      from: r.users.id,
      to: r.userRanks.userId,
      optional: false,
    }),
  },
  userAwardedBadges: {
    badge: r.one.badges({
      from: r.userAwardedBadges.badgeId,
      to: r.badges.id,
      optional: false,
    }),
  },
  tournamentTeams: {
    players: r.many.users({
      from: r.tournamentTeams.id.through(r.tournamentParticipants.tournamentTeamId),
      to: r.users.id.through(r.tournamentParticipants.userId),
    }),
    participants: r.many.tournamentParticipants({
      from: r.tournamentTeams.id,
      to: r.tournamentParticipants.tournamentTeamId,
    }),
  },
  tournamentParticipants: {
    participant: r.one.users({
      from: r.tournamentParticipants.userId,
      to: r.users.id,
      optional: false,
    }),
    team: r.one.tournamentTeams({
      from: r.tournamentParticipants.tournamentTeamId,
      to: r.tournamentTeams.id,
    }),
  },
  tournamentStaffApplications: {
    user: r.one.users({
      from: r.tournamentStaffApplications.userId,
      to: r.users.id,
      optional: false,
    }),
  },
  beatmaps: {
    beatmapFile: r.one.osuBeatmapFile({
      from: r.beatmaps.id,
      to: r.osuBeatmapFile.beatmapId,
      optional: false,
    }),
  },
  tournamentMappoolEntry: {
    beatmap: r.one.beatmaps({
      from: r.tournamentMappoolEntry.beatmapId,
      to: r.beatmaps.id,
      optional: false,
    }),
    submittedByUser: r.one.users({
      from: r.tournamentMappoolEntry.submittedByUserId,
      to: r.users.id,
      optional: false,
    }),
  },
  tournamentAccess: {
    staff: r.many.users({
      from: r.tournamentAccess.userId,
      to: r.users.id,
    }),
  },
  staffInvites: {
    user: r.one.users({
      from: r.staffInvites.sentToUserId,
      to: r.users.id,
      optional: false,
    }),
    sentByUser: r.one.users({
      from: r.staffInvites.sentByUserId,
      to: r.users.id,
      optional: false,
    }),
    tournament: r.one.tournaments({
      from: r.staffInvites.tournamentId,
      to: r.tournaments.id,
      optional: false,
    }),
  },
}));
