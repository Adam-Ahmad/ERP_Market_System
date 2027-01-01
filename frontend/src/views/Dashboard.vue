<template>
  <div class="space-y-7">
    <section class="relative overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#0f2d5c_0%,#1d4ed8_58%,#2563eb_100%)] px-6 py-7 text-white shadow-xl shadow-brand-900/10 sm:px-8 sm:py-9">
      <div class="pointer-events-none absolute -right-10 -top-32 h-80 w-80 rounded-full border-[48px] border-white/[0.05]" />
      <div class="pointer-events-none absolute bottom-[-110px] right-[26%] h-52 w-52 rounded-full bg-cyan-300/10 blur-2xl" />
      <div class="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div class="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-xs text-blue-50">
            <span class="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Live business overview
          </div>
          <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Dashboard</h1>
          <p class="mt-2 max-w-xl text-sm leading-6 text-slate-400">A clear view of sales, inventory, and branch activity across your business.</p>
        </div>
        <button class="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.12] disabled:cursor-wait disabled:opacity-60" :disabled="loading" @click="refresh">
          <RefreshCw :size="16" :class="{ 'animate-spin': loading }" />
          {{ loading ? 'Refreshing' : 'Refresh data' }}
        </button>
      </div>
    </section>

    <div v-if="error" class="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
      <AlertCircle :size="18" class="mt-0.5 shrink-0" />
      <div>
        <p class="font-semibold">Some dashboard data is unavailable</p>
        <p class="mt-1 text-rose-700">{{ error }}</p>
        <button class="mt-2 font-semibold underline underline-offset-2" @click="refresh">Try again</button>
      </div>
    </div>

    <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Business key performance indicators">
      <KpiCard label="Total sales" :value="formatMoney(stats.total_sales)" trend="Completed sales to date" :positive="true" :icon="CircleDollarSign" />
      <KpiCard label="Orders" :value="stats.sales_count.toLocaleString()" trend="Completed transactions" :positive="true" :icon="ShoppingCart" />
      <KpiCard label="Low stock" :value="stats.low_stock_products.toLocaleString()" trend="Products at or below minimum" :positive="stats.low_stock_products === 0" :icon="AlertTriangle" />
      <KpiCard label="Branches" :value="stats.branch_count.toLocaleString()" trend="Configured locations" :positive="true" :icon="Building2" />
    </section>

    <section class="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,.65fr)]">
      <div class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div class="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 class="text-base font-semibold text-slate-900">Sales performance</h2>
            <p class="mt-1 text-sm text-slate-500">Daily completed revenue · last 7 days</p>
          </div>
          <span class="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">SAR</span>
        </div>
        <div class="relative h-64 sm:h-72">
          <LineChart :chart-data="chartData" :options="chartOptions" />
          <div v-if="!loading && chartData.datasets[0].data.length === 0" class="absolute inset-0 flex items-center justify-center text-sm text-slate-500">
            No sales recorded in this period.
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div class="mb-5 flex items-center justify-between">
          <div>
            <h2 class="text-base font-semibold text-slate-900">Inventory watch</h2>
            <p class="mt-1 text-sm text-slate-500">Items at or below reorder level</p>
          </div>
          <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><AlertTriangle :size="17" /></span>
        </div>

        <div v-if="lowStockItems.length" class="divide-y divide-slate-100">
          <div v-for="item in lowStockItems" :key="item.id" class="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-slate-800">{{ item.name }}</p>
              <p class="mt-1 truncate text-xs text-slate-500">{{ item.sku }} <span v-if="item.unit">· {{ item.unit }}</span></p>
            </div>
            <div class="shrink-0 text-right">
              <p class="text-sm font-semibold text-rose-600">{{ Number(item.stock_quantity).toLocaleString() }} left</p>
              <p class="mt-0.5 text-[11px] text-slate-500">Min. {{ Number(item.min_stock).toLocaleString() }}</p>
            </div>
          </div>
        </div>
        <div v-else class="flex min-h-36 flex-col items-center justify-center text-center">
          <span class="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><Check :size="18" /></span>
          <p class="mt-3 text-sm font-medium text-slate-700">Stock levels look good</p>
          <p class="mt-1 text-xs text-slate-500">No items need immediate attention.</p>
        </div>
      </div>
    </section>

    <section class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div class="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 class="text-base font-semibold text-slate-900">Recent sales</h2>
          <p class="mt-1 text-sm text-slate-500">Latest completed transactions</p>
        </div>
        <RouterLink to="/sales" class="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-900">
          View sales <ArrowUpRight :size="15" />
        </RouterLink>
      </div>
      <div v-if="recentSales.length" class="divide-y divide-slate-100">
        <div v-for="sale in recentSales" :key="sale.id" class="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
          <div class="flex min-w-0 items-center gap-3">
            <div class="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs font-semibold text-slate-600 sm:flex">
              {{ (sale.invoice_number || 'SA').slice(-2) }}
            </div>
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-slate-800">{{ sale.customer?.name || 'Walk-in customer' }}</p>
              <p class="mt-1 truncate text-xs text-slate-500">{{ sale.invoice_number || `Sale #${sale.id}` }} · {{ formatDate(sale.sale_date) }}</p>
            </div>
          </div>
          <div class="shrink-0 text-right">
            <p class="text-sm font-semibold text-slate-900">{{ formatMoney(sale.total) }}</p>
            <span class="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700"><span class="h-1.5 w-1.5 rounded-full bg-emerald-500" />Completed</span>
          </div>
        </div>
      </div>
      <p v-else class="py-8 text-center text-sm text-slate-500">No completed sales yet.</p>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { Chart as ChartJS, registerables } from 'chart.js';
