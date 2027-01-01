<template>
  <div class="space-y-6">
    <PageHeader
      title="Sales & POS"
      subtitle="Process point-of-sale orders and review transaction history"
      :icon="ShoppingCart"
    >
      <template #actions>
        <button type="button" class="btn-primary" @click="openSaleModal">
          <PlusCircle :size="16" />
          New Sale
        </button>
      </template>
    </PageHeader>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-xs">
        <Search :size="16" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          v-model="search"
          type="search"
          placeholder="Search invoice # or customer…"
          class="input pl-10"
        />
      </div>
      <p class="text-xs font-medium text-slate-500">
        {{ filteredSales.length }} {{ filteredSales.length === 1 ? 'order' : 'orders' }}
      </p>
    </div>

    <DataTable
      :columns="saleColumns"
      :items="filteredSales"
      :loading="loading"
      empty-message="No sales orders found."
      :actions="[{ label: 'View', handler: viewSale }]"
    >
      <template #cell-invoice_number="{ value }">
        <span class="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">{{ value }}</span>
      </template>
      <template #cell-total="{ value }">
        <span class="font-semibold text-slate-900">SAR {{ Number(value || 0).toFixed(2) }}</span>
      </template>
      <template #cell-payment_method="{ value }">
        <span class="badge-neutral capitalize">{{ String(value || 'cash').replace('_', ' ') }}</span>
      </template>
      <template #cell-status="{ value }">
        <span :class="value === 'completed' ? 'badge-success' : 'badge-warning'" class="capitalize">
          {{ value || 'completed' }}
        </span>
      </template>
    </DataTable>

    <!-- New Sale Modal -->
    <Modal
      :open="saleOpen"
      title="New Sale"
      subtitle="Select customer, payment method, and line items."
      size="lg"
      @close="saleOpen = false"
    >
      <form id="sale-form" class="space-y-5" @submit.prevent="createSale">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

        <div class="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div class="mb-3 flex items-center justify-between">
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-600">Line Items</span>
            <button type="button" class="btn-outline px-3 py-1.5 text-xs" @click="addItem">
              <Plus :size="14" />
              Add Item
            </button>
          </div>

          <div class="space-y-3">
            <div
              v-for="(item, i) in sale.items"
              :key="i"
              class="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200/80 bg-white p-3 sm:grid-cols-12 sm:items-end"
            >
              <div class="sm:col-span-5">
                <label class="label sm:text-[11px]">Product</label>
                <select v-model="item.product_id" class="input text-sm" required @change="onProductSelect(item)">
                  <option value="" disabled>Select product</option>
                  <option v-for="p in products" :key="p.id" :value="p.id">
                    {{ p.name }} ({{ p.sku }})
                  </option>
                </select>
              </div>
              <div class="grid grid-cols-3 gap-2 sm:col-span-6">
                <div>
                  <label class="label sm:text-[11px]">Qty</label>
                  <input v-model.number="item.quantity" type="number" class="input text-sm" min="1" required />
                </div>
                <div>
                  <label class="label sm:text-[11px]">Price</label>
                  <input v-model.number="item.unit_price" type="number" step="0.01" min="0" class="input text-sm" required />
                </div>
                <div>
                  <label class="label sm:text-[11px]">Disc.</label>
                  <input v-model.number="item.discount" type="number" step="0.01" min="0" class="input text-sm" placeholder="0" />
                </div>
              </div>
              <div class="flex justify-end sm:col-span-1">
                <button
                  type="button"
                  class="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                  :disabled="sale.items.length === 1"
                  aria-label="Remove item"
                  @click="removeItem(i)"
                >
                  <Trash2 :size="16" />
                </button>
              </div>
            </div>
          </div>

          <div class="mt-4 flex items-center justify-between border-t border-slate-200 pt-3">
            <span class="text-sm font-medium text-slate-600">Order Total</span>
            <span class="text-xl font-bold tracking-tight text-slate-900">SAR {{ saleTotal.toFixed(2) }}</span>
          </div>
        </div>
      </form>

      <template #footer>
        <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" class="btn-outline" :disabled="processing" @click="saleOpen = false">Cancel</button>
          <button type="submit" form="sale-form" class="btn-primary" :disabled="processing">
            {{ processing ? 'Processing…' : 'Complete Sale' }}
          </button>
        </div>
      </template>
    </Modal>

    <!-- View Sale Details Modal -->
    <Modal
      :open="Boolean(selectedSale)"
      :title="`Invoice ${selectedSale?.invoice_number || ''}`"
      subtitle="Transaction summary"
      size="sm"
      @close="selectedSale = null"
    >
      <dl v-if="selectedSale" class="divide-y divide-slate-100 text-sm">
        <div class="flex justify-between py-2.5">
          <dt class="text-slate-500">Customer</dt>
          <dd class="font-medium text-slate-900">{{ selectedSale.customer?.name || 'Walk-in Customer' }}</dd>
        </div>
        <div class="flex justify-between py-2.5">
          <dt class="text-slate-500">Date</dt>
          <dd class="font-medium text-slate-900">{{ formatDate(selectedSale.sale_date) }}</dd>
        </div>
        <div class="flex justify-between py-2.5">
          <dt class="text-slate-500">Payment Method</dt>
          <dd class="font-medium capitalize text-slate-900">{{ String(selectedSale.payment_method || 'cash').replace('_', ' ') }}</dd>
        </div>
        <div class="flex justify-between py-2.5">
          <dt class="text-slate-500">Status</dt>
          <dd>
            <span :class="selectedSale.status === 'completed' ? 'badge-success' : 'badge-warning'" class="capitalize">
              {{ selectedSale.status || 'completed' }}
            </span>
          </dd>
        </div>
        <div class="flex justify-between py-3 text-base">
          <dt class="font-semibold text-slate-900">Total</dt>
          <dd class="font-bold text-brand-700">SAR {{ Number(selectedSale.total || 0).toFixed(2) }}</dd>
        </div>
      </dl>
      <template #footer>
        <div class="flex justify-end">
          <button type="button" class="btn-outline" @click="selectedSale = null">Close</button>
        </div>
      </template>
    </Modal>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { Plus, PlusCircle, Search, ShoppingCart, Trash2 } from 'lucide-vue-next';
