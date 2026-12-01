<script setup lang="ts">
import { Markdown } from "@comark/vue";
import math, { Math } from "@comark/vue/plugins/math";
import security from "@comark/vue/plugins/security";

defineProps<{ value: string }>();

const plugins = [
  security({
    blockedTags: ["script", "iframe", "object", "embed", "link", "style", "base", "meta"],
    allowedProtocols: ["https", "mailto"],
    allowDataImages: false,
  }),
  math(),
];
const components = { math: Math };
</script>

<template>
  <div class="prose dark:prose-invert max-w-none">
    <Markdown :value="value" :plugins="plugins" :components="components" />
  </div>
</template>

<style>
@import "katex/dist/katex.min.css";
</style>
