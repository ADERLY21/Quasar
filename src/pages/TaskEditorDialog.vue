<template>
  <q-dialog
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
    transition-show="rotate"
    transition-hide="rotate"
  >
    <q-card style="min-width: 500px">

      <q-card-section>
        <div class="text-h6">
          {{ isEdit ? 'Editar tarea' : 'Nueva tarea' }}
        </div>
      </q-card-section>

      <q-separator />

      <q-card-section style="max-height: 60vh" class="scroll">
        <q-editor
          v-model="localEditor"
          :toolbar="[ ['bold', 'italic', 'strike', 'underline'] ]"
        />
      </q-card-section>

      <q-separator />

      <q-card-actions align="right">
        <q-btn flat label="Cancelar" color="primary" @click="cerrar" />
        <q-btn flat label="Guardar" color="primary" @click="guardar" />
      </q-card-actions>

    </q-card>
  </q-dialog>
</template>

<script>
export default {
  name: "TaskEditorDialog",

  props: {
    modelValue: {
      type: Boolean,
      required: true
    },
    texto: {
      type: String,
      default: ""
    },
    isEdit: {
      type: Boolean,
      default: false
    }
  },

  emits: ["update:modelValue", "save"],

  data () {
    return {
      localEditor: this.texto
    };
  },

  watch: {
    texto (val) {
      this.localEditor = val;
    }
  },

  methods: {
    cerrar () {
      this.$emit("update:modelValue", false);
    },
    guardar () {
      this.$emit("save", this.localEditor);
    }
  }
};
</script>
    