import DataTable from '@/components/common/DataTable.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import Modal from '@/components/common/Modal.vue';
import { useToast } from '@/composables/useToast';
import salesApi from '@/api/sales';
import productsApi from '@/api/products';
import customersApi from '@/api/customers';

const toast = useToast();
const sales = ref([]);
const products = ref([]);
const customers = ref([]);
const search = ref('');
const loading = ref(false);
const saleOpen = ref(false);
const processing = ref(false);
const selectedSale = ref(null);

const sale = ref({
  invoice_number: `INV-${Date.now()}`,
  customer_id: '',
  payment_method: 'cash',
  items: [{ product_id: '', quantity: 1, unit_price: 0, discount: 0 }],
});

const formatDate = (d) => {
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};

const saleColumns = [
  { key: 'invoice_number', label: 'Invoice #', field: 'invoice_number' },
  { key: 'customer', label: 'Customer', field: 'customer', format: (s) => s.customer?.name || 'Walk-in' },
  { key: 'total', label: 'Total', field: 'total' },
  { key: 'payment_method', label: 'Method', field: 'payment_method' },
  { key: 'status', label: 'Status', field: 'status' },
  { key: 'sale_date', label: 'Date', field: 'sale_date', format: (s) => formatDate(s.sale_date) },
];

const filteredSales = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return sales.value;
  return sales.value.filter((s) =>
    [s.invoice_number, s.customer?.name, s.payment_method, s.status]
      .some((v) => String(v || '').toLowerCase().includes(q))
  );
});

const saleTotal = computed(() =>
  sale.value.items.reduce((sum, it) => sum + Number(it.quantity || 0) * Number(it.unit_price || 0) - Number(it.discount || 0), 0)
);

const load = async () => {
  loading.value = true;
  try {
    const [s, p, c] = await Promise.all([salesApi.list(), productsApi.list(), customersApi.list()]);
    sales.value = (s.data || s).data || s;
    products.value = (p.data || p).data || p;
    customers.value = (c.data || c).data || c;
  } catch (e) {
    toast.error(e.response?.data?.message || 'Failed to load sales');
  } finally {
    loading.value = false;
  }
};

const openSaleModal = () => {
  sale.value = {
    invoice_number: `INV-${Date.now()}`,
    customer_id: '',
    payment_method: 'cash',
    items: [{ product_id: '', quantity: 1, unit_price: 0, discount: 0 }],
  };
  saleOpen.value = true;
};

const onProductSelect = (item) => {
  const prod = products.value.find((p) => String(p.id) === String(item.product_id));
  if (prod) {
    item.unit_price = Number(prod.sale_price || 0);
  }
};

const addItem = () => {
  sale.value.items.push({ product_id: '', quantity: 1, unit_price: 0, discount: 0 });
};

const removeItem = (i) => {
  if (sale.value.items.length > 1) sale.value.items.splice(i, 1);
};

const createSale = async () => {
  if (sale.value.items.some((it) => !it.product_id || !it.quantity)) {
    toast.error('Please select a product and quantity for all rows');
    return;
  }
  processing.value = true;
  try {
    const payload = { ...sale.value, customer_id: sale.value.customer_id || null };
    await salesApi.create(payload);
    toast.success('Sale completed successfully');
    saleOpen.value = false;
    await load();
  } catch (e) {
    toast.error(e.response?.data?.message || 'Failed to complete sale');
  } finally {
    processing.value = false;
  }
};

const viewSale = (item) => {
  selectedSale.value = item;
};

onMounted(load);
</script>
