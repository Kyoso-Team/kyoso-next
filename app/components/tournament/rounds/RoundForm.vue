<script setup lang="ts">
import {
  Form,
  Field as FormField,
  getInput,
  insert,
  reset,
  setInput,
  useForm,
  useField,
  type SubmitHandler,
} from "@formisch/vue";
import { toast } from "vue-sonner";
import {
  QUALIFIER_SEEDING_METHODS,
  TIEBREAKER_OPTIONS,
  tournamentRoundUpdateSchema,
  type TiebreakerOption,
  type TournamentRoundRow,
} from "~~/shared/validation/tournament/rounds";

import TiebreakerList from "~/components/tournament/rounds/TiebreakerList.vue";
import { isInvalid } from "~/components/ui/field/utils";
import {
  BEST_OF_OPTIONS,
  defaultConfigFor,
  ROUND_TYPES,
  ROUND_TYPE_META,
  type RoundType,
  GROUP_TIEBREAKER_LABEL_MAP,
  SEEDING_METHOD_LABEL_MAP,
} from "~/lib/rounds";
import { useRounds } from "~/mutations/rounds";
import { apiErrorMessage } from "~/utils/api";

const props = defineProps<{
  round: TournamentRoundRow | null;
  hasQualifierRound: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const { createRound, updateRound, deleteRound, isCreating, isUpdating, isDeleting } = useRounds();

const isSaving = computed(() => isCreating.value || isUpdating.value || isDeleting.value);

const form = useForm({
  schema: tournamentRoundUpdateSchema,
  initialInput: props.round
    ? {
        name: props.round.name,
        config: props.round.config,
      }
    : { name: "", config: defaultConfigFor("bracket") },
  validate: "blur",
  revalidate: "input",
});

const typeField = useField(form, { path: ["config", "type"] });
const tiebreakerField = useField(form, { path: ["config", "tiebreakerPriority"] });

const updateTiebreakers = (value: TiebreakerOption[]) => {
  setInput(form, { path: ["config", "tiebreakerPriority"], input: value });
};

const qualifierRuns = useField(form, { path: ["config", "runCount"] });

watch(
  () => typeField.input,
  (type) => {
    if (!type) return;
    const current = getInput(form);
    reset(form, {
      initialInput: {
        name: current.name,
        config: defaultConfigFor(type as RoundType),
      },
    });
  },
);

function addTiebreaker(value: TiebreakerOption) {
  insert(form, { path: ["config", "tiebreakerPriority"], initialInput: value });
}

const submit: SubmitHandler<typeof tournamentRoundUpdateSchema> = async (values) => {
  try {
    if (props.round) {
      await updateRound(props.round.id, values);
    } else {
      await createRound(values);
    }
    emit("close");
  } catch (error) {
    toast.error(apiErrorMessage(error, "Round not saved. Check your changes and try again."));
  }
};

const handleDelete = async () => {
  if (!props.round) return;
  try {
    await deleteRound(props.round.id);
    emit("close");
  } catch (error) {
    toast.error(apiErrorMessage(error, "Round could not be deleted. Try again."));
  }
};
</script>

<template>
  <Form :of="form" class="flex flex-col gap-4" @submit="submit">
    <FormField :of="form" :path="['name']" v-slot="field">
      <Field :data-invalid="isInvalid(field)">
        <FieldLabel required :for="field.props.name">Name</FieldLabel>
        <Input
          type="text"
          :id="field.props.name"
          v-model="field.input"
          v-bind="field.props"
          :aria-invalid="isInvalid(field)"
          placeholder="e.g. Grand Finals"
        />
        <FieldError v-if="isInvalid(field)" :errors="field.errors ?? []" />
      </Field>
    </FormField>

    <FormField v-if="!round" :of="form" :path="['config', 'type']" v-slot="field">
      <Field :data-invalid="isInvalid(field)">
        <FieldLabel :for="field.props.name">Type</FieldLabel>
        <Select :id="field.props.name" v-model="field.input" v-bind="field.props">
          <SelectTrigger :id="field.props.name" :aria-invalid="isInvalid(field)">
            <SelectValue placeholder="---" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem
              v-for="type in ROUND_TYPES"
              :key="type"
              :value="type"
              :disabled="type === 'qualifiers' && props.hasQualifierRound"
            >
              {{ ROUND_TYPE_META[type].label }}
            </SelectItem>
          </SelectContent>
        </Select>
        <FieldDescription v-if="hasQualifierRound">
          A qualifiers round is already set up for this tournament.
        </FieldDescription>
        <FieldError v-if="isInvalid(field)" :errors="field.errors ?? []" />
      </Field>
    </FormField>

    <template v-if="typeField.input === 'bracket' || typeField.input === 'groups'">
      <div class="grid grid-cols-3 gap-3">
        <FormField :of="form" :path="['config', 'bestOf']" v-slot="field">
          <Field :data-invalid="isInvalid(field)">
            <FieldLabel :for="field.props.name">Best of</FieldLabel>
            <Select :id="field.props.name" v-model="field.input" v-bind="field.props">
              <SelectTrigger :id="field.props.name" :aria-invalid="isInvalid(field)">
                <SelectValue placeholder="---" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="bo in BEST_OF_OPTIONS" :key="bo" :value="bo">
                  {{ bo }}
                </SelectItem>
              </SelectContent>
            </Select>
            <FieldError v-if="isInvalid(field)" :errors="field.errors ?? []" />
          </Field>
        </FormField>
        <FormField :of="form" :path="['config', 'banCount']" v-slot="field">
          <Field :data-invalid="isInvalid(field)">
            <FieldLabel :for="field.props.name">Bans</FieldLabel>
            <Input
              type="number"
              :id="field.props.name"
              :model-value="field.input ?? ''"
              @update:model-value="
                (value) => (field.input = value === '' ? undefined : Number(value))
              "
              v-bind="field.props"
              :aria-invalid="isInvalid(field)"
            />
            <FieldError v-if="isInvalid(field)" :errors="field.errors ?? []" />
          </Field>
        </FormField>
        <FormField :of="form" :path="['config', 'protectCount']" v-slot="field">
          <Field :data-invalid="isInvalid(field)">
            <FieldLabel :for="field.props.name">Protects</FieldLabel>
            <Input
              type="number"
              :id="field.props.name"
              :model-value="field.input ?? ''"
              @update:model-value="
                (value) => (field.input = value === '' ? undefined : Number(value))
              "
              v-bind="field.props"
              :aria-invalid="isInvalid(field)"
            />
            <FieldError v-if="isInvalid(field)" :errors="field.errors ?? []" />
          </Field>
        </FormField>
      </div>
    </template>

    <template v-if="typeField.input === 'groups'">
      <Field>
        <FieldLabel>Tiebreaker priority</FieldLabel>
      </Field>
      <div class="flex flex-col gap-1.5">
        <DnDProvider overlay-fit="source">
          <TiebreakerList
            :model-value="tiebreakerField.input ?? []"
            @update:model-value="updateTiebreakers"
          />
        </DnDProvider>
        <FormField :of="form" :path="['config', 'tiebreakerPriority']" v-slot="array">
          <Select
            :model-value="''"
            @update:model-value="(value) => addTiebreaker(value as TiebreakerOption)"
          >
            <SelectTrigger class="text-muted-foreground w-full">
              <SelectValue placeholder="Add tiebreaker…" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                v-for="tiebreaker in TIEBREAKER_OPTIONS"
                :key="tiebreaker"
                :value="tiebreaker"
                :disabled="(array.input ?? []).includes(tiebreaker)"
              >
                {{ GROUP_TIEBREAKER_LABEL_MAP[tiebreaker] }}
              </SelectItem>
            </SelectContent>
          </Select>
        </FormField>
      </div>
    </template>

    <template v-if="typeField.input === 'qualifiers'">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <FormField :of="form" :path="['config', 'runCount']" v-slot="field">
          <Field :data-invalid="isInvalid(field)">
            <FieldLabel :for="field.props.name">Runs</FieldLabel>
            <Input
              type="number"
              :min="1"
              :id="field.props.name"
              :model-value="field.input"
              @update:model-value="
                (value) => (field.input = value === '' ? undefined : Number(value))
              "
              v-bind="field.props"
              :aria-invalid="isInvalid(field)"
            />
            <FieldError v-if="isInvalid(field)" :errors="field.errors ?? []" />
          </Field>
        </FormField>
        <FormField :of="form" :path="['config', 'summarizeRunsAs']" v-slot="field">
          <Field :data-invalid="isInvalid(field)">
            <FieldLabel :for="field.props.name">Summarize runs as</FieldLabel>
            <Select
              :disabled="(qualifierRuns.input ?? 0) <= 1"
              default-value="best"
              :id="field.props.name"
              v-model="field.input"
              v-bind="field.props"
            >
              <SelectTrigger :id="field.props.name" :aria-invalid="isInvalid(field)">
                <SelectValue placeholder="---" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="best">Best</SelectItem>
                <SelectItem value="average">Average</SelectItem>
                <SelectItem value="sum">Sum</SelectItem>
              </SelectContent>
            </Select>
            <FieldError v-if="isInvalid(field)" :errors="field.errors ?? []" />
          </Field>
        </FormField>
        <FormField :of="form" :path="['config', 'seedingMethod']" v-slot="field">
          <Field :data-invalid="isInvalid(field)">
            <FieldLabel :for="field.props.name">Seeding method</FieldLabel>
            <Select :id="field.props.name" v-model="field.input" v-bind="field.props">
              <SelectTrigger :id="field.props.name" :aria-invalid="isInvalid(field)">
                <SelectValue placeholder="---" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="method in QUALIFIER_SEEDING_METHODS"
                  :key="method"
                  :value="method"
                >
                  {{ SEEDING_METHOD_LABEL_MAP[method] }}
                </SelectItem>
              </SelectContent>
            </Select>
            <FieldError v-if="isInvalid(field)" :errors="field.errors ?? []" />
          </Field>
        </FormField>
      </div>
    </template>

    <div class="flex items-center justify-between gap-2">
      <div>
        <Button
          v-if="round"
          variant="ghost"
          size="sm"
          type="button"
          class="text-destructive hover:bg-destructive/10 hover:text-destructive"
          :disabled="isSaving"
          @click="handleDelete"
        >
          <Icon name="fa7-solid:trash-can" class="size-3.5" />
          Delete
        </Button>
      </div>
      <Button type="submit" :disabled="isSaving">
        {{ round ? "Save changes" : "Add round" }}
      </Button>
    </div>
  </Form>
</template>
