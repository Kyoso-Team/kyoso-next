<script setup lang="ts">
import type { TournamentRoundRow } from "~~/shared/validation/tournament/rounds";

import RoundForm from "~/components/tournament/rounds/RoundForm.vue";
import { configSummary, ROUND_TYPE_META } from "~/lib/rounds";
import { roundsQuery } from "~/queries/rounds";

const route = useRoute("tournaments-slug");

const { data } = useQuery(() => roundsQuery({ slug: route.params.slug }));

const rounds = computed(() => data.value);

const hasQualifierRound = computed(
  () => rounds.value?.some((round) => round.config.type === "qualifiers") ?? false,
);

const dialogOpen = ref(false);
const editingRound = ref<TournamentRoundRow | null>(null);

const openCreate = () => {
  editingRound.value = null;
  dialogOpen.value = true;
};

const openEdit = (round: TournamentRoundRow) => {
  editingRound.value = round;
  dialogOpen.value = true;
};
</script>

<template>
  <div>
    <h1 class="mb-6 text-2xl font-bold">Rounds</h1>

    <div v-if="rounds" class="flex max-w-2xl flex-col">
      <div v-for="(round, index) in rounds" :key="round.id" class="flex gap-4">
        <div class="flex w-4 shrink-0 flex-col items-center" aria-hidden="true">
          <div class="bg-border w-px flex-1" :class="{ invisible: index === 0 }" />
          <div
            class="border-muted-foreground/50 bg-card my-2 size-2.5 shrink-0 rounded-full border-2"
          />
          <div class="bg-border w-px flex-1" />
        </div>

        <div class="min-w-0 flex-1 py-1.5">
          <button
            type="button"
            class="bg-card hover:bg-muted/40 focus-visible:ring-ring flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
            :aria-label="`Edit ${round.name}`"
            @click="openEdit(round)"
          >
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-medium">{{ round.name }}</span>
                <Badge
                  v-if="
                    round.name.trim().toLowerCase() !==
                    ROUND_TYPE_META[round.config.type].label.toLowerCase()
                  "
                  variant="secondary"
                >
                  {{ ROUND_TYPE_META[round.config.type].label }}
                </Badge>
              </div>
              <p class="text-muted-foreground mt-1 text-xs">
                {{ configSummary(round.config).join(" · ") }}
              </p>
            </div>
            <Icon name="fa7-solid:pen" class="text-muted-foreground size-3.5 shrink-0" />
          </button>
        </div>
      </div>

      <div v-if="rounds.length > 0" class="flex gap-4">
        <div class="flex w-4 shrink-0 flex-col items-center" aria-hidden="true">
          <div class="bg-border w-px flex-1" />
          <div class="border-muted-foreground/30 my-2 size-2.5 shrink-0 rounded-full border-2" />
          <div class="w-px flex-1" />
        </div>

        <div class="min-w-0 flex-1 py-1.5">
          <button
            type="button"
            class="hover:bg-muted/40 text-muted-foreground hover:text-foreground focus-visible:ring-ring flex w-full items-center gap-2 rounded-xl border border-dashed px-4 py-2.5 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
            @click="openCreate"
          >
            <Icon name="fa7-solid:plus" class="size-3.5" />
            Add round
          </button>
        </div>
      </div>

      <button
        v-else
        type="button"
        class="hover:bg-muted/40 text-muted-foreground hover:text-foreground focus-visible:ring-ring flex w-full items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-8 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
        @click="openCreate"
      >
        <Icon name="fa7-solid:plus" class="size-3.5" />
        Add first round
      </button>
    </div>

    <div v-else class="flex max-w-2xl flex-col gap-3" aria-label="Loading rounds">
      <Skeleton v-for="i in 3" :key="i" class="h-20 w-full rounded-xl" />
    </div>

    <Dialog v-model:open="dialogOpen">
      <DialogContent>
        <DialogHeader class="text-left">
          <DialogTitle>{{ editingRound ? "Edit round" : "Add round" }}</DialogTitle>
          <DialogDescription class="sr-only">
            {{ editingRound ? `Edit ${editingRound.name}` : "Add a tournament round" }}
          </DialogDescription>
        </DialogHeader>
        <RoundForm
          :key="editingRound?.id ?? 'new'"
          :round="editingRound"
          :has-qualifier-round="hasQualifierRound"
          @close="dialogOpen = false"
        />
      </DialogContent>
    </Dialog>
  </div>
</template>
