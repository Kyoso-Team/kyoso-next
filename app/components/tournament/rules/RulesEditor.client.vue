<script setup lang="ts">
import { useMediaQuery, whenever } from "@vueuse/core";
import { useMagicKeys } from "@vueuse/core";
import { toast } from "vue-sonner";

import { $fetch } from "#build/fetch";
import { TOURNAMENT_QUERY_KEYS, tournamentRulesBySlugQuery } from "~/queries/tournament";
import { apiErrorMessage } from "~/utils/api";

const props = defineProps<{ slug: string }>();

const queryCache = useQueryCache();
const rulesKey = TOURNAMENT_QUERY_KEYS.rulesBySlug(props.slug);

const { data: rules } = useQuery(() => tournamentRulesBySlugQuery({ slug: props.slug }));

const markdown = ref("");
const hasLoaded = ref(false);

watch(
  rules,
  (value) => {
    if (value === undefined || hasLoaded.value) return;
    markdown.value = value ?? "";
    hasLoaded.value = true;
  },
  { immediate: true },
);

const isDirty = computed(() => markdown.value !== (rules.value ?? ""));

const {
  mutate: saveRules,
  isLoading: isSaving,
  error: saveError,
} = useMutation({
  mutation: async (value: string) => {
    await $fetch(`/api/tournaments/${props.slug}`, {
      method: "PATCH",
      body: { rules: value },
      headers: useRequestHeaders(["cookie"]),
    });
    return value;
  },
  onSuccess: (value) => {
    queryCache.setQueryData(rulesKey, value);
    toast.success("Rules saved");
  },
});

const handleSave = () => {
  if (isDirty.value) {
    saveRules(markdown.value);
  }
};

useMagicKeys({
  passive: false,
  onEventFired(e) {
    if (e.ctrlKey && e.key === "s" && e.type === "keydown") {
      e.preventDefault();
      handleSave();
    }
  },
});

const rawEditor = useTemplateRef<HTMLTextAreaElement>("rawEditor");

type ViewMode = "write" | "preview" | "split";

const isDesktop = useMediaQuery("(min-width: 1024px)");
const viewMode = ref<ViewMode>(isDesktop.value ? "split" : "write");

const viewOrder = ["write", "preview", "split"] as const;
const viewDetails = {
  write: { icon: "fa7-solid:pen-to-square", label: "Write" },
  preview: { icon: "fa7-solid:eye", label: "Preview" },
  split: { icon: "fa7-solid:columns", label: "Split" },
} as const;

const nextView = computed(
  () => viewOrder[(viewOrder.indexOf(viewMode.value) + 1) % viewOrder.length]!,
);
const viewIcon = computed(() => viewDetails[nextView.value].icon);
const viewTitle = computed(() => viewDetails[nextView.value].label);

const cycleView = () => {
  viewMode.value = nextView.value;
};

function updateRaw(transform: (selection: string) => { text: string; start: number; end: number }) {
  const el = rawEditor.value;
  if (!el) return;

  const start = el.selectionStart;
  const end = el.selectionEnd;
  const value = markdown.value;
  const { text, start: selectStart, end: selectEnd } = transform(value.slice(start, end));

  markdown.value = value.slice(0, start) + text + value.slice(end);

  void nextTick(() => {
    el.focus();
    el.setSelectionRange(start + selectStart, start + selectEnd);
  });
}

function wrapRaw(marker: string, endMarker = marker) {
  updateRaw((selection) => ({
    text: marker + selection + endMarker,
    start: marker.length,
    end: marker.length + selection.length,
  }));
}

function prefixRawLines(prefix: string) {
  const el = rawEditor.value;
  if (!el) return;

  const start = el.selectionStart;
  const end = el.selectionEnd;
  const value = markdown.value;
  const lineStart = value.lastIndexOf("\n", start - 1) + 1;
  const nextNewline = value.indexOf("\n", end);
  const lineEnd = nextNewline === -1 ? value.length : nextNewline;

  const lines = value.slice(lineStart, lineEnd).split("\n");
  const hasPrefix = lines.every((line) => line.startsWith(prefix));
  const nextText = (
    hasPrefix
      ? lines.map((line) => line.slice(prefix.length))
      : lines.map((line) => (line.startsWith(prefix) ? line : prefix + line))
  ).join("\n");

  markdown.value = value.slice(0, lineStart) + nextText + value.slice(lineEnd);

  void nextTick(() => {
    el.focus();
    el.setSelectionRange(lineStart, lineStart + nextText.length);
  });
}

function codeBlockRaw() {
  const el = rawEditor.value;
  if (!el) return;

  const start = el.selectionStart;
  const end = el.selectionEnd;
  const value = markdown.value;
  const selection = value.slice(start, end);

  const leading = start > 0 && value[start - 1] !== "\n" ? "\n" : "";
  const trailing = end < value.length && value[end] !== "\n" ? "\n" : "";
  const text = `${leading}\`\`\`\n${selection}\n\`\`\`${trailing}`;

  markdown.value = value.slice(0, start) + text + value.slice(end);

  void nextTick(() => {
    el.focus();
    const contentStart = start + leading.length + 4;
    el.setSelectionRange(contentStart, contentStart + selection.length);
  });
}

function insertMath() {
  updateRaw((selection) => {
    const marker = selection.includes("\n") ? "$$" : "$";
    return {
      text: marker + selection + marker,
      start: marker.length,
      end: marker.length + selection.length,
    };
  });
}

