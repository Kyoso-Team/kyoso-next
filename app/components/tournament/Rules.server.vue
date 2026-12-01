<script setup lang="ts">
import { tournamentRulesBySlugQuery } from "~~/app/queries/tournament";

const props = defineProps<{ slug: string }>();

const { data: rules } = useQuery(() => tournamentRulesBySlugQuery({ slug: props.slug }));
</script>

<template>
  <MarkdownProse v-if="rules" :value="rules" />
</template>
