<script setup lang="ts">
import { $fetch } from "#imports";

const route = useRoute("tournaments-slug-staff-invites");

const { data } = useQuery({
  key: () => ["staff", "invites", route.params.slug],
  query: () =>
    $fetch(`/api/invites/${route.params.slug}/list`, {
      headers: useRequestHeaders(["cookie"]),
    }),
});

const invites = computed(() => data.value ?? []);
</script>

<template>
  <ItemGroup v-if="invites.length" class="gap-2">
    <TournamentStaffInvite
      v-for="invite in invites"
      :key="invite.id"
      variant="host"
      :invite="invite"
    />
  </ItemGroup>

  <div v-else class="flex min-h-0 flex-1 items-center justify-center rounded-md border">
    <p class="text-muted-foreground text-sm">No staff invites yet.</p>
  </div>
</template>
