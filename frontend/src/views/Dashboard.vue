<template>
  <div class="space-y-6">
    <!-- Page header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p class="text-slate-600">Business overview across all branches</p>
      </div>
      <div class="flex gap-2">
        <button class="btn-secondary hidden sm:flex" @click="refresh">
          <i class="lucide-icon mr-2" data-lucide="refresh-cw"></i> Refresh
        </button>
      </div>
    </div>

    <!-- KPI cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <kpi-card label="Total Sales" value="SAR {{ formatMoney(stats.total_sales) }}" trend="+12% vs last month" positive icon="DollarSign" />
      <kpi-card label="Orders" value="{{ stats.sales_count }}" trend="+8% this week" positive icon="ShoppingCart" />
      <kpi-card label="Low Stock" value="{{ stats.low_stock_products }}" trend="Items need restock" :positive="stats.low_stock_products === 0" icon="AlertTriangle" />
      <kpi-card label="Branches" value="2" trend="All active" icon="Building2" />
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Sales trend chart -->
      <div class="card p-6">
        <h3 class="text-sm font-semibold text-slate-900 mb-4">Sales Trend (7 Days)</h3>
        <LineChart :data="chartData" height="260" />
      </div>

      <!-- Low stock list -->
      <div class="card p-6">
        <h3 class="text-sm font-semibold text-slate-900 mb-4">Low Stock Alerts</h3>
        <div class="space-y-3" v-if="lowStockItems.length">
          <div v-for="item in lowStockItems" :key="item.id" class="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
            <div>
              <div class="text-sm font-medium text-slate-900">{{ item.name }}</div>
              <div class="text-xs text-slate-500">{{ item.sku }} · {{ item.unit }}</div>
            </div>
            <div class="text-right">
              <div class="text-sm font-medium text-red-600">{{ item.stock_quantity }} left</div>
              <span class="badge badge-warning">Below min</span>
            </div>
          </div>
        </div>
        <p v-else class="text-xs text-slate-500 text-center py-4">No low-stock items.</p>
      </div>

      <!-- Recent sales -->
      <div class="card p-6">
        <h3 class="text-sm font-semibold text-slate-900 mb-4">Recent Sales</h3>
        <div class="space-y-3" v-if="recentSales.length">
          <div v-for="sale in recentSales" :key="sale.id" class="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 text-xs font-bold">
                {{ sale.invoice_number.slice(-2) }}
              </div>
              <div>
                <div class="text-sm font-medium text-slate-900">{{ sale.customer?.name || 'Walk-in' }}</div>
                <div class="text-xs text-slate-500">{{ formatDate(sale.sale_date) }}</div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-sm font-medium text-slate-900">SAR {{ formatMoney(sale.total) }}</div>
              <span class="badge badge-success text-xs">Completed</span>
            </div>
          </div>
        </div>
        <p v-else class="text-xs text-slate-500 text-center py-4">No recent sales.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { LineChart as Line } from 'vue-chart-3';
import { reportsApi } from '@/api/reports';

const LineChart = Line;
const stats = ref({ total_sales: 0, sales_count: 0, low_stock_products: 0 });
const recentSales = ref([]);
const chartData = ref({ labels: [], datasets: [] });

const formatMoney = (v) => Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 2 });
const formatDate = (d) => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

const fetchDashboard = async () => {
  const { data } = await reportsApi.dashboard();
  const d = data.data || data;
  stats.value = {
    total_sales: d.total_sales || 0,
    sales_count: d.sales_count || 0,
    low_stock_products: d.low_stock_products || 0,
  };
  recentSales.value = d.recent_sales || [];
  chartData.value = {
    labels: (d.sales_by_day || []).map((x) => x.date),
    datasets: [
      {
        label: 'Revenue',
        data: (d.sales_by_day || []).map((x) => Number(x.total || 0)),
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 3,
      },
    ],
  };
};

const lowStockItems = ref([]);

onMounted(async () => {
  await fetchDashboard();
  try {
    const { data } = await (await import('@/api/products')).productsApi.list();
    const products = data.data || data;
    lowStockItems.value = products.filter((p) => p.stock_quantity <= p.min_stock).slice(0, 6);
  } catch (e) {
    console.warn('Could not load low stock items', e);
  }
});

const refresh = fetchDashboard;
</script>
