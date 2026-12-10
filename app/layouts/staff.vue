<script setup lang="ts">
const route = useRoute<
  | "tournaments-slug-staff"
  | "tournaments-slug-staff-applications"
  | "tournaments-slug-staff-invites"
>();

const activeTab = computed(() =>
  route.name === "tournaments-slug-staff-applications" ? "applications" : "staff",
);
</script>

<template>
  <NuxtLayout name="tournament">
    <Tabs :model-value="activeTab" class="min-h-0 flex-1">
      <StickyPageHeader>
        <TabsList>
          <NuxtLink :to="{ name: 'tournaments-slug-staff', params: { slug: route.params.slug } }">
            <TabsTrigger value="staff"> Staff List </TabsTrigger>
          </NuxtLink>
          <NuxtLink
            :to="{
              name: 'tournaments-slug-staff-applications',
              params: { slug: route.params.slug },
            }"
          >
            <TabsTrigger value="applications"> Applications </TabsTrigger>
          </NuxtLink>
        </TabsList>
      </StickyPageHeader>
      <TabsContent :value="activeTab" class="flex min-h-0 flex-1 flex-col">
        <slot />
      </TabsContent>
    </Tabs>
  </NuxtLayout>
</template>
