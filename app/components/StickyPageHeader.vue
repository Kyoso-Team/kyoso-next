<script setup lang="ts">
import { cn } from "cn";
import type { HTMLAttributes } from "vue";

const props = defineProps<{
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <div :class="cn('bg-card sticky top-0 -mx-6 -mt-6 z-10 px-6 py-2', props.class)">
    <slot />
  </div>
</template>
