<script setup lang="ts">
import { makeDraggable, makeDroppable } from "@vue-dnd-kit/core";
import { useMagicKeys } from "@vueuse/core";
import { useTemplateRef, type HTMLAttributes } from "vue";

const props = defineProps<{
  class?: HTMLAttributes["class"];
  backgroundColor?: string;
  dragData?: () => unknown;
}>();

const bgColor = computed(() => props.backgroundColor ?? "#FFFFFF");

const emit = defineEmits<{
  drop: [
    entry: {
      suggestionId: number;
      roundId: number;
    },
  ];
}>();

const zoneRef = useTemplateRef<HTMLElement>("zoneRef");

const { isOver, isAccepting } = makeDroppable(zoneRef, {
  accept: "suggestion",
  onDrop: (e) => {
    const entry = e.active.items.at(0);
    if (!entry) return;
    emit(
      "drop",
      entry.data as {
        suggestionId: number;
        roundId: number;
      },
    );
  },
});

const { isDragging } = makeDraggable(zoneRef, {
  type: "suggestion",
  disabled: computed(() => !props.dragData),
  canDrag: (event) =>
    !(event instanceof PointerEvent) || event.pointerType === "touch" || event.ctrlKey,
  activation: {
    mouse: { distance: 10 },
    pen: { distance: 10 },
  },
  data: () => props.dragData?.(),
});

const { control } = useMagicKeys();
</script>

<template>
  <div
    ref="zoneRef"
    :data-dragging="isDragging"
    :class="
      cn(
        props.class,
        'zone',
        isOver && isAccepting && 'zone--over',
        dragData !== undefined && control && 'cursor-move',
      )
    "
  >
    <slot />
  </div>
</template>

<style scoped>
.zone {
  border-radius: 8px;
  transition:
    background-color 0.15s,
    border-color 0.15s;
}

.zone--over {
  background-color: v-bind(bgColor);
}

.zone[data-dragging="true"] {
  opacity: 0.4;
}
</style>
