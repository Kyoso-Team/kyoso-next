<script setup lang="ts">
import {
  Form,
  Field as FormField,
  setInput,
  useField,
  useForm,
  type SubmitHandler,
} from "@formisch/vue";
import dayjs from "dayjs";
import type { ResolvedOsuUser } from "~~/shared/types";
import { tournamentTeamRegistrationCreateSchema } from "~~/shared/validation/tournament/registration";

import TeamSlotRow from "~/components/tournament/register/team/SlotRow.vue";
import { isInvalid } from "~/components/ui/field/utils";
import { buildUrl } from "~/lib/utils";
import { useTournamentRegistration } from "~/mutations/registrations";
import { registrationBySlugQuery } from "~/queries/registrations";

const slug = useRoute("tournaments-slug-register").params.slug;

const { tournament } = useTournament();
const { user } = useUserSession();

const { state: registerData, refresh: registerRefresh } = useQuery(() =>
  registrationBySlugQuery({ slug }),
);
await registerRefresh();

watchEffect(() => {
  if (tournament.value?.data && tournament.value.data.type !== "teams") {
    navigateTo({ name: "tournaments-slug", params: { slug } });
  }
});

const form = useForm({
  schema: tournamentTeamRegistrationCreateSchema(tournament.value.data?.minTeamSize ?? 2),
  validate: "blur",
  revalidate: "input",
});

const minTeamSize = computed(() => tournament.value.data?.minTeamSize ?? 0);

const teammateSlotCount = computed(() => {
  const maxTeamSize = tournament.value.data?.maxTeamSize;

  return !maxTeamSize ? 0 : maxTeamSize - 1;
});

const teammates = ref<(ResolvedOsuUser | null)[]>([]);

watch(
  teammateSlotCount,
  (count) => {
    teammates.value = Array.from({ length: count }, () => null);
  },
  { immediate: true },
);

const onResolved = (index: number, user: ResolvedOsuUser | null) => {
  teammates.value[index] = user;
};

const captain = computed<ResolvedOsuUser | null>(() => {
  return user.value
    ? {
        osuId: user.value.osuId,
        username: user.value.name,
        countryCode: user.value.countryCode,
        osuRank: null,
        avatarUrl: buildUrl.userAvatar(user.value.osuId),
      }
    : null;
});

const resolvedPlayers = computed<ResolvedOsuUser[]>(() => {
  const resolvedTeammates = teammates.value.flatMap((user) => (user ? [user] : []));

  return captain.value ? [captain.value, ...resolvedTeammates] : resolvedTeammates;
});

const duplicateOsuIds = computed(() => {
  const seen = new Set<number>();
  const duplicates = new Set<number>();

  for (const player of resolvedPlayers.value) {
    if (seen.has(player.osuId)) duplicates.add(player.osuId);
    seen.add(player.osuId);
  }

  return duplicates;
});

const uniquePlayerCount = computed(
  () => new Set(resolvedPlayers.value.map((player) => player.osuId)).size,
);

const missingPlayerCount = computed(() => Math.max(0, minTeamSize.value - uniquePlayerCount.value));

watch(
  resolvedPlayers,
  (players) => {
    setInput(form, { path: ["playerIds"], input: players.map((player) => player.osuId) });
  },
  { immediate: true },
);

const nameField = useField(form, { path: ["name"] });

const isNameSet = computed(() => (nameField.input ?? "").trim().length >= 2);
const isNameInvalid = computed(() => isInvalid(nameField));
const rowDuplicates = computed(() =>
  teammates.value.map((user) => (user ? duplicateOsuIds.value.has(user.osuId) : false)),
);
const isUnique = computed(() => duplicateOsuIds.value.size === 0);

const missingHints = computed(() => {
  const hints: string[] = [];

  if (!isNameSet.value && !isNameInvalid.value) hints.push("Enter a team name.");

  if (missingPlayerCount.value > 0) {
    const noun = missingPlayerCount.value === 1 ? "player" : "players";
    hints.push(`Add ${missingPlayerCount.value} more ${noun}.`);
  }

  if (!isUnique.value) hints.push("Each player can only be added once.");

  return hints;
});

