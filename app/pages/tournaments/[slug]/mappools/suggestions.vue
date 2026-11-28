<script setup lang="ts">
import { useRouteQuery } from "@vueuse/router";
import type { MappoolSlot } from "~~/shared/validation/tournament/mappools";

import { configureMappoolMutation, updateMappoolMutation } from "~/mutations/mappools";
import { mapppoolSuggestionsQuery } from "~/queries/mappools";
import { roundsQuery } from "~/queries/rounds";
import { apiErrorMessage } from "~/utils/api";

const route = useRoute("tournaments-slug");

const { data: rounds, refresh } = useQuery(() => roundsQuery({ slug: route.params.slug }));

await refresh();

const activeRound = computed(() => rounds.value?.[0]);
const selectedRoundId = useRouteQuery("roundId", activeRound.value?.id, {
  transform: Number,
  mode: "push",
});

const enabled = computed(() => !!selectedRoundId.value);

const { state: mappool } = useQuery(() => ({
  ...mapppoolSuggestionsQuery({ slug: route.params.slug, roundId: selectedRoundId.value! }),
  enabled: enabled.value,
}));

const mappoolData = computed(() =>
  mappool.value.status === "success" ? mappool.value.data?.mappool : undefined,
);
const mappoolEntries = computed(() => mappool.value.data?.entries ?? []);

const { mutateAsync: configureMappool, error: configError } = useMutation(
  configureMappoolMutation(),
);
const { mutateAsync: updateMappool, error: updateError } = useMutation(updateMappoolMutation());

const configOpen = ref(false);
const editingMappool = computed(() => mappoolData.value !== null);

const configureError = computed(() => configError.value || updateError.value);

const handleConfigureMappool = async (values: { mappoolSlots: MappoolSlot[] }) => {
  if (mappoolData.value) {
    await updateMappool({
      poolId: mappoolData.value.id,
      roundId: selectedRoundId.value!,
      data: { mappoolSlots: values.mappoolSlots },
    });
  } else {
    await configureMappool({
      roundId: selectedRoundId.value!,
      mappoolSlots: values.mappoolSlots,
    });
  }
  configOpen.value = false;
};
</script>

<template>
  <h1 class="text-2xl">Mappools</h1>
  <template v-if="!activeRound">
    <p>In order to start mappooling, you need to configure a round first.</p>
    <NuxtLink :to="`/tournaments/${route.params.slug}/rounds`">
      <Button>Configure rounds</Button>
    </NuxtLink>
  </template>
  <template v-else>
    <Tabs v-model="selectedRoundId" v-slot="{ modelValue }" class="min-h-0 flex-1">
      <div class="mt-2 flex items-center justify-between gap-2">
        <TabsList>
          <TabsTrigger v-for="round in rounds?.toReversed()" :key="round.id" :value="round.id">
            {{ round.name }}
            <Icon v-if="mappoolData?.finalizedAt !== null" name="fa7-solid:check"></Icon>
          </TabsTrigger>
        </TabsList>
        <Button :disabled="mappoolData?.finalizedAt !== null" size="sm" @click="configOpen = true">
          <Icon name="fa7-solid:gear" />
          {{ mappoolData ? "Mappool configuration" : "Configure mappool" }}
        </Button>
      </div>
      <TabsContent
        class="flex min-h-0 flex-1 flex-col"
        v-if="modelValue && mappool.status === 'success'"
        :value="modelValue"
      >
        <p v-if="!mappoolData" class="text-muted-foreground">
          This round has no mappool configured yet.
        </p>
        <DnDProvider v-else>
          <!-- <Transition
          mode="out-in"
          enter-from-class="opacity-0"
          leave-to-class="opacity-0"
          enter-active-class="transition-opacity duration-200"
          leave-active-class="transition-opacity duration-200"
        > -->
          <TournamentMappoolsSuggestionsList
            :key="selectedRoundId"
            :roundId="selectedRoundId"
            :mappoolId="mappoolData.id"
            :mappoolSlots="mappoolData.mappoolSlots"
            :mappoolSuggestions="mappoolEntries"
            :finalizedAt="mappoolData.finalizedAt"
          />
          <!-- </Transition> -->
        </DnDProvider>
      </TabsContent>
    </Tabs>

    <Dialog v-model:open="configOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{{
            editingMappool ? "Mappool configuration" : "Configure mappool"
          }}</DialogTitle>
          <DialogDescription>Named slots with the number of maps in each.</DialogDescription>
        </DialogHeader>
        <TournamentMappoolsMappoolForm
          :key="mappoolData?.id ?? 'new'"
          :initial="mappoolData ? { mappoolSlots: mappoolData.mappoolSlots } : undefined"
          @submit="handleConfigureMappool"
        />
        <span v-if="configureError" class="text-destructive text-xs">
          {{ apiErrorMessage(configureError) }}
        </span>
      </DialogContent>
    </Dialog>
  </template>
</template>
