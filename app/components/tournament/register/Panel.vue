<script setup lang="ts">
import dayjs from "dayjs";
import { myRanksQuery } from "~~/app/queries/rank";
import type { Tournament } from "~~/shared/validation/tournament";
import type { TournamentRegistration } from "~~/shared/validation/tournament/registration";

import { useTournamentRegistration } from "~/mutations/registrations";

type PlayerRegsStatus =
  | {
      status: "not-started";
      date: Date;
    }
  | {
      status: "open" | "closed";
    };

const { tournament, registration } = defineProps<{
  tournament: Tournament;
  registration: TournamentRegistration | null;
}>();

const playerRegs = computed<PlayerRegsStatus>(() => {
  if (!tournament.tournamentDates.playerRegs) return { status: "closed" };

  const { start, end } = tournament.tournamentDates.playerRegs;

  const regsNotStarted = dayjs().isBefore(start);
  if (regsNotStarted) {
    return {
      status: "not-started",
      date: dayjs(start).toDate(),
    };
  }

  const regsClosed = dayjs().isAfter(end);
  if (regsClosed) {
    return {
      status: "closed",
    };
  }

  return {
    status: "open",
  };
});

const { user } = useUserSession();

const { data: ranks } = useQuery(() => myRanksQuery());

const inRankRange = computed(() => {
  if (tournament.isOpenRank) return true;

  if (!ranks.value) return false;
  const rank = ranks.value.osuRank ?? 0;

  return rank >= (tournament.upperRankLimit ?? 0) && rank <= (tournament.lowerRankLimit ?? 0);
});

const regsEnd = computed(() => tournament.tournamentDates.playerRegs?.end ?? new Date());

const { soloRegister, isRegistering, revokeRegistration, isRevoking } = useTournamentRegistration();

const menuOpened = ref(false);
const warningModalOpened = ref(false);
const confirmModalOpened = ref(false);

watchEffect(() => {
  if (playerRegs.value.status === "closed") menuOpened.value = false;
});

const handleSignUp = async () => {
  if (!inRankRange.value && !warningModalOpened.value) {
    warningModalOpened.value = true;
    return;
  }

  await soloRegister().then(() => {
    warningModalOpened.value = false;
    menuOpened.value = false;
  });
};

const handleRevoke = async () => {
  await revokeRegistration().then(() => {
    confirmModalOpened.value = false;
    menuOpened.value = false;
  });
};

const agreedToRules = ref(false);
</script>

<template>
  <div class="flex flex-col gap-2">
    <template v-if="!registration">
      <span
        v-if="playerRegs.status === 'not-started'"
        class="text-muted-foreground text-center text-xs"
      >
        Registration opens
        <NuxtTime locale="en-US" :datetime="playerRegs.date" relative />
      </span>
      <Button
        v-if="tournament.type === 'solo'"
        @click="menuOpened = !menuOpened"
        :disabled="playerRegs.status !== 'open'"
        :class="cn('flex h-10 w-full gap-1', { 'rounded-b-none': menuOpened })"
      >
        {{ tournament.type === "solo" ? "Player" : "Team" }} registration
        <span v-if="playerRegs.status === 'closed'" class="contents">closed</span>
        <Icon v-else-if="playerRegs.status === 'open'" name="fa7-solid:chevron-down" />
      </Button>
      <Button v-else-if="playerRegs.status !== 'open'" disabled class="flex h-10 w-full gap-1">
        Team registration
        <span v-if="playerRegs.status === 'closed'" class="contents">closed</span>
      </Button>
      <NuxtLink
        v-else
        :to="{ name: 'tournaments-slug-register', params: { slug: tournament.slug } }"
      >
        <Button :class="cn('flex h-10 w-full gap-1')"> Team registration </Button>
      </NuxtLink>

      <div
        v-if="menuOpened"
        class="bg-sidebar -mt-2 flex max-h-50 w-full flex-col gap-4 rounded-md rounded-t-none p-3 text-xs"
      >
        <TournamentRegisterRankRow :tournament="tournament" />

        <div class="flex items-center gap-2">
          <Checkbox v-model="agreedToRules" name="rules-checkbox" id="rules-checkbox" />
          <label for="rules-checkbox">I've read and agree to the rules of the tournament</label>
        </div>
        <Button
          variant="secondary"
          :disabled="!agreedToRules || isRegistering"
          class="h-6 w-full text-xs"
          @click="handleSignUp"
        >
          <Spinner v-if="isRegistering" />
          <span v-else>Sign up</span>
        </Button>
      </div>
    </template>

    <template v-else>
      <Button
        @click="menuOpened = !menuOpened"
        :disabled="playerRegs.status === 'closed'"
        :class="cn('flex h-10 w-full gap-1', { 'rounded-b-none': menuOpened })"
        variant="secondary"
      >
        <Icon name="fa7-solid:circle-check" class="text-green-500" />
        You're registered
        <Icon
          v-show="!menuOpened && playerRegs.status !== 'closed'"
          name="fa7-solid:chevron-down"
        />
        <Icon v-show="menuOpened" name="fa7-solid:chevron-up" />
      </Button>
      <div
        v-if="menuOpened"
        class="bg-sidebar -mt-2 flex max-h-50 w-full flex-col gap-4 rounded-md rounded-t-none p-3 text-xs"
      >
        <TournamentRegisterRankRow :tournament="tournament" />

        <template v-if="tournament.type === 'solo'">
          <p class="text-muted-foreground text-center text-xs">
            Your registration can be revoked until the end of player registration
            <NuxtTime :datetime="regsEnd" relative />.
          </p>
          <Button
            variant="destructive"
            :disabled="isRevoking"
            class="h-6 w-full text-xs"
            @click="confirmModalOpened = true"
          >
            Revoke registration
          </Button>
        </template>
        <template v-else-if="registration.team">
          <div
            v-if="registration.team.captainUserId === Number(user?.id)"
            class="flex flex-col gap-2"
          >
            <p class="text-muted-foreground text-center text-xs">
              You are the captain of the team
              <span class="font-bold">{{ registration.team.name }}</span>
            </p>
            <div class="flex w-full gap-2">
              <Button variant="outline" class="h-6 flex-1 text-xs"> Manage team </Button>
              <Button
                variant="destructive"
                :disabled="isRevoking"
                class="h-6 flex-1 text-xs"
                @click="confirmModalOpened = true"
              >
                Revoke registration
              </Button>
            </div>
          </div>
          <div v-else class="text-muted-foreground flex w-full flex-col gap-1 text-center">
            <p>
              You are a member of the team
              <span class="font-bold">{{ registration.team.name }}</span>
            </p>
            <p>
              If you wish to change your team or revoke your registration, please contact the
              captain or the tournament host/admins.
            </p>
          </div>
        </template>
      </div>
    </template>
  </div>

  <TournamentRegisterRankWarningDialog
    v-model:open="warningModalOpened"
    :isRegistering="isRegistering"
    @confirm="handleSignUp"
  />
  <TournamentRegisterRevokeConfirmDialog
    v-model:open="confirmModalOpened"
    :isRevoking="isRevoking"
    @confirm="handleRevoke"
  />
</template>