const avatarPreview = ref<string | null>(null);

const agreedToRules = ref(false);

const onAvatarChange = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0];

  if (!file) return;

  if (avatarPreview.value) URL.revokeObjectURL(avatarPreview.value);
  avatarPreview.value = URL.createObjectURL(file);
};

const playerRegs = computed(() => tournament.value.data?.tournamentDates.playerRegs);

const regsClosed = computed(() => {
  const end = playerRegs.value?.end;

  return !end || dayjs().isAfter(end);
});

const regsNotStarted = computed(() => {
  const start = playerRegs.value?.start;

  return !!start && dayjs().isBefore(start);
});

const regsStart = computed(() => playerRegs.value?.start);

const canSubmit = computed(
  () =>
    !regsClosed.value &&
    !regsNotStarted.value &&
    agreedToRules.value &&
    isNameSet.value &&
    isUnique.value &&
    uniquePlayerCount.value >= minTeamSize.value,
);

const { teamRegister, isTeamRegistering } = useTournamentRegistration();

const submitForm: SubmitHandler<ReturnType<typeof tournamentTeamRegistrationCreateSchema>> = async (
  values,
) => {
  await teamRegister(values);
};
</script>

<template>
  <div
    v-if="
      tournament.status === 'success' &&
      tournament.data.type === 'teams' &&
      !registerData.data &&
      !regsClosed &&
      !regsNotStarted
    "
    class="scrollbar-thumb-primary/80 scrollbar-track-none min-h-0 flex-1 scrollbar-thin scrollbar-gutter-stable overflow-y-auto"
  >
    <Form :of="form" class="mx-auto flex w-full max-w-5xl flex-col gap-4" @submit="submitForm">
      <div class="flex flex-col gap-1">
        <h1 class="text-2xl font-bold">Register team</h1>
        <p class="text-muted-foreground text-sm">{{ tournament.data.name }}</p>
      </div>

      <div class="flex flex-col gap-4 lg:flex-row lg:items-start">
        <Card class="w-full min-w-0 lg:flex-1">
          <CardHeader>
            <div class="flex items-center justify-between gap-4">
              <h2 class="leading-none font-medium">Roster</h2>
              <span class="text-muted-foreground text-sm tabular-nums">
                {{ uniquePlayerCount }} of {{ tournament.data.maxTeamSize }} players
              </span>
            </div>
            <CardDescription v-if="minTeamSize > 0">
              At least {{ minTeamSize }} players
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div v-if="captain" class="bg-muted/50 flex items-center gap-3 rounded-md px-2 py-2">
              <span
                class="bg-primary/10 text-primary flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums"
              >
                1
              </span>
              <div class="flex min-w-0 flex-1 items-center gap-2">
                <Avatar class="size-9">
                  <AvatarImage :src="captain.avatarUrl" alt="" />
                </Avatar>
                <span class="truncate text-sm font-medium">{{ captain.username }}</span>
                <span class="text-muted-foreground ml-auto shrink-0 text-xs whitespace-nowrap">
                  You (captain)
                </span>
              </div>
            </div>

            <TeamSlotRow
              v-for="i in teammateSlotCount"
              :key="i"
              :slot-number="i + 1"
              :is-duplicate="rowDuplicates[i - 1] ?? false"
              @resolved="(user) => onResolved(i - 1, user)"
            />
          </CardContent>
        </Card>

        <div class="flex w-full flex-col gap-4 lg:w-72 lg:shrink-0">
          <Card>
            <CardContent class="flex flex-col gap-6">
              <label class="group flex cursor-pointer flex-col items-center gap-2">
                <input
                  id="team-avatar"
                  name="team-avatar"
                  type="file"
                  accept="image/*"
                  class="peer sr-only"
                  @change="onAvatarChange"
                />
                <span
                  class="bg-muted hover:bg-accent peer-focus-visible:border-ring peer-focus-visible:ring-ring/50 flex size-24 items-center justify-center overflow-hidden rounded-full border-2 border-dashed transition-colors peer-focus-visible:ring-[3px]"
                >
                  <img
                    v-if="avatarPreview"
                    :src="avatarPreview"
                    alt=""
                    class="size-full object-cover"
                  />
                  <Icon v-else name="fa7-solid:camera" class="text-muted-foreground" />
                </span>
                <span class="text-muted-foreground text-xs">Team avatar (optional)</span>
              </label>

              <FormField :of="form" :path="['name']" v-slot="field">
                <Field :data-invalid="isInvalid(field)" class="gap-1.5">
                  <label :for="field.props.name" class="text-center text-sm font-medium">
                    Team name
                  </label>
                  <Input
                    v-model="field.input"
                    v-bind="field.props"
                    :id="field.props.name"
                    :aria-invalid="isInvalid(field)"
                    autocomplete="off"
                    class="text-center text-base"
                    placeholder="Unnamed team"
                    maxlength="50"
                  />
                  <FieldError
                    v-if="isInvalid(field)"
                    :errors="field.errors ?? []"
                    class="text-center"
                  />
                </Field>
              </FormField>
            </CardContent>
          </Card>

          <div class="flex flex-col gap-3">
            <div class="flex items-start gap-2">
              <Checkbox
                v-model="agreedToRules"
                name="rules-checkbox"
                id="rules-checkbox"
                class="mt-0.5"
              />
              <label for="rules-checkbox" class="text-sm"> I've read and agree to the rules </label>
            </div>

            <Button
              class="w-full"
              type="submit"
              :disabled="!canSubmit || isTeamRegistering"
              :aria-busy="isTeamRegistering"
              :aria-describedby="missingHints.length ? 'registration-hints' : undefined"
            >
              <Spinner v-if="isTeamRegistering" aria-hidden="true" />
              <span>{{ isTeamRegistering ? "Registering team" : "Register team" }}</span>
            </Button>

            <ul
              v-if="missingHints.length"
              id="registration-hints"
              class="bg-muted/50 text-foreground marker:text-muted-foreground flex list-inside list-disc flex-col gap-1 rounded-md px-3 py-2 text-sm"
              role="status"
            >
              <li v-for="hint in missingHints" :key="hint">{{ hint }}</li>
            </ul>
          </div>
        </div>
      </div>
    </Form>
  </div>

  <Empty v-else-if="registerData.data" class="flex-1">
    <EmptyHeader>
      <Icon name="fa7-solid:circle-check" class="text-green-500" size="32" />
      <EmptyTitle role="heading" aria-level="1">You're registered</EmptyTitle>
      <EmptyDescription v-if="registerData.data.team">
        {{ registerData.data.team.name }} is registered for {{ tournament.data?.name }}.
      </EmptyDescription>
      <EmptyDescription v-else>
        You're registered for {{ tournament.data?.name }}.
      </EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      <Button variant="secondary" as-child>
        <NuxtLink :to="{ name: 'tournaments-slug', params: { slug } }">
          Back to tournament
        </NuxtLink>
      </Button>
    </EmptyContent>
  </Empty>

  <Empty v-else-if="tournament.status === 'success' && regsClosed" class="flex-1">
    <EmptyHeader>
      <EmptyTitle role="heading" aria-level="1">Registration closed</EmptyTitle>
      <EmptyDescription>
        Team registration for {{ tournament.data.name }} has ended.
      </EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      <Button variant="secondary" as-child>
        <NuxtLink :to="{ name: 'tournaments-slug', params: { slug } }">
          Back to tournament
        </NuxtLink>
      </Button>
    </EmptyContent>
  </Empty>

  <Empty v-else-if="tournament.status === 'success' && regsNotStarted" class="flex-1">
    <EmptyHeader>
      <EmptyTitle role="heading" aria-level="1">Registration not open yet</EmptyTitle>
      <EmptyDescription>
        Team registration for {{ tournament.data.name }} opens
        <NuxtTime v-if="regsStart" locale="en-US" :datetime="regsStart" relative />.
      </EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      <Button variant="secondary" as-child>
        <NuxtLink :to="{ name: 'tournaments-slug', params: { slug } }">
          Back to tournament
        </NuxtLink>
      </Button>
    </EmptyContent>
  </Empty>
</template>
