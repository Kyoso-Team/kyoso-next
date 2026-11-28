<script setup lang="ts">
import type { TabsListProps } from "reka-ui"
import type { HTMLAttributes } from "vue"
import { reactiveOmit } from "@vueuse/core"
import { cn } from "cn"
import { TabsList, TabsIndicator } from "reka-ui"

const props = defineProps<TabsListProps & { class?: HTMLAttributes["class"] }>()

const delegatedProps = reactiveOmit(props, "class")
</script>

<template>
  <TabsList
    data-slot="tabs-list"
    v-bind="delegatedProps"
    :class="
      cn(
        'text-muted-foreground relative inline-flex h-9 w-fit items-center justify-center rounded-lg p-0.75',
        props.class,
      )
    "
  >
    <TabsIndicator
      class="pointer-events-none absolute bottom-0 left-0 h-0.5 w-(--reka-tabs-indicator-size) translate-x-(--reka-tabs-indicator-position) rounded-full transition-[width,translate] duration-300"
    >
      <div class="size-full bg-primary" />
    </TabsIndicator>
    <slot />
  </TabsList>
</template>
