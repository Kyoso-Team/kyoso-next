<script setup lang="ts">
import { $fetch } from "#build/fetch";
const route = useRoute("tournaments-slug-staff");

const { data } = useQuery({
  key: () => ["staff", route.params.slug],
  query: () =>
    $fetch(`/api/staff/${route.params.slug}/`, {
      headers: useRequestHeaders(["cookie"]),
    }),
});
</script>

<template>
  <div class="flex flex-col gap-8 pb-2">
    <div v-for="group in data" class="space-y-2">
      <h2 class="text-2xl capitalize">{{ group.role }}</h2>
      <div class="flex w-full flex-wrap gap-4">
        <TournamentStaffUserCard v-for="user in group.staff" :user="user" />
      </div>
    </div>
  </div>
</template>
