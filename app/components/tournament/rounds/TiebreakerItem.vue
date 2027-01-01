<script setup lang="ts">
import { makeSortableItem } from "@vue-dnd-kit/core";
import type { TiebreakerOption } from "~~/shared/validation/tournament/rounds";

import { GROUP_TIEBREAKER_LABEL_MAP } from "~/lib/rounds";

const props = defineProps<{
  option: TiebreakerOption;
  position: number;
}>();

const emit = defineEmits<{
  remove: [];
}>();

const rootRef = useTemplateRef<HTMLElement>("rootRef");
const handleRef = useTemplateRef<HTMLElement>("handleRef");

const label = computed(() => GROUP_TIEBREAKER_LABEL_MAP[props.option]);

const { isDragging } = makeSortableItem(rootRef, {
  item: () => props.option,
  handle: handleRef,
  label,
});
</script>

<template>
  <div
    ref="rootRef"
    :class="
      cn(
        'bg-card flex items-center gap-3 rounded-md border px-3 py-1.5 text-sm transition-colors',
        isDragging && 'opacity-40',
      )
    "
  >
    <div
      ref="handleRef"
      class="text-muted-foreground hover:text-foreground focus-visible:ring-ring cursor-grab rounded transition-colors focus-visible:ring-2 focus-visible:outline-none active:cursor-grabbing"
    >
      <Icon name="fa7-solid:grip-vertical" class="pointer-events-none" />
    </div>
    <span class="text-muted-foreground w-4 shrink-0 text-xs tabular-nums"> {{ position }}. </span>
    <span class="min-w-0 flex-1">{{ label }}</span>
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      class="shrink-0"
      title="Remove tiebreaker"
      :aria-label="`Remove ${label}`"
      @click="emit('remove')"
    >
      <Icon name="fa7-solid:close" />
    </Button>
  </div>
</template>
