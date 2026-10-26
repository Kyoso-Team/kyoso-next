<script setup lang="ts">
import {
  FieldArray,
  Form,
  Field as FormField,
  insert,
  remove,
  useForm,
  type SubmitHandler,
} from "@formisch/vue";
import { mappoolUpdateSchema, type MappoolSlot } from "~~/shared/validation/tournament/mappools";

import { isInvalid } from "~/components/ui/field/utils";

const props = defineProps<{
  initial?: { mappoolSlots: MappoolSlot[] };
}>();

const emit = defineEmits<{
  submit: [values: { mappoolSlots: MappoolSlot[] }];
}>();

const form = useForm({
  schema: mappoolUpdateSchema,
  initialInput: { mappoolSlots: props.initial?.mappoolSlots ?? [] },
  validate: "blur",
  revalidate: "input",
});

function addMappoolSlot() {
  insert(form, { path: ["mappoolSlots"], initialInput: { name: "", count: 1 } });
}

function removeMappoolSlot(index: number) {
  remove(form, { path: ["mappoolSlots"], at: index });
}

const submit: SubmitHandler<typeof mappoolUpdateSchema> = async (values) => {
  emit("submit", values);
};
</script>

<template>
  <Form :of="form" class="flex flex-col gap-4" @submit="submit">
    <FieldArray :of="form" :path="['mappoolSlots']" v-slot="fieldArray">
      <div class="flex flex-col gap-1.5">
        <div v-for="(_, index) in fieldArray.items" :key="index" class="flex items-center gap-2">
          <FormField :of="form" :path="['mappoolSlots', index, 'name']" v-slot="field">
            <Input
              type="text"
              :id="field.props.name"
              v-model="field.input"
              v-bind="field.props"
              :aria-invalid="isInvalid(field)"
              placeholder="e.g. NM"
            />
          </FormField>
          <FormField :of="form" :path="['mappoolSlots', index, 'count']" v-slot="field">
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
          </FormField>
          <Button type="button" variant="ghost" size="icon-sm" @click="removeMappoolSlot(index)">
            <Icon name="fa7-solid:close" />
          </Button>
        </div>
        <Button type="button" variant="ghost" size="sm" @click="addMappoolSlot">
          <Icon name="fa7-solid:plus" />
          Add slot
        </Button>
      </div>
    </FieldArray>
    <div class="flex items-center justify-end gap-2">
      <Button type="submit">Save</Button>
    </div>
  </Form>
</template>
