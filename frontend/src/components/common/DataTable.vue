<template>
  <div class="table-wrap">
    <table class="min-w-full divide-y divide-slate-200">
      <thead class="bg-slate-50">
        <tr>
          <th
            v-for="col in columns"
            :key="col.key"
            class="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
          >
            {{ col.label }}
          </th>
          <th v-if="actions" class="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
            Actions
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-200 bg-white">
        <tr v-for="item in items" :key="item.id" class="hover:bg-slate-50 transition-colors">
          <td
            v-for="col in columns"
            :key="col.key"
            class="px-4 py-4 text-sm text-slate-900"
          >
            {{ col.format ? col.format(item) : item[col.field] }}
          </td>
          <td v-if="actions" class="px-4 py-4 text-right">
            <div class="flex items-center justify-end gap-2">
              <button
                v-for="(action, i) in actions"
                :key="i"
                @click="action.handler(item)"
                class="text-xs text-slate-600 hover:text-brand-600 underline underline-offset-4"
              >
                {{ action.label }}
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
    <div v-if="items.length === 0" class="py-8 text-center text-slate-500 text-sm">
      {{ emptyMessage || 'No records found.' }}
    </div>
  </div>
</template>

<script setup>
defineProps({
  columns: { type: Array, required: true },
  items: { type: Array, required: true },
  actions: { type: Array, default: () => [] },
  emptyMessage: { type: String, default: 'No records found.' },
});
</script>
