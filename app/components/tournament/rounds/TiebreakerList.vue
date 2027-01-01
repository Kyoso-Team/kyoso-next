<script setup lang="ts">
import { makeSortableList } from "@vue-dnd-kit/core";
import type { TiebreakerOption } from "~~/shared/validation/tournament/rounds";

import TiebreakerItem from "~/components/tournament/rounds/TiebreakerItem.vue";

const props = defineProps<{
  modelValue: TiebreakerOption[];
}>();

const emit = defineEmits<{
  "update:modelValue": [value: TiebreakerOption[]];
}>();

const listRef = useTemplateRef<HTMLElement>("listRef");

const { id: listId, items: sortedItems } = makeSortableList(listRef, {
  items: () => props.modelValue,
  getKey: (item) => item,
  axis: "y",
  label: "Tiebreaker priority",
  onDrop: (event) => {
    event.preventDefault();
    const next = event.result.get(listId);
    if (next) emit("update:modelValue", next);
  },
});

const removeOption = (option: TiebreakerOption) => {
  emit(
    "update:modelValue",
    props.modelValue.filter((item) => item !== option),
  );
};
</script>

<template>
  <div ref="listRef" class="flex flex-col gap-1.5">
    <TiebreakerItem
      v-for="(option, index) in sortedItems"
      :key="option"
      :option="option"
      :position="index + 1"
      @remove="removeOption(option)"
    />
  </div>
</template>
