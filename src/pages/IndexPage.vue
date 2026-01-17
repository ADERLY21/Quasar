<template>
  <div class="q-pa-md q-gutter-sm">
    <q-editor
      v-model="editor"
      :definitions="{
        save: {
          tip: 'Guardar tarea',
          icon: 'save',
          label: 'Guardar',
          handler: saveWork
        }
      }"
      :toolbar="[ ['bold', 'italic', 'strike', 'underline'], ['save'] ]"
    />
    <q-card
      class="row items-center q-mt-sm"
      flat
      bordered
      v-for="item in tasks"
      :key="item.id"
    >
      <q-card-section class="col">
        <div v-html="item.texto" :class="{ tachar: item.estado }"></div>
      </q-card-section>

      <q-btn flat color="blue" label="Editar" @click="editar(item)" />
      <q-btn flat color="red" label="Eliminar" @click="eliminar(item.id)" />
    </q-card>
    <div class="flex flex-center q-mt-md">
      <q-btn label="Anterior" color="primary" flat :disable="!canPrev" @click="prevPage" />
      <q-btn label="Siguiente" color="primary" flat :disable="!canNext" @click="nextPage" />
    </div>

    <div class="q-pa-lg flex flex-center" v-if="totalPages > 0">
      <q-pagination
        v-model="currentPage"
        color="purple"
        :max="totalPages"
        boundary-numbers
        @update:model-value="goToPage"
      />
    </div>

    <div class="flex flex-center" v-if="tasks.length === 0">
      <h6>Sin notas</h6>
    </div>

    <TaskEditorDialog
      v-model="dialogEdit"
      :texto="editor"
      :isEdit="true"
      @save="guardarDesdeDialog"
    />

  </div>
</template>

<script>
import { db } from "boot/firebase";
import TaskEditorDialog from "pages/TaskEditorDialog.vue";
import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  updateDoc
} from "firebase/firestore";

export default {
  name: "IndexPage",

  components: {
    TaskEditorDialog
  },

  data () {
    return {
      editor: "",
      tasks: [],
      editId: null,

      dialogEdit: false,

      pageSize: 3,
      lastDoc: null,
      firstDoc: null,
      history: [],
      canNext: false,
      canPrev: false,
      totalPages: 0,
      currentPage: 1
    };
  },

  created () {
    this.listarTareas();
  },

  methods: {
    async listarTareas(page = 1) {
    const allSnapshot = await getDocs(collection(db, "tareas"));
    this.totalPages = Math.ceil(allSnapshot.size / this.pageSize);

    const offset = (page - 1) * this.pageSize;

    // Firestore no soporta offset eficiente, usamos startAfter para paginación
    const allDocs = allSnapshot.docs.sort((a, b) => a.data().texto.localeCompare(b.data().texto));
    const paginatedDocs = allDocs.slice(offset, offset + this.pageSize);

    this.tasks = paginatedDocs.map(d => ({ id: d.id, ...d.data() }));

    // Guardamos referencias para navegación (opcional)
    this.firstDoc = paginatedDocs[0];
    this.lastDoc = paginatedDocs[paginatedDocs.length - 1];

    this.canPrev = page > 1;
    this.canNext = page < this.totalPages;
    this.currentPage = page;
    },

    goToPage(page) {
      this.listarTareas(page);
    },

    // Botones “Anterior / Siguiente” opcionales, ahora puedes reemplazarlos con:
    nextPage() {
      if (this.currentPage < this.totalPages) this.listarTareas(this.currentPage + 1);
    },
    prevPage() {
      if (this.currentPage > 1) this.listarTareas(this.currentPage - 1);
    },
    async saveWork () {
      if (!this.editor.trim()) return;

      await addDoc(collection(db, "tareas"), {
        texto: this.editor,
        estado: false
      });

      this.editor = "";
      await this.listarTareas();
    },

    editar (item) {
      this.editor = item.texto;
      this.editId = item.id;
      this.dialogEdit = true;
    },

    async guardarDesdeDialog (texto) {
      await updateDoc(doc(db, "tareas", this.editId), { texto });
      this.dialogEdit = false;
      this.editor = "";
      this.editId = null;
      await this.listarTareas();
    },

    eliminar (id) {
      this.$q.dialog({
        title: "Confirmar",
        message: "¿Eliminar tarea?",
        cancel: true,
        persistent: true
      }).onOk(async () => {
        await deleteDoc(doc(db, "tareas", id));
        await this.listarTareas();
      });
    }
  }
};
</script>

<style scoped>
.tachar {
  text-decoration: line-through;
  opacity: 0.6;
}
</style>
