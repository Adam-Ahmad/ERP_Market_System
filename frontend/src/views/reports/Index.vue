<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-xl font-bold text-slate-900">Reports &amp; Analytics</h1>
      <p class="text-slate-600 text-sm">Sales performance and financial insights</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <kpi-card label="Total Revenue" value="SAR {{ formatMoney(report.total_revenue) }}" icon="DollarSign" />
      <kpi-card label="Total Tax" value="SAR {{ formatMoney(report.total_tax) }}" icon="Percent" />
      <kpi-card label="Orders" value="{{ report.orders }}" icon="ShoppingCart" />
    </div>

    <div class="card p-6">
      <div class="flex flex-col md:flex-row gap-4 mb-4 items-end">
        <div class="flex-1 min-w-[200px]">
          <label class="label">From</label>
          <input v-model="filters.start_date" type="date" class="input" />
        </div>
        <div class="flex-1 min-w-[200px]">
          <label class="label">To</label>
          <input v-model="filters.end_date" type="date" class="input" />
        </div>
        <button @click="loadReport" class="btn-primary px-4 py-2">Apply</button>
      </div>

      <h3 class="text-sm font-semibold text-slate-900 mb-4">Sales Summary</h3>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-200">
          <thead class="bg-slate-50">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-medium text-slate-500">Period</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-slate-500">Revenue</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-slate-500">Tax</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-slate-500">Orders</th>
            </tr>
          </thead>
          <tbody>
            <tr class="bg-white">
              <td class="px-4 py-4 text-sm text-slate-900">{{ filters.label || 'Selected period' }}</td>
              <td class="px-4 py-4 text-sm font-medium text-slate-900">SAR {{ formatMoney(report.total_revenue) }}</td>
              <td class="px-4 py-4 text-sm font-medium text-slate-900">SAR {{ formatMoney(report.total_tax) }}</td>
              <td class="px-4 py-4 text-sm font-medium text-slate-900">{{ report.orders }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="mt-8">
        <h3 class="text-sm font-semibold text-slate-900 mb-4">Note</h3>
        <p class="text-sm text-slate-600">Connect the /reports/sales endpoint with grouped time-series data to render a full trend chart.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { reportsApi } from '@/api/reports';

const filters = ref({ start_date: '', end_date: '', label: '' });
const report = ref({ total_revenue: 0, total_tax: 0, orders: 0 });

const formatMoney = (v) => Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 2 });

const loadReport = async () => {
  const { data } = await reportsApi.sales(filters.value);
  report.value = data.data || data || { total_revenue: 0, total_tax: 0, orders: 0 };
};

onMounted(() => {
  const d = new Date();
  filters.value.start_date = new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10);
  filters.value.end_date = d.toISOString().slice(0, 10);
  loadReport();
});
</script>
