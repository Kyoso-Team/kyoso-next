import type { InferEnum } from "drizzle-orm";
import type { InviteStatus } from "~~/server/database/schema";

export type StaffInviteUser = {
  username: string;
  osuId: number;
  countryCode: string;
};

export type StaffInviteTournament = {
  name: string;
  logo: string;
};

export type StaffInviteBase = {
  id: number;
  roles: string[];
  status: InferEnum<typeof InviteStatus>;
};

export type HostStaffInvite = StaffInviteBase & {
  user: StaffInviteUser;
};

export type UserStaffInvite = StaffInviteBase & {
  sentByUser: StaffInviteUser;
  tournament: StaffInviteTournament;
};