import { LineChart } from 'vue-chart-3';
import { AlertCircle, AlertTriangle, ArrowUpRight, Building2, Check, CircleDollarSign, RefreshCw, ShoppingCart } from 'lucide-vue-next';
import KpiCard from '@/components/common/KpiCard.vue';
import { reportsApi } from '@/api/reports';
import { productsApi } from '@/api/products';

ChartJS.register(...registerables);

const loading = ref(false);
const error = ref('');
const stats = ref({ total_sales: 0, sales_count: 0, low_stock_products: 0, branch_count: 0 });
const recentSales = ref([]);
const lowStockItems = ref([]);
const chartData = ref({ labels: [], datasets: [{ label: 'Revenue', data: [] }] });
const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { intersect: false, mode: 'index' },
  plugins: {
    legend: { display: false },
    tooltip: { callbacks: { label: (context) => ` ${formatMoney(context.parsed.y)}` } },
  },
  scales: {
    x: { grid: { display: false }, border: { display: false }, ticks: { color: '#94a3b8', maxRotation: 0 } },
    y: {
      beginAtZero: true,
      grid: { color: '#f1f5f9' },
      border: { display: false, dash: [4, 4] },
      ticks: { color: '#94a3b8', maxTicksLimit: 5, callback: (value) => Number(value).toLocaleString() },
    },
  },
};

const formatMoney = (value) => new Intl.NumberFormat('en-SA', {
  style: 'currency',
  currency: 'SAR',
  maximumFractionDigits: 0,
}).format(Number(value) || 0);

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const refresh = async () => {
  loading.value = true;
  error.value = '';
  try {
    const [dashboardResult, productResult] = await Promise.allSettled([
      reportsApi.dashboard(),
      productsApi.list(),
    ]);
    if (dashboardResult.status === 'rejected') throw dashboardResult.reason;
    const dashboardResponse = dashboardResult.value;
    const data = dashboardResponse.data.data || dashboardResponse.data;
    stats.value = {
      total_sales: Number(data.total_sales) || 0,
      sales_count: Number(data.sales_count) || 0,
      low_stock_products: Number(data.low_stock_products) || 0,
      branch_count: Number(data.branch_count) || 0,
    };
    recentSales.value = data.recent_sales || [];
    if (productResult.status === 'fulfilled') {
      const products = productResult.value.data.data || productResult.value.data;
      lowStockItems.value = products
        .filter((product) => Number(product.stock_quantity) <= Number(product.min_stock))
        .slice(0, 5);
    } else {
      lowStockItems.value = [];
      error.value = 'Inventory alert details could not be loaded. Check your permissions and try again.';
    }
    const dailySales = data.sales_by_day || [];
    chartData.value = {
      labels: dailySales.map((item) => {
        const date = String(item.date).slice(0, 10);
        return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
      }),
      datasets: [{
        label: 'Revenue',
        data: dailySales.map((item) => Number(item.total) || 0),
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.10)',
        fill: true,
        tension: 0.38,
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: '#2563eb',
      }],
    };
  } catch (requestError) {
    error.value = requestError.response?.data?.message || 'Check your connection and try again.';
  } finally {
    loading.value = false;
  }
};

onMounted(refresh);
</script>