function insertLink() {
  const url = window.prompt("Link URL", "https://");
  if (url === null || url === "") return;

  updateRaw((selection) => {
    const label = selection || "link";
    return {
      text: `[${label}](${url})`,
      start: 1,
      end: 1 + label.length,
    };
  });
}

const toggleBold = () => wrapRaw("**");
const toggleItalic = () => wrapRaw("*");
const toggleStrike = () => wrapRaw("~~");
const toggleH1 = () => prefixRawLines("# ");
const toggleH2 = () => prefixRawLines("## ");
const toggleH3 = () => prefixRawLines("### ");
const toggleBulletList = () => prefixRawLines("- ");
const toggleOrderedList = () => prefixRawLines("1. ");
const toggleBlockquote = () => prefixRawLines("> ");
const toggleCodeBlock = () => codeBlockRaw();
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-2xl">Rules</h1>
        <p class="text-muted-foreground text-sm">Write the tournament rules in Markdown</p>
      </div>
      <div class="flex items-center gap-3">
        <span v-if="isDirty" class="text-muted-foreground text-xs">Unsaved changes</span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          :title="viewTitle"
          :aria-label="viewTitle"
          @click="cycleView"
        >
          <Icon :name="viewIcon" />
        </Button>
        <Button :disabled="!hasLoaded || isSaving" @click="handleSave">
          <Spinner v-if="isSaving" />
          <Icon v-else name="fa7-solid:floppy-disk" />
          Save
        </Button>
      </div>
    </div>

    <span v-if="saveError" class="text-destructive text-xs">{{ apiErrorMessage(saveError) }}</span>

    <Card class="flex h-[70dvh] min-h-96 flex-col overflow-hidden py-0 lg:h-[80vh]">
      <div
        :class="[
          'grid min-h-0 flex-1 grid-cols-1',
          viewMode === 'split' ? 'grid-rows-2 lg:grid-cols-2 lg:grid-rows-1' : 'grid-rows-1',
        ]"
      >
        <div :class="[viewMode === 'preview' ? 'hidden' : 'flex', 'min-h-0 flex-col']">
          <div class="flex h-12 items-center gap-1 overflow-x-auto border-b px-3 py-2 select-none">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              :disabled="!hasLoaded"
              title="Bold"
              @click="toggleBold"
            >
              <Icon name="fa7-solid:bold" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              :disabled="!hasLoaded"
              title="Italic"
              @click="toggleItalic"
            >
              <Icon name="fa7-solid:italic" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              :disabled="!hasLoaded"
              title="Strikethrough"
              @click="toggleStrike"
            >
              <Icon name="fa7-solid:strikethrough" />
            </Button>
            <Separator orientation="vertical" class="mx-1 h-5 shrink-0" />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              :disabled="!hasLoaded"
              title="Heading 1"
              @click="toggleH1"
            >
              <span class="text-xs font-bold">H1</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              :disabled="!hasLoaded"
              title="Heading 2"
              @click="toggleH2"
            >
              <span class="text-xs font-bold">H2</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              :disabled="!hasLoaded"
              title="Heading 3"
              @click="toggleH3"
            >
              <span class="text-xs font-bold">H3</span>
            </Button>
            <Separator orientation="vertical" class="mx-1 h-5 shrink-0" />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              :disabled="!hasLoaded"
              title="Bullet list"
              @click="toggleBulletList"
            >
              <Icon name="fa7-solid:list-ul" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              :disabled="!hasLoaded"
              title="Ordered list"
              @click="toggleOrderedList"
            >
              <Icon name="fa7-solid:list-ol" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              :disabled="!hasLoaded"
              title="Quote"
              @click="toggleBlockquote"
            >
              <Icon name="fa7-solid:quote-right" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              :disabled="!hasLoaded"
              title="Code block"
              @click="toggleCodeBlock"
            >
              <Icon name="fa7-solid:code" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              :disabled="!hasLoaded"
              title="Link"
              @click="insertLink"
            >
              <Icon name="fa7-solid:link" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              :disabled="!hasLoaded"
              title="Formula"
              @click="insertMath"
            >
              <Icon name="fa7-solid:square-root-variable" />
            </Button>
          </div>

          <textarea
            ref="rawEditor"
            v-model="markdown"
            :disabled="!hasLoaded"
            class="h-full min-h-0 w-full flex-1 resize-none overflow-auto bg-transparent p-4 font-mono text-sm leading-relaxed outline-none"
            spellcheck="false"
            autocomplete="off"
            autocapitalize="off"
            placeholder="# Rules&#10;&#10;Write the tournament rules in Markdown…"
          ></textarea>
        </div>

        <div
          :class="[
            viewMode === 'write' ? 'hidden' : 'flex',
            'min-h-0 flex-col',
            viewMode === 'split' ? 'border-t lg:border-t-0 lg:border-l' : '',
          ]"
        >
          <div class="flex min-h-12 items-center gap-2 border-b px-4">
            <Icon name="fa7-solid:eye" class="text-muted-foreground" />
            <span class="text-sm font-medium">Preview</span>
          </div>
          <div class="min-h-0 flex-1 overflow-y-auto">
            <MarkdownProse v-if="markdown.trim()" :value="markdown" class="p-4" />
            <p v-else class="text-muted-foreground p-4">Nothing to preview yet.</p>
          </div>
        </div>
      </div>
    </Card>
  </div>
</template>
