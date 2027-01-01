<template>
  <Teleport to="body">
    <transition name="modal">
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
      >
        <div
          class="fixed inset-0 bg-slate-950/50 backdrop-blur-sm transition-opacity"
          @click="closeOnBackdrop && emit('close')"
        />

        <div
          class="relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-slate-200/80 bg-white shadow-2xl shadow-slate-950/20 sm:rounded-3xl"
          :class="sizeClass"
        >
          <div class="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
            <div class="min-w-0">
              <h3 :id="titleId" class="text-base font-semibold text-slate-900 sm:text-lg">{{ title }}</h3>
              <p v-if="subtitle" class="mt-0.5 text-xs text-slate-500 sm:text-sm">{{ subtitle }}</p>
            </div>
            <button
              type="button"
              class="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close modal"
              @click="emit('close')"
            >
              <X :size="18" />
            </button>
          </div>

          <div class="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
            <slot />
          </div>

          <div v-if="$slots.footer" class="border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 sm:px-6">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { computed, onMounted, onUnmounted } from 'vue';
import { X } from 'lucide-vue-next';

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  size: { type: String, default: 'md' }, // sm | md | lg | xl
  closeOnBackdrop: { type: Boolean, default: true },
});

const emit = defineEmits(['close']);
const titleId = `modal-title-${Math.random().toString(36).slice(2, 8)}`;

const sizeClass = computed(() => ({
  sm: 'sm:max-w-md',
  md: 'sm:max-w-xl',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
}[props.size] || 'sm:max-w-xl'));

const onKeydown = (e) => {
  if (e.key === 'Escape' && props.open) emit('close');
};

onMounted(() => window.addEventListener('keydown', onKeydown));
onUnmounted(() => window.removeEventListener('keydown', onKeydown));
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
