<script setup lang="ts">
import { buildUrl } from "~/lib/utils";
import type { HostStaffInvite, UserStaffInvite } from "~/types/staff-invite";

type StaffInviteProps = {
  pending?: boolean;
} & ({ variant: "host"; invite: HostStaffInvite } | { variant: "user"; invite: UserStaffInvite });

const { pending = false, ...props } = defineProps<StaffInviteProps>();

const emit = defineEmits<{
  accept: [id: number];
  reject: [id: number];
  revoke: [id: number];
}>();

const isPending = computed(() => props.invite.status === "pending");
</script>

<template>
  <Item class="bg-sidebar">
    <ItemMedia>
      <Avatar class="size-12 rounded-md">
        <template v-if="props.variant === 'host'">
          <AvatarImage :src="buildUrl.userAvatar(props.invite.user.osuId)" />
          <AvatarFallback class="rounded-md">{{ props.invite.user.username[0] }}</AvatarFallback>
        </template>
        <template v-else>
          <AvatarImage v-if="props.invite.tournament.logo" :src="props.invite.tournament.logo" />
          <AvatarFallback class="rounded-md">
            {{ props.invite.tournament.name[0] }}
          </AvatarFallback>
        </template>
      </Avatar>
    </ItemMedia>

    <ItemContent class="min-w-0 gap-1.5">
      <ItemTitle class="w-full min-w-0">
        <template v-if="props.variant === 'host'">
          <span
            class="h-4 w-6 shrink-0 rounded-sm bg-cover bg-center"
            :style="{
              'background-image': `url(${buildUrl.countryFlag(props.invite.user.countryCode)})`,
            }"
          />
          <span class="truncate">{{ props.invite.user.username }}</span>
        </template>
        <span v-else class="truncate">{{ props.invite.tournament.name }}</span>
      </ItemTitle>

      <div v-if="props.variant === 'user'" class="flex min-w-0 items-center gap-1.5">
        <span class="text-muted-foreground shrink-0 text-xs">Invited by</span>
        <Avatar class="size-5 rounded-sm">
          <AvatarImage :src="buildUrl.userAvatar(props.invite.sentByUser.osuId)" />
        </Avatar>
        <span
          class="h-3.5 w-5 shrink-0 rounded-sm bg-cover bg-center"
          :style="{
            'background-image': `url(${buildUrl.countryFlag(props.invite.sentByUser.countryCode)})`,
          }"
        />
        <span class="truncate text-sm font-medium">{{ props.invite.sentByUser.username }}</span>
      </div>

      <p v-if="props.invite.roles.length" class="text-muted-foreground text-sm capitalize">
        {{ props.invite.roles.join(", ") }}
      </p>
    </ItemContent>

    <span v-if="!isPending" class="shrink-0 self-center text-sm font-medium capitalize">
      {{ props.invite.status }}
    </span>

    <ItemActions v-if="isPending" class="w-full justify-end sm:w-auto">
      <template v-if="props.variant === 'host'">
        <Button
          variant="outline"
          size="sm"
          :disabled="pending"
          @click="emit('revoke', props.invite.id)"
        >
          <Icon name="fa7-solid:ban" />
          Revoke
        </Button>
      </template>
      <template v-else>
        <Button
          variant="outline"
          size="sm"
          :disabled="pending"
          @click="emit('reject', props.invite.id)"
        >
          <Icon name="fa7-solid:x" />
          Reject
        </Button>
        <Button size="sm" :disabled="pending" @click="emit('accept', props.invite.id)">
          <Icon name="fa7-solid:check" />
          Accept
        </Button>
      </template>
    </ItemActions>
  </Item>
</template>
