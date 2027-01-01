<template>
  <div class="space-y-6">
    <PageHeader
      title="Reports & Analytics"
      subtitle="Sales performance and tax summary across custom date ranges"
      :icon="BarChart3"
    />

    <section class="grid grid-cols-1 gap-4 sm:grid-cols-3" aria-label="Report metrics">
      <KpiCard
        label="Total Revenue"
        :value="`SAR ${formatMoney(report.total_revenue)}`"
        trend="Gross revenue in selected period"
        :positive="true"
        :icon="CircleDollarSign"
      />
      <KpiCard
        label="Total Tax"
        :value="`SAR ${formatMoney(report.total_tax)}`"
        trend="Collected VAT / tax"
        :positive="true"
        :icon="Percent"
      />
      <KpiCard
        label="Orders"
        :value="Number(report.orders || 0).toLocaleString()"
        trend="Completed orders in period"
        :positive="true"
        :icon="ShoppingCart"
      />
    </section>

    <div class="card p-5 sm:p-6">
      <form class="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-end" @submit.prevent="loadReport">
        <div class="flex-1">
          <label class="label">From Date</label>
          <input v-model="filters.start_date" type="date" class="input" />
        </div>
        <div class="flex-1">
          <label class="label">To Date</label>
          <input v-model="filters.end_date" type="date" class="input" />
        </div>
        <button type="submit" class="btn-primary sm:w-auto" :disabled="loading">
          <Filter :size="15" />
          {{ loading ? 'Loading…' : 'Apply Filter' }}
        </button>
      </form>

      <div class="mt-5">
        <div class="mb-3 flex items-center justify-between">
          <h2 class="text-base font-semibold text-slate-900">Sales Summary</h2>
          <span class="badge-info">{{ periodLabel }}</span>
        </div>

        <DataTable :columns="summaryColumns" :items="summaryRows" :loading="loading" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { BarChart3, CircleDollarSign, Filter, Percent, ShoppingCart } from 'lucide-vue-next';
import KpiCard from '@/components/common/KpiCard.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import DataTable from '@/components/common/DataTable.vue';
import { useToast } from '@/composables/useToast';
import { reportsApi } from '@/api/reports';

const toast = useToast();
const filters = ref({ start_date: '', end_date: '' });
const report = ref({ total_revenue: 0, total_tax: 0, orders: 0 });
const loading = ref(false);

const formatMoney = (v) => Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const periodLabel = computed(() => {
  if (filters.value.start_date && filters.value.end_date) {
    return `${filters.value.start_date} → ${filters.value.end_date}`;
  }
  return 'Selected period';
});

const summaryColumns = [
  { key: 'period', label: 'Period', field: 'period' },
  { key: 'revenue', label: 'Revenue', field: 'revenue' },
  { key: 'tax', label: 'Tax', field: 'tax' },
  { key: 'orders', label: 'Orders', field: 'orders' },
];

const summaryRows = computed(() => [
  {
    id: 1,
    period: periodLabel.value,
    revenue: `SAR ${formatMoney(report.value.total_revenue)}`,
    tax: `SAR ${formatMoney(report.value.total_tax)}`,
    orders: Number(report.value.orders || 0).toLocaleString(),
  },
]);

const loadReport = async () => {
  loading.value = true;
  try {
    const { data } = await reportsApi.sales(filters.value);
    report.value = data.data || data || { total_revenue: 0, total_tax: 0, orders: 0 };
  } catch (e) {
    toast.error(e.response?.data?.message || 'Failed to load sales report');
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  const d = new Date();
  filters.value.start_date = new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10);
  filters.value.end_date = d.toISOString().slice(0, 10);
  loadReport();
});
</script>
