<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold text-slate-900">Products &amp; Inventory</h1>
        <p class="text-slate-600 text-sm">Catalog and stock levels</p>
      </div>
      <button @click="openCreateModal" class="btn-primary px-4 py-2">
        <i class="lucide-icon mr-2" data-lucide="package-plus"></i> Add Product
      </button>
    </div>

    <div class="flex gap-2 mb-2">
      <input v-model="search" type="search" placeholder="Search by name or SKU…" class="input w-64" />
    </div>

    <DataTable
      :columns="productColumns"
      :items="filtered"
      :actions="[
        { label: 'Edit', handler: openEdit },
        { label: 'Delete', handler: removeProduct }
      ]"
    />

    <div v-if="creating || editing" class="card p-6 mt-4">
      <h3 class="text-sm font-semibold text-slate-900 mb-4">{{ creating ? 'New Product' : 'Edit Product' }}</h3>
      <form @submit.prevent="saveProduct" class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="label">SKU</label>
          <input v-model="form.sku" class="input" required />
        </div>
        <div class="md:col-span-2">
          <label class="label">Name</label>
          <input v-model="form.name" class="input" required />
        </div>
        <div>
          <label class="label">Category</label>
          <select v-model="form.category_id" class="input">
            <option value="">None</option>
            <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
        <div>
          <label class="label">Branch</label>
          <select v-model="form.branch_id" class="input">
            <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }}</option>
          </select>
        </div>
        <div>
          <label class="label">Purchase Price</label>
          <input v-model="form.purchase_price" class="input" type="number" step="0.01" />
        </div>
        <div>
          <label class="label">Sale Price</label>
          <input v-model="form.sale_price" class="input" type="number" step="0.01" required />
        </div>
        <div>
          <label class="label">Stock Quantity</label>
          <input v-model="form.stock_quantity" class="input" type="number" />
        </div>
        <div>
          <label class="label">Min Stock</label>
          <input v-model="form.min_stock" class="input" type="number" />
        </div>
        <div>
          <label class="label">Unit</label>
          <input v-model="form.unit" class="input" value="pcs" />
        </div>
        <div class="md:col-span-3 flex gap-3">
          <button type="submit" class="btn-primary px-4">{{ creating ? 'Create' : 'Update' }}</button>
          <button type="button" @click="closeModal" class="btn-outline px-4">Cancel</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import DataTable from '@/components/common/DataTable.vue';
import productsApi from '@/api/products';
import categoriesApi from '@/api/categories';
import branchesApi from '@/api/branches';

const products = ref([]);
const categories = ref([]);
const branches = ref([]);
const search = ref('');
const form = ref({ sku: '', name: '', category_id: '', branch_id: '', purchase_price: 0, sale_price: 0, stock_quantity: 0, min_stock: 0, unit: 'pcs' });
const creating = ref(false);
const editing = ref(null);

const productColumns = [
  { label: 'SKU', field: 'sku' },
  { label: 'Name', field: 'name' },
  { label: 'Category', field: 'category', format: (p) => p.category?.name || '—' },
  { label: 'Sale Price', field: 'sale_price', format: (v) => 'SAR ' + Number(v || 0).toFixed(2) },
  { label: 'Stock', field: 'stock_quantity' },
  { label: 'Min', field: 'min_stock' },
  { label: 'Status', field: 'is_active', format: (v) => (v ? 'Active' : 'Inactive') },
];

const filtered = computed(() => {
  const s = search.value.toLowerCase();
  return products.value.filter((p) => p.name.toLowerCase().includes(s) || p.sku.toLowerCase().includes(s));
});

const load = async () => {
  const [p, c, b] = await Promise.all([productsApi.list(), categoriesApi.list(), branchesApi.list()]);
  products.value = (p.data || p).data || p;
  categories.value = (c.data || c).data || c;
  branches.value = (b.data || b).data || b;
};

const openCreateModal = () => { creating.value = true; editing.value = null; form.value = { sku: '', name: '', category_id: '', branch_id: '', purchase_price: 0, sale_price: 0, stock_quantity: 0, min_stock: 0, unit: 'pcs' }; };
const openEdit = (item) => { creating.value = false; editing.value = item; form.value = { ...item }; };
const closeModal = () => { creating.value = false; editing.value = null; };

const saveProduct = async () => {
  try {
    if (editing.value) await productsApi.update(editing.value.id, form.value);
    else await productsApi.create(form.value);
    closeModal();
    await load();
  } catch (e) { alert(e.response?.data?.message || 'Failed to save product'); }
};

const removeProduct = async (item) => {
  if (!confirm(`Delete product "${item.name}"?`)) return;
  try {
    await productsApi.remove(item.id);
    await load();
  } catch (e) { alert(e.response?.data?.message || 'Failed to delete'); }
};

onMounted(load);
</script>
