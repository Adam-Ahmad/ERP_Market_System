<template>
  <div class="card p-5">
    <div class="flex items-center justify-between">
      <div>
        <p class="text-xs font-medium text-slate-500 uppercase tracking-wider">{{ label }}</p>
        <p class="text-2xl font-bold text-slate-900">{{ value }}</p>
        <p v-if="trend" class="text-xs mt-1 flex items-center gap-1" :class="isPositive ? 'text-emerald-600' : 'text-red-600'">
          <i class="lucide-icon" :data-lucide="isPositive ? 'trending-up' : 'trending-down'"></i>
          {{ trend }}
        </p>
      </div>
      <div class="w-10 h-10 rounded bg-slate-100 flex items-center justify-center text-slate-500">
        <i class="lucide-icon" :data-lucide="icon"></i>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: String, required: true },
  trend: { type: String, default: '' },
  positive: { type: Boolean, default: true },
  icon: { type: String, default: 'Activity' },
});
const isPositive = defineModel ? defineModel('positive') : props.positive;
</script>
