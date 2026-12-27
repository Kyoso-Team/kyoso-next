<script setup lang="ts">
import { toast } from "vue-sonner";
import type { UpdateTournament } from "~~/shared/validation/tournament";

import { $fetch } from "#build/fetch";

const route = useRoute("tournaments-slug");
const { data: tournament, refresh } = useTournament();

const { mutate: updateTournament } = useMutation({
  mutation: async (values: UpdateTournament) => {
    await $fetch(`/api/tournaments/${route.params.slug}`, {
      method: "PATCH",
      body: values,
    }).then(async () => {
      toast.info("Tournament updated");
      await refresh();
    });
  },
});
</script>

<template>
  <div v-if="tournament" class="relative flex gap-3">
    <Tabs default-value="general" class="flex w-full flex-col gap-4 pb-4">
      <StickyPageHeader>
        <TabsList class="w-fit">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="rules">Rules</TabsTrigger>
        </TabsList>
      </StickyPageHeader>
      <TabsContent value="general" class="mt-0 flex flex-col gap-8">
        <TournamentGeneralSettings @submit="updateTournament" :tournament="tournament" />
        <TournamentDateSettings :dates="tournament.tournamentDates" />
        <TournamentLinksSettings :links="tournament.links" />
      </TabsContent>
      <TabsContent value="rules" class="mt-0">
        <TournamentRulesEditor :key="tournament.slug" :slug="tournament.slug" />
      </TabsContent>
    </Tabs>
    <!-- <TournamentRequirementsChecklist /> -->
  </div>
</template>
