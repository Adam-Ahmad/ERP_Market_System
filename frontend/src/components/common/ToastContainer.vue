<template>
  <div class="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0">
    <transition-group name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto flex items-start gap-3 rounded-2xl border bg-white p-4 shadow-xl shadow-slate-900/10"
        :class="{
          'border-emerald-200 text-emerald-900': toast.type === 'success',
          'border-rose-200 text-rose-900': toast.type === 'error',
          'border-blue-200 text-blue-900': toast.type === 'info',
        }"
        role="status"
      >
        <span
          class="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl"
          :class="{
            'bg-emerald-50 text-emerald-600': toast.type === 'success',
            'bg-rose-50 text-rose-600': toast.type === 'error',
            'bg-blue-50 text-blue-600': toast.type === 'info',
          }"
        >
          <CheckCircle2 v-if="toast.type === 'success'" :size="16" />
          <AlertCircle v-else-if="toast.type === 'error'" :size="16" />
          <Info v-else :size="16" />
        </span>
        <p class="flex-1 pt-0.5 text-sm font-medium leading-5">{{ toast.message }}</p>
        <button
          class="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          aria-label="Dismiss notification"
          @click="dismiss(toast.id)"
        >
          <X :size="14" />
        </button>
      </div>
    </transition-group>
  </div>
</template>

<script setup>
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-vue-next';
import { useToast } from '@/composables/useToast';

const { toasts, dismiss } = useToast();
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.25s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.96);
}
</style>
