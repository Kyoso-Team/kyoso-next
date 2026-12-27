<script setup lang="ts">
import { buildUrl } from "~/lib/utils";

defineProps<{
  user: {
    username: string;
    osuId: number;
    countryCode: string;
    roles: string[];
  };
}>();
</script>

<template>
  <div class="bg-sidebar flex w-full shrink-0 gap-4 rounded-md p-2 sm:w-80">
    <Avatar class="size-20 shrink-0 rounded-md">
      <AvatarImage :src="buildUrl.userAvatar(user.osuId)" />
    </Avatar>
    <div class="flex min-w-0 flex-col justify-center gap-2">
      <div class="flex items-center gap-2">
        <span
          :style="{
            'background-image': `url(${buildUrl.countryFlag(user.countryCode)})`,
          }"
          class="h-4 w-6 shrink-0 rounded-sm bg-cover bg-center"
        />
        <span class="truncate font-medium">{{ user.username }}</span>
      </div>
      <p v-if="user.roles.length" class="text-muted-foreground text-sm capitalize">
        {{ user.roles.join(", ") }}
      </p>
    </div>
  </div>
</template>
