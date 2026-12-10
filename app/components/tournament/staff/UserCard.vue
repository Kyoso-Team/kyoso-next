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
  <div class="bg-sidebar flex w-[calc(70%-0.5rem)] shrink-0 gap-4 rounded-md p-2 sm:w-80">
    <div class="flex items-center">
      <Avatar class="size-20 rounded-md">
        <AvatarImage :src="buildUrl.userAvatar(user.osuId)" />
      </Avatar>
    </div>
    <div class="flex flex-col gap-2">
      <div class="flex gap-2">
        <span
          :style="{
            'background-image': `url(${buildUrl.countryFlag(user.countryCode)})`,
          }"
          class="size-6 shrink-0"
        />
        <span>{{ user.username }}</span>
      </div>
      <div class="flex flex-wrap gap-1">
        <div class="bg-card rounded-md p-1 px-2 text-xs capitalize" v-for="role in user.roles">
          {{ role }}
        </div>
      </div>
    </div>
  </div>
</template>
