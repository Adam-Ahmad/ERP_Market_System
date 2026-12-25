<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold text-slate-900">Branches</h1>
        <p class="text-slate-600 text-sm">Manage business locations</p>
      </div>
      <button @click="openCreateModal" class="btn-primary px-4 py-2">
        <i class="lucide-icon mr-2" data-lucide="plus"></i> Add Branch
      </button>
    </div>

    <DataTable
      :columns="branchColumns"
      :items="branches"
      :actions="[
        { label: 'Edit', handler: openEdit },
        { label: 'Delete', handler: removeBranch }
      ]"
    />

    <div v-if="creating || editing" class="card p-6 mt-4">
      <h3 class="text-sm font-semibold text-slate-900 mb-4">{{ creating ? 'New Branch' : 'Edit Branch' }}</h3>
      <form @submit.prevent="saveBranch" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="col-span-2">
          <label class="label">Branch Name</label>
          <input v-model="form.name" class="input" required />
        </div>
        <div>
          <label class="label">Code</label>
          <input v-model="form.code" class="input" placeholder="e.g. HQ" required />
        </div>
        <div>
          <label class="label">City</label>
          <input v-model="form.city" class="input" required />
        </div>
        <div>
          <label class="label">Country</label>
          <input v-model="form.country" class="input" value="Saudi Arabia" required />
        </div>
        <div>
          <label class="label">Phone</label>
          <input v-model="form.phone" class="input" />
        </div>
        <div>
          <label class="label">Email</label>
          <input v-model="form.email" class="input" type="email" />
        </div>
        <div class="md:col-span-2 flex gap-3">
          <button type="submit" class="btn-primary px-4">{{ creating ? 'Create' : 'Update' }}</button>
          <button type="button" @click="closeModal" class="btn-outline px-4">Cancel</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import DataTable from '@/components/common/DataTable.vue';
import branchesApi from '@/api/branches';

const branches = ref([]);
const form = ref({ name: '', code: '', city: '', country: '', phone: '', email: '' });
const creating = ref(false);
const editing = ref(null);
const loading = ref(false);

const branchColumns = [
  { label: 'Name', field: 'name' },
  { label: 'Code', field: 'code' },
  { label: 'City', field: 'city' },
  { label: 'Country', field: 'country' },
  { label: 'Phone', field: 'phone' },
  { label: 'Email', field: 'email' },
  { label: 'Status', field: 'is_active', format: (v) => (v ? 'Active' : 'Inactive') },
];

const load = async () => {
  loading.value = true;
  const { data } = await branchesApi.list();
  branches.value = data.data || data;
  loading.value = false;
};

const openCreateModal = () => { creating.value = true; editing.value = null; form.value = { name: '', code: '', city: '', country: '', phone: '', email: '' }; };
const openEdit = (item) => { creating.value = false; editing.value = item; form.value = { ...item }; };
const closeModal = () => { creating.value = false; editing.value = null; };

const saveBranch = async () => {
  try {
    if (editing.value) await branchesApi.update(editing.value.id, form.value);
    else await branchesApi.create(form.value);
    closeModal();
    await load();
  } catch (e) { alert(e.response?.data?.message || 'Failed to save branch'); }
};

const removeBranch = async (item) => {
  if (!confirm(`Delete branch "${item.name}"?`)) return;
  try {
    await branchesApi.remove(item.id);
    await load();
  } catch (e) { alert(e.response?.data?.message || 'Failed to delete'); }
};

onMounted(load);
</script>
