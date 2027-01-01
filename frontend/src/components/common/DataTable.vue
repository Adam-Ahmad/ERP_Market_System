<template>
  <div class="table-wrap">
    <!-- Loading skeleton -->
    <div v-if="loading" class="divide-y divide-slate-100 p-4 sm:p-5">
      <div v-for="n in 4" :key="n" class="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
        <div class="flex-1 space-y-2">
          <div class="h-4 w-2/5 animate-pulse rounded-lg bg-slate-200/80" />
          <div class="h-3 w-1/4 animate-pulse rounded-lg bg-slate-100" />
        </div>
        <div class="h-6 w-20 animate-pulse rounded-full bg-slate-100" />
      </div>
    </div>

    <!-- Empty state -->
    <div v-else-if="items.length === 0" class="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span class="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <Inbox :size="22" />
      </span>
      <p class="mt-3 text-sm font-medium text-slate-700">{{ emptyMessage || 'No records found.' }}</p>
      <p class="mt-1 text-xs text-slate-400">Try adjusting your search or add a new record.</p>
    </div>

    <template v-else>
      <!-- Desktop table -->
      <div class="hidden overflow-x-auto md:block">
        <table class="min-w-full divide-y divide-slate-200/80">
          <thead class="bg-slate-50/80">
            <tr>
              <th
                v-for="col in columns"
                :key="col.key || col.field"
                class="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                {{ col.label }}
              </th>
              <th
                v-if="actions && actions.length"
                class="px-5 py-3.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 bg-white">
            <tr
              v-for="(item, idx) in items"
              :key="item.id ?? idx"
              class="transition-colors hover:bg-slate-50/80"
            >
              <td
                v-for="col in columns"
                :key="col.key || col.field"
                class="whitespace-nowrap px-5 py-3.5 text-sm text-slate-700"
              >
                <slot
                  :name="`cell-${col.key || col.field}`"
                  :item="item"
                  :value="item[col.field]"
                >
                  {{ formatCell(col, item) }}
                </slot>
              </td>
              <td v-if="actions && actions.length" class="whitespace-nowrap px-5 py-3.5 text-right">
                <div class="inline-flex items-center justify-end gap-1.5">
                  <button
                    v-for="(action, i) in actions"
                    :key="i"
                    type="button"
                    class="rounded-lg px-2.5 py-1.5 text-xs font-medium transition"
                    :class="action.variant === 'danger'
                      ? 'text-rose-600 hover:bg-rose-50'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-brand-700'"
                    @click="action.handler(item)"
                  >
                    {{ action.label }}
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Mobile card list -->
      <div class="divide-y divide-slate-100 md:hidden">
        <div
          v-for="(item, idx) in items"
          :key="item.id ?? idx"
          class="space-y-3 p-4 transition-colors hover:bg-slate-50/60"
        >
          <div class="grid grid-cols-2 gap-x-4 gap-y-2.5">
            <div
              v-for="(col, cIdx) in columns"
              :key="col.key || col.field"
              :class="cIdx === 0 ? 'col-span-2' : ''"
            >
              <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{{ col.label }}</p>
              <div class="mt-0.5 text-sm text-slate-800" :class="cIdx === 0 ? 'font-semibold text-slate-900' : ''">
                <slot
                  :name="`cell-${col.key || col.field}`"
                  :item="item"
                  :value="item[col.field]"
                >
                  {{ formatCell(col, item) }}
                </slot>
              </div>
            </div>
          </div>

          <div v-if="actions && actions.length" class="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-2.5">
            <button
              v-for="(action, i) in actions"
              :key="i"
              type="button"
              class="rounded-lg border px-3 py-1.5 text-xs font-medium transition"
              :class="action.variant === 'danger'
                ? 'border-rose-200 bg-rose-50/60 text-rose-700 hover:bg-rose-100'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'"
              @click="action.handler(item)"
            >
              {{ action.label }}
            </button>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { Inbox } from 'lucide-vue-next';

defineProps({
  columns: { type: Array, required: true },
  items: { type: Array, required: true },
  actions: { type: Array, default: () => [] },
  emptyMessage: { type: String, default: 'No records found.' },
  loading: { type: Boolean, default: false },
});

const formatCell = (col, item) => {
  if (typeof col.format === 'function') {
    const val = col.format(item);
    return val ?? '—';
  }
  const raw = item[col.field];
  return raw === null || raw === undefined || raw === '' ? '—' : raw;
};
</script>
