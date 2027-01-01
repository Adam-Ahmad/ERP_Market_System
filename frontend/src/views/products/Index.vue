<template>
  <div class="space-y-6">
    <PageHeader
      title="Products & Inventory"
      subtitle="Manage product catalog, pricing, and branch stock levels"
      :icon="Package"
    >
      <template #actions>
        <button type="button" class="btn-primary" @click="openCreateModal">
          <PackagePlus :size="16" />
          Add Product
        </button>
      </template>
    </PageHeader>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
        <div class="relative w-full sm:max-w-xs">
          <Search :size="16" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            v-model="search"
            type="search"
            placeholder="Search by name or SKU…"
            class="input pl-10"
          />
        </div>
        <select v-model="selectedCategory" class="input w-full sm:w-48">
          <option value="">All categories</option>
          <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
      </div>
      <p class="text-xs font-medium text-slate-500">
        {{ filtered.length }} {{ filtered.length === 1 ? 'product' : 'products' }}
      </p>
    </div>

    <DataTable
      :columns="productColumns"
      :items="filtered"
      :loading="loading"
      empty-message="No products match your filters."
      :actions="[
        { label: 'Edit', handler: openEdit },
        { label: 'Delete', variant: 'danger', handler: confirmDelete }
      ]"
    >
      <template #cell-sku="{ value }">
        <span class="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">{{ value }}</span>
      </template>
      <template #cell-sale_price="{ value }">
        <span class="font-semibold text-slate-900">SAR {{ Number(value || 0).toFixed(2) }}</span>
      </template>
      <template #cell-stock_quantity="{ item }">
        <span
          :class="Number(item.stock_quantity) <= Number(item.min_stock) ? 'badge-danger' : 'badge-success'"
        >
          {{ Number(item.stock_quantity || 0).toLocaleString() }} {{ item.unit || 'pcs' }}
        </span>
      </template>
      <template #cell-is_active="{ item }">
        <span :class="item.is_active ? 'badge-success' : 'badge-neutral'">
          {{ item.is_active ? 'Active' : 'Inactive' }}
        </span>
      </template>
    </DataTable>

    <Modal
      :open="modalOpen"
      :title="editing ? 'Edit Product' : 'New Product'"
      subtitle="Set SKU, pricing, category, and stock thresholds."
      size="lg"
      @close="closeModal"
    >
      <form id="product-form" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" @submit.prevent="saveProduct">
        <div>
          <label class="label">SKU</label>
          <input v-model="form.sku" class="input font-mono" placeholder="e.g. PRD-001" required />
        </div>
        <div class="sm:col-span-2">
          <label class="label">Product Name</label>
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
            <option value="">All / Unassigned</option>
            <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }}</option>
          </select>
        </div>
        <div>
          <label class="label">Unit</label>
          <input v-model="form.unit" class="input" placeholder="pcs" />
        </div>
        <div>
          <label class="label">Purchase Price (SAR)</label>
          <input v-model="form.purchase_price" class="input" type="number" step="0.01" min="0" />
        </div>
        <div>
          <label class="label">Sale Price (SAR)</label>
          <input v-model="form.sale_price" class="input" type="number" step="0.01" min="0" required />
        </div>
        <div>
          <label class="label">Stock Quantity</label>
          <input v-model="form.stock_quantity" class="input" type="number" min="0" />
        </div>
        <div>
          <label class="label">Min Stock Alert</label>
          <input v-model="form.min_stock" class="input" type="number" min="0" />
        </div>
      </form>

      <template #footer>
        <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" class="btn-outline" :disabled="saving" @click="closeModal">Cancel</button>
          <button type="submit" form="product-form" class="btn-primary" :disabled="saving">
            {{ saving ? 'Saving…' : (editing ? 'Save Changes' : 'Create Product') }}
          </button>
        </div>
      </template>
    </Modal>

    <ConfirmDialog
      :open="Boolean(deletingItem)"
      title="Delete product"
      :message="`Are you sure you want to delete &quot;${deletingItem?.name}&quot;?`"
      :loading="deleting"
      @cancel="deletingItem = null"
      @confirm="removeProduct"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { Package, PackagePlus, Search } from 'lucide-vue-next';
