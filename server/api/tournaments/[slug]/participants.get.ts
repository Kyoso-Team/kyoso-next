import type { DBQueryConfigWith } from "drizzle-orm";
import { db } from "~~/server/database/client";
import type { relations } from "~~/server/database/relations";
import type { TournamentSelect } from "~~/server/database/schema";
import { defineTournamentHandler } from "~~/server/utils/handlers/public/tournament.handler";
import { calculateBws, getEligibleBadges } from "~~/server/utils/osu/bws";
import type { Participant, Team } from "~~/shared/types";

type BwsSettings = TournamentSelect["bwsSettings"];
type ParticipantWith = DBQueryConfigWith<
  typeof relations,
  (typeof relations)["tournamentParticipants"]["relations"]
>;

const participantWith = {
  participant: {
    columns: {
      id: true,
      username: true,
      countryCode: true,
      osuId: true,
    },
    with: {
      discord: {
        columns: {
          username: true,
        },
      },
      ranks: {
        columns: {
          osuRank: true,
        },
      },
      userAwardedBadges: {
        columns: {
          awardedAt: true,
        },
        with: {
          badge: {
            columns: {
              id: true,
              isBwsEligible: true,
            },
          },
        },
      },
    },
  },
} satisfies ParticipantWith;

const getSoloParticipants = (tournamentId: number) =>
  db.query.tournamentParticipants.findMany({
    where: {
      tournamentId,
    },
    columns: {
      eligibleBadgesAmount: true,
      osuRank: true,
    },
    with: participantWith,
  });

const getTeams = (tournamentId: number) =>
  db.query.tournamentTeams.findMany({
    where: {
      tournamentId,
    },
    columns: {
      id: true,
      name: true,
      avatar: true,
      captainUserId: true,
    },
    with: {
      participants: {
        columns: {
          eligibleBadgesAmount: true,
          osuRank: true,
          userId: true,
        },
        with: participantWith,
      },
    },
  });

type ParticipantRow = Awaited<ReturnType<typeof getSoloParticipants>>[number];
type TeamRow = Awaited<ReturnType<typeof getTeams>>[number];

const toParticipant = (
  row: ParticipantRow,
  bwsSettings: BwsSettings,
  isCaptain = false,
): Participant => {
  const badges = row.participant.userAwardedBadges.map(({ awardedAt, badge }) => ({
    ...badge,
    awardedAt,
  }));

  const badgeAmount = bwsSettings
    ? (row.eligibleBadgesAmount ?? getEligibleBadges(badges, bwsSettings.year).length)
    : 0;

  const baseRank = row.osuRank ?? row.participant.ranks.osuRank!;
  const rank = bwsSettings
    ? calculateBws({ rank: baseRank, badgeAmount, settings: bwsSettings })
    : baseRank;

  return {
    id: row.participant.id,
    osuId: row.participant.osuId,
    username: row.participant.username,
    countryCode: row.participant.countryCode,
    discord: row.participant.discord?.username ?? null,
    rank: Math.round(rank),
    isCaptain,
  };
};

const compareTeamParticipants = (a: Participant, b: Participant) =>
  Number(b.isCaptain) - Number(a.isCaptain) || a.rank - b.rank;

const toTeam = (team: TeamRow, bwsSettings: BwsSettings): Team => {
  const participants = team.participants
    .map((row) => toParticipant(row, bwsSettings, row.userId === team.captainUserId))
    .toSorted(compareTeamParticipants);

  const rank = Math.round(
    participants.reduce((sum, participant) => sum + participant.rank, 0) / participants.length,
  );

  return {
    id: team.id,
    name: team.name,
    avatar: team.avatar,
    participants,
    rank,
  };
};

export default defineTournamentHandler(async (_, { tournament }) => {
  if (tournament.type !== "teams") {
    const participants = await getSoloParticipants(tournament.id);

    return {
      type: "solo" as const,
      participants: participants.map((row) => toParticipant(row, tournament.bwsSettings)),
    };
  }

  const teams = await getTeams(tournament.id);

  return {
    type: "teams" as const,
    data: teams
      .filter((team) => team.participants.length > 0)
      .map((team) => toTeam(team, tournament.bwsSettings)),
  };
});
