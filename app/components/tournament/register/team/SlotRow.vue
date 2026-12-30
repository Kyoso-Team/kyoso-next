<script setup lang="ts">
import { refDebounced } from "@vueuse/core";
import type { ResolvedOsuUser } from "~~/shared/types";

import { $fetch } from "#build/fetch";
import { buildUrl } from "~/lib/utils";
import { OSU_USERS_QUERY_KEYS } from "~/queries/users";

const { isDuplicate, slotNumber } = defineProps<{
  isDuplicate: boolean;
  slotNumber: number;
}>();

const emit = defineEmits<{
  resolved: [user: ResolvedOsuUser | null];
}>();

const raw = ref<number>();
const osuId = refDebounced(raw, 300);

const {
  state: osuUser,
  asyncStatus,
  isPlaceholderData,
} = useQuery({
  key: () => OSU_USERS_QUERY_KEYS.byOsuId(osuId.value!),
  query: () =>
    $fetch(`/api/users/osu/${osuId.value}`, {
      method: "POST",
      headers: useRequestHeaders(["cookie"]),
    }),
  staleTime: Infinity,
  enabled: () => osuId.value !== undefined && osuId.value !== null,
  placeholderData: (prev) => prev,
});

watch(
  () =>
    !isPlaceholderData.value && osuUser.value.status === "success"
      ? (osuUser.value.data ?? null)
      : null,
  (data) => {
    emit("resolved", data ? { ...data, avatarUrl: buildUrl.userAvatar(data.osuId) } : null);
  },
  { immediate: true },
);

const showPreview = computed(
  () =>
    asyncStatus.value === "loading" ||
    osuUser.value.status === "success" ||
    osuUser.value.status === "error",
);

const formatRank = (rank: number | null) =>
  rank === null ? "Unranked" : `#${rank.toLocaleString()}`;
</script>

<template>
  <div class="rounded-md px-2 py-2 sm:flex sm:items-center sm:gap-3">
    <div class="flex items-center gap-3">
      <span
        class="bg-primary/10 text-primary flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums"
      >
        {{ slotNumber }}
      </span>
      <Input
        v-model="raw"
        :id="`player-${slotNumber}-osu-id`"
        :name="`player-${slotNumber}-osu-id`"
        :aria-label="`Player ${slotNumber} osu! ID`"
        :aria-invalid="osuUser.status === 'error'"
        autocomplete="off"
        class="h-9 w-full sm:w-36 sm:shrink-0"
        placeholder="osu! ID"
        inputmode="numeric"
      />
    </div>

    <div
      v-if="showPreview"
      class="mt-2 flex min-w-0 items-center gap-2 pl-9 sm:mt-0 sm:flex-1 sm:pl-0"
    >
      <Spinner v-if="asyncStatus === 'loading'" class="size-4" />
      <template v-else-if="osuUser.status === 'success'">
        <Avatar class="size-9">
          <AvatarImage :src="buildUrl.userAvatar(osuUser.data.osuId)" />
        </Avatar>
        <span
          :style="{
            'background-image': `url(${buildUrl.countryFlag(osuUser.data.countryCode)})`,
          }"
          class="size-6 shrink-0"
        />
        <span class="truncate text-sm font-medium">{{ osuUser.data.username }}</span>
        <span
          class="text-muted-foreground ml-auto flex shrink-0 items-center gap-1.5 text-xs tabular-nums"
        >
          {{ formatRank(osuUser.data.osuRank) }}
          <span class="flex w-3.5 shrink-0 justify-center">
            <Icon
              v-if="isDuplicate"
              name="fa7-solid:triangle-exclamation"
              class="size-3.5 text-orange-500"
              role="img"
              aria-label="Duplicate player"
              title="Duplicate player"
            />
          </span>
        </span>
      </template>
      <span v-else-if="osuUser.status === 'error'" class="text-destructive text-xs">
        Player not found
      </span>
    </div>
  </div>
</template>
