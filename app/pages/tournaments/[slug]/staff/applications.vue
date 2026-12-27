<script setup lang="ts">
import { toast } from "vue-sonner";
import type { StaffRole } from "~~/shared/validation/staff-registration";

import AcceptRolesPopover from "~/components/tournament/staff/AcceptRolesPopover.vue";
import { buildUrl } from "~/lib/utils";
import { staffApplicationQuery } from "~/queries/staff-applications";

const route = useRoute("tournaments-slug");

const { data, error, isPending, refetch, refresh } = useQuery(
  staffApplicationQuery({ slug: route.params.slug }),
);

await refresh();

const applications = computed(() => data.value ?? []);

const selected = ref(0);
const current = computed(() => applications.value[selected.value]);

const acceptStaffApplication = useMutation({
  mutation: (roles: StaffRole[]) =>
    $fetch(`/api/tournaments/${route.params.slug}/staff-application/${current.value?.id}/accept`, {
      method: "POST",
      body: roles,
    }),
  onSuccess: () => {
    toast.success("Staff application accepted");
    refetch();
  },
});

const rejectStaffApplication = useMutation({
  mutation: (id: number) =>
    $fetch(`/api/tournaments/${route.params.slug}/staff-application/${id}/reject`, {
      method: "DELETE",
    }),
  onSuccess: () => {
    toast.success("Staff application rejected");
    refetch();
  },
});
</script>

<template>
  <div class="flex h-full min-h-0 flex-col">
    <div
      v-if="isPending"
      aria-busy="true"
      class="flex min-h-0 flex-1 overflow-hidden rounded-md border"
    >
      <div class="bg-sidebar flex w-64 shrink-0 flex-col gap-3 border-r p-3">
        <div v-for="i in 4" :key="i" class="flex items-center gap-3">
          <Skeleton class="size-9 shrink-0 rounded-md" />
          <div class="flex flex-1 flex-col gap-1.5">
            <Skeleton class="h-3.5 w-28" />
            <Skeleton class="h-3 w-20" />
          </div>
        </div>
      </div>
      <div class="flex flex-1 flex-col gap-4 p-4">
        <div class="flex items-center gap-4">
          <Skeleton class="size-14 shrink-0 rounded-md" />
          <div class="flex flex-col gap-2">
            <Skeleton class="h-4 w-36" />
            <Skeleton class="h-3 w-24" />
          </div>
        </div>
        <Skeleton class="h-24 w-full" />
      </div>
    </div>

    <div
      v-else-if="applications.length"
      class="flex min-h-0 flex-1 overflow-hidden rounded-md border"
    >
      <div class="bg-sidebar w-64 shrink-0 overflow-y-auto border-r">
        <button
          v-for="(applicant, i) in applications"
          :key="applicant.id"
          class="flex w-full items-center gap-3 border-b px-3 py-2.5 text-left last:border-b-0"
          :class="i === selected ? 'bg-accent' : 'hover:bg-accent/50'"
          @click="selected = i"
        >
          <Avatar class="size-9 shrink-0 rounded-md">
            <AvatarImage :src="buildUrl.userAvatar(applicant.user.osuId)" />
          </Avatar>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium">{{ applicant.user.username }}</p>
            <p class="text-muted-foreground truncate text-xs capitalize">
              {{ applicant.roles.join(", ") }}
            </p>
          </div>
          <Icon
            name="fa7-solid:chevron-right"
            class="size-3.5 shrink-0"
            :class="i === selected ? 'text-primary' : 'text-muted-foreground'"
          />
        </button>
      </div>

      <div v-if="current" :key="current.id" class="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div class="flex min-h-0 flex-1 flex-col">
          <div class="flex items-center gap-4 border-b p-4">
            <Avatar class="size-14 shrink-0 rounded-md">
              <AvatarImage :src="buildUrl.userAvatar(current.user.osuId)" />
            </Avatar>
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <NuxtLink
                  class="hover:text-primary truncate text-lg font-semibold transition-colors hover:underline"
                  :href="buildUrl.userProfile(current.user.osuId)"
                  external
                  target="_blank"
                >
                  {{ current.user.username }}
                </NuxtLink>
              </div>
              <p
                v-if="current.user.discord"
                class="text-muted-foreground flex items-center gap-1 text-xs"
              >
                <Icon name="fa7-brands:discord" />
                {{ current.user.discord.username }}
              </p>
            </div>
          </div>

          <div class="border-b p-4">
            <h3 class="mb-2 text-sm font-medium">Applied roles</h3>
            <p v-if="current.roles.length" class="text-sm capitalize">
              {{ current.roles.join(", ") }}
            </p>
            <p v-else class="text-muted-foreground text-sm">—</p>
          </div>

          <div class="overflow-y-auto p-4">
            <h3 class="mb-2 text-sm font-medium">Past experience</h3>
            <p
              v-if="current.notes"
              class="text-sm leading-relaxed wrap-break-word whitespace-pre-wrap"
            >
              {{ current.notes }}
            </p>
            <p v-else class="text-muted-foreground text-sm italic">No past experience listed.</p>
          </div>
        </div>

        <div class="bg-sidebar/50 flex items-center justify-end gap-2 p-4">
          <Button variant="outline" @click="rejectStaffApplication.mutate(current.id)">
            <Icon name="fa7-solid:x" />
            Reject
          </Button>
          <AcceptRolesPopover
            v-if="current"
            :applicant="{ username: current.user.username, roles: current.roles as StaffRole[] }"
            @confirm="acceptStaffApplication.mutate"
          >
            <Button>
              <Icon name="fa7-solid:check" />
              Accept
            </Button>
          </AcceptRolesPopover>
        </div>
      </div>
    </div>

    <Empty v-else-if="error" class="rounded-md border">
      <EmptyHeader>
        <EmptyDescription>Couldn't load applications.</EmptyDescription>
      </EmptyHeader>
      <Button variant="outline" size="sm" @click="refetch()">Try again</Button>
    </Empty>

    <Empty v-else class="rounded-md border">
      <EmptyHeader>
        <EmptyDescription>No staff applications yet.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  </div>
</template>
