<script setup lang="ts">
const route = useRoute<
  | "tournaments-slug-staff"
  | "tournaments-slug-staff-applications"
  | "tournaments-slug-staff-invites"
>();

const activeTab = computed(() => {
  switch (route.name) {
    case "tournaments-slug-staff": {
      return "staff";
    }
    case "tournaments-slug-staff-applications": {
      return "applications";
    }
    case "tournaments-slug-staff-invites": {
      return "invites";
    }
  }
});
</script>

<template>
  <NuxtLayout name="tournament">
    <Tabs :model-value="activeTab" class="min-h-0 flex-1">
      <StickyPageHeader>
        <TabsList>
          <NuxtLink :to="{ name: 'tournaments-slug-staff', params: { slug: route.params.slug } }">
            <TabsTrigger value="staff">Staff</TabsTrigger>
          </NuxtLink>
          <NuxtLink
            :to="{
              name: 'tournaments-slug-staff-applications',
              params: { slug: route.params.slug },
            }"
          >
            <TabsTrigger value="applications">Applications</TabsTrigger>
          </NuxtLink>
          <NuxtLink
            :to="{
              name: 'tournaments-slug-staff-invites',
              params: { slug: route.params.slug },
            }"
          >
            <TabsTrigger value="invites">Invites</TabsTrigger>
          </NuxtLink>
        </TabsList>
      </StickyPageHeader>
      <TabsContent :value="activeTab" class="flex min-h-0 flex-1 flex-col">
        <slot />
      </TabsContent>
    </Tabs>
  </NuxtLayout>
</template>
