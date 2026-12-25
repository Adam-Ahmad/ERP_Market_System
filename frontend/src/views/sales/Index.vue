<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold text-slate-900">Sales</h1>
        <p class="text-slate-600 text-sm">Point of sale and order history</p>
      </div>
      <button @click="openSaleModal" class="btn-primary px-4 py-2">
        <i class="lucide-icon mr-2" data-lucide="plus-circle"></i> New Sale
      </button>
    </div>

    <DataTable
      :columns="saleColumns"
      :items="sales"
      :actions="[{ label: 'View', handler: viewSale }]"
    />

    <div v-if="saleOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="fixed inset-0 bg-black/40 backdrop-blur-sm" @click="saleOpen = false" />
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-bold text-slate-900">New Sale</h3>
          <button @click="saleOpen = false" class="text-slate-400 hover:text-slate-900">
            <i class="lucide-icon" data-lucide="x"></i>
          </button>
        </div>

        <form @submit.prevent="createSale" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="label">Customer</label>
              <select v-model="sale.customer_id" class="input">
                <option value="">Walk-in Customer</option>
                <option v-for="c in customers" :key="c.id" :value="c.id">{{ c.name }}</option>
              </select>
            </div>
            <div>
              <label class="label">Payment Method</label>
              <select v-model="sale.payment_method" class="input">
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="credit">Credit</option>
              </select>
            </div>
          </div>

          <div class="border-t pt-4">
            <div class="flex justify-between items-center mb-2">
              <span class="text-sm font-medium text-slate-700">Items</span>
              <button type="button" @click="addItem" class="btn-secondary text-xs px-2 py-1">+ Add Item</button>
            </div>
            <div v-for="(item, i) in sale.items" :key="i" class="grid grid-cols-1 md:grid-cols-5 gap-2 mb-2">
              <div>
                <select v-model="item.product_id" class="input w-full text-sm">
                  <option value="">Select product</option>
                  <option v-for="p in products" :key="p.id" :value="p.id">{{ p.name }} ({{ p.sku }})</option>
                </select>
              </div>
              <div>
                <input v-model="item.quantity" type="number" class="input w-full text-sm" min="1" />
              </div>
              <div>
                <input v-model="item.unit_price" type="number" step="0.01" class="input w-full text-sm" />
              </div>
              <div>
                <input v-model="item.discount" type="number" step="0.01" class="input w-full text-sm" placeholder="0" />
              </div>
              <div class="flex items-end">
                <button @click="removeItem(i)" class="btn-danger text-xs px-2 py-1">Remove</button>
              </div>
            </div>
            <div class="mt-2 text-right">
              <div class="text-lg font-bold">Total: SAR {{ saleTotal.toFixed(2) }}</div>
            </div>
          </div>

          <div class="mt-6 flex gap-3">
            <button type="submit" class="btn-primary flex-1 py-2" :disabled="processing">Complete Sale</button>
            <button type="button" @click="saleOpen = false" class="btn-outline px-4 py-2">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import DataTable from '@/components/common/DataTable.vue';
import salesApi from '@/api/sales';
import productsApi from '@/api/products';
import customersApi from '@/api/customers';

const sales = ref([]);
const products = ref([]);
const customers = ref([]);
const saleOpen = ref(false);
const processing = ref(false);

const sale = ref({
  invoice_number: 'INV-' + Date.now(),
  customer_id: '',
  payment_method: 'cash',
  items: [{ product_id: '', quantity: 1, unit_price: 0, discount: 0 }],
});

const saleColumns = [
  { label: 'Invoice #', field: 'invoice_number' },
  { label: 'Customer', field: 'customer', format: (s) => s.customer?.name || 'Walk-in' },
  { label: 'Total', field: 'total', format: (v) => 'SAR ' + Number(v || 0).toFixed(2) },
  { label: 'Method', field: 'payment_method' },
  { label: 'Status', field: 'status', format: (v) => v.charAt(0).toUpperCase() + v.slice(1) },
  { label: 'Date', field: 'sale_date', format: (d) => new Date(d).toLocaleDateString() },
];

const saleTotal = computed(() =>
  sale.value.items.reduce((sum, it) => sum + Number(it.quantity || 0) * Number(it.unit_price || 0) - Number(it.discount || 0), 0)
);

const load = async () => {
  const [s, p, c] = await Promise.all([salesApi.list(), productsApi.list(), customersApi.list()]);
  sales.value = (s.data || s).data || s;
  products.value = (p.data || p).data || p;
  customers.value = (c.data || c).data || c;
};

const openSaleModal = () => {
  sale.value = { invoice_number: 'INV-' + Date.now(), customer_id: '', payment_method: 'cash', items: [{ product_id: '', quantity: 1, unit_price: 0, discount: 0 }] };
  saleOpen.value = true;
};

const addItem = () => {
  sale.value.items.push({ product_id: '', quantity: 1, unit_price: 0, discount: 0 });
};

const removeItem = (i) => {
  if (sale.value.items.length > 1) sale.value.items.splice(i, 1);
};

const createSale = async () => {
  if (sale.value.items.some((it) => !it.product_id || !it.quantity)) {
    alert('Please complete all item rows');
    return;
  }
  processing.value = true;
  try {
    await salesApi.create(sale.value);
    saleOpen.value = false;
    await load();
  } catch (e) {
    alert(e.response?.data?.message || 'Failed to complete sale');
  } finally {
    processing.value = false;
  }
};

const viewSale = (item) => alert(`Invoice ${item.invoice_number}\nTotal: SAR ${item.total}\nStatus: ${item.status}`);
const removeSale = async (item) => { /* not exposed in this view */ };

onMounted(load);
</script>
