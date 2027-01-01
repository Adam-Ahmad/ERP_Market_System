<template>
  <Modal :open="open" :title="title" size="sm" @close="emit('cancel')">
    <div class="flex items-start gap-3.5">
      <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <AlertTriangle :size="20" />
      </span>
      <p class="pt-1 text-sm leading-6 text-slate-600">{{ message }}</p>
    </div>

    <template #footer>
      <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" class="btn-outline" :disabled="loading" @click="emit('cancel')">
          Cancel
        </button>
        <button type="button" class="btn-danger" :disabled="loading" @click="emit('confirm')">
          {{ loading ? 'Deleting…' : confirmLabel }}
        </button>
      </div>
    </template>
  </Modal>
</template>

<script setup>
import { AlertTriangle } from 'lucide-vue-next';
import Modal from './Modal.vue';

defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: 'Confirm action' },
  message: { type: String, required: true },
  confirmLabel: { type: String, default: 'Delete' },
  loading: { type: Boolean, default: false },
});

const emit = defineEmits(['confirm', 'cancel']);
</script>
