<template>
  <div class="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,.02),0_8px_24px_rgba(15,23,42,.04)] transition duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-[0_12px_30px_rgba(37,99,235,.08)]">
    <div class="flex items-start justify-between gap-3">
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{{ label }}</p>
        <p class="mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">{{ value }}</p>
        <p v-if="trend" class="mt-2 flex items-center gap-1.5 text-xs" :class="positive ? 'text-emerald-700' : 'text-rose-600'">
          <component :is="positive ? TrendingUp : TrendingDown" :size="14" />
          {{ trend }}
        </p>
      </div>
      <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white">
        <component :is="icon" :size="19" :stroke-width="1.8" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { TrendingDown, TrendingUp } from 'lucide-vue-next';

defineProps({
  label: { type: String, required: true },
  value: { type: String, required: true },
  trend: { type: String, default: '' },
  positive: { type: Boolean, default: true },
  icon: { type: [Object, Function], required: true },
});
</script>