import DataTable from '@/components/common/DataTable.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import Modal from '@/components/common/Modal.vue';
import ConfirmDialog from '@/components/common/ConfirmDialog.vue';
import { useToast } from '@/composables/useToast';
import productsApi from '@/api/products';
import categoriesApi from '@/api/categories';
import branchesApi from '@/api/branches';

const toast = useToast();
const products = ref([]);
const categories = ref([]);
const branches = ref([]);
const search = ref('');
const selectedCategory = ref('');
const form = ref({ sku: '', name: '', category_id: '', branch_id: '', purchase_price: 0, sale_price: 0, stock_quantity: 0, min_stock: 0, unit: 'pcs' });
const creating = ref(false);
const editing = ref(null);
const loading = ref(false);
const saving = ref(false);
const deletingItem = ref(null);
const deleting = ref(false);

const modalOpen = computed(() => creating.value || Boolean(editing.value));

const productColumns = [
  { key: 'sku', label: 'SKU', field: 'sku' },
  { key: 'name', label: 'Name', field: 'name' },
  { key: 'category', label: 'Category', field: 'category', format: (p) => p.category?.name || '—' },
  { key: 'sale_price', label: 'Sale Price', field: 'sale_price' },
  { key: 'stock_quantity', label: 'Stock', field: 'stock_quantity' },
  { key: 'min_stock', label: 'Min', field: 'min_stock' },
  { key: 'is_active', label: 'Status', field: 'is_active' },
];

const filtered = computed(() => {
  const s = search.value.trim().toLowerCase();
  return products.value.filter((p) => {
    const matchesSearch = !s || p.name.toLowerCase().includes(s) || p.sku.toLowerCase().includes(s);
    const matchesCat = !selectedCategory.value || String(p.category_id) === String(selectedCategory.value);
    return matchesSearch && matchesCat;
  });
});

const load = async () => {
  loading.value = true;
  try {
    const [p, c, b] = await Promise.all([productsApi.list(), categoriesApi.list(), branchesApi.list()]);
    products.value = (p.data || p).data || p;
    categories.value = (c.data || c).data || c;
    branches.value = (b.data || b).data || b;
  } catch (e) {
    toast.error(e.response?.data?.message || 'Failed to load products');
  } finally {
    loading.value = false;
  }
};

const openCreateModal = () => {
  creating.value = true;
  editing.value = null;
  form.value = { sku: '', name: '', category_id: '', branch_id: '', purchase_price: 0, sale_price: 0, stock_quantity: 0, min_stock: 0, unit: 'pcs' };
};

const openEdit = (item) => {
  creating.value = false;
  editing.value = item;
  form.value = { ...item, category_id: item.category_id ?? '', branch_id: item.branch_id ?? '' };
};

const closeModal = () => {
  creating.value = false;
  editing.value = null;
};

const saveProduct = async () => {
  saving.value = true;
  try {
    const payload = {
      ...form.value,
      category_id: form.value.category_id || null,
      branch_id: form.value.branch_id || null,
    };
    if (editing.value) {
      await productsApi.update(editing.value.id, payload);
      toast.success('Product updated successfully');
    } else {
      await productsApi.create(payload);
      toast.success('Product created successfully');
    }
    closeModal();
    await load();
  } catch (e) {
    toast.error(e.response?.data?.message || 'Failed to save product');
  } finally {
    saving.value = false;
  }
};

const confirmDelete = (item) => {
  deletingItem.value = item;
};

const removeProduct = async () => {
  if (!deletingItem.value) return;
  deleting.value = true;
  try {
    await productsApi.remove(deletingItem.value.id);
    toast.success('Product deleted');
    deletingItem.value = null;
    await load();
  } catch (e) {
    toast.error(e.response?.data?.message || 'Failed to delete product');
  } finally {
    deleting.value = false;
  }
};

onMounted(load);
</script>
