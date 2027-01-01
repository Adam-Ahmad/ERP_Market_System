<template>
  <div class="space-y-6">
    <PageHeader
      title="Branches"
      subtitle="Manage business locations and regional contact details"
      :icon="Building2"
    >
      <template #actions>
        <button type="button" class="btn-primary" @click="openCreateModal">
          <Plus :size="16" />
          Add Branch
        </button>
      </template>
    </PageHeader>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-xs">
        <Search :size="16" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          v-model="search"
          type="search"
          placeholder="Search branches by name, code, city…"
          class="input pl-10"
        />
      </div>
      <p class="text-xs font-medium text-slate-500">
        {{ filteredBranches.length }} {{ filteredBranches.length === 1 ? 'branch' : 'branches' }}
      </p>
    </div>

    <DataTable
      :columns="branchColumns"
      :items="filteredBranches"
      :loading="loading"
      empty-message="No branches match your search."
      :actions="[
        { label: 'Edit', handler: openEdit },
        { label: 'Delete', variant: 'danger', handler: confirmDelete }
      ]"
    >
      <template #cell-code="{ value }">
        <span class="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">{{ value || '—' }}</span>
      </template>
      <template #cell-is_active="{ item }">
        <span :class="item.is_active ? 'badge-success' : 'badge-neutral'">
          <span class="h-1.5 w-1.5 rounded-full" :class="item.is_active ? 'bg-emerald-500' : 'bg-slate-400'" />
          {{ item.is_active ? 'Active' : 'Inactive' }}
        </span>
      </template>
    </DataTable>

    <Modal
      :open="modalOpen"
      :title="editing ? 'Edit Branch' : 'New Branch'"
      subtitle="Enter branch location and contact information."
      @close="closeModal"
    >
      <form id="branch-form" class="grid grid-cols-1 gap-4 sm:grid-cols-2" @submit.prevent="saveBranch">
        <div class="sm:col-span-2">
          <label class="label">Branch Name</label>
          <input v-model="form.name" class="input" placeholder="e.g. Riyadh Headquarters" required />
        </div>
        <div>
          <label class="label">Code</label>
          <input v-model="form.code" class="input font-mono uppercase" placeholder="e.g. HQ" required />
        </div>
        <div>
          <label class="label">City</label>
          <input v-model="form.city" class="input" placeholder="e.g. Riyadh" required />
        </div>
        <div>
          <label class="label">Country</label>
          <input v-model="form.country" class="input" placeholder="Saudi Arabia" required />
        </div>
        <div>
          <label class="label">Phone</label>
          <input v-model="form.phone" class="input" placeholder="+966 5x xxx xxxx" />
        </div>
        <div class="sm:col-span-2">
          <label class="label">Email</label>
          <input v-model="form.email" class="input" type="email" placeholder="branch@company.com" />
        </div>
      </form>

      <template #footer>
        <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" class="btn-outline" :disabled="saving" @click="closeModal">Cancel</button>
          <button type="submit" form="branch-form" class="btn-primary" :disabled="saving">
            {{ saving ? 'Saving…' : (editing ? 'Save Changes' : 'Create Branch') }}
          </button>
        </div>
      </template>
    </Modal>

    <ConfirmDialog
      :open="Boolean(deletingItem)"
      title="Delete branch"
      :message="`Are you sure you want to delete &quot;${deletingItem?.name}&quot;? This action cannot be undone.`"
      :loading="deleting"
      @cancel="deletingItem = null"
      @confirm="removeBranch"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { Building2, Plus, Search } from 'lucide-vue-next';
import DataTable from '@/components/common/DataTable.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import Modal from '@/components/common/Modal.vue';
import ConfirmDialog from '@/components/common/ConfirmDialog.vue';
import { useToast } from '@/composables/useToast';
import branchesApi from '@/api/branches';

const toast = useToast();
const branches = ref([]);
const search = ref('');
const form = ref({ name: '', code: '', city: '', country: 'Saudi Arabia', phone: '', email: '' });
const creating = ref(false);
const editing = ref(null);
const loading = ref(false);
const saving = ref(false);
const deletingItem = ref(null);
const deleting = ref(false);

const modalOpen = computed(() => creating.value || Boolean(editing.value));

const branchColumns = [
  { key: 'name', label: 'Name', field: 'name' },
  { key: 'code', label: 'Code', field: 'code' },
  { key: 'city', label: 'City', field: 'city' },
  { key: 'country', label: 'Country', field: 'country' },
  { key: 'phone', label: 'Phone', field: 'phone' },
  { key: 'email', label: 'Email', field: 'email' },
  { key: 'is_active', label: 'Status', field: 'is_active' },
];

const filteredBranches = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return branches.value;
  return branches.value.filter((b) =>
    [b.name, b.code, b.city, b.country, b.email].some((v) => String(v || '').toLowerCase().includes(q))
  );
});

const load = async () => {
  loading.value = true;
  try {
    const { data } = await branchesApi.list();
    branches.value = data.data || data;
  } catch (e) {
    toast.error(e.response?.data?.message || 'Failed to load branches');
  } finally {
    loading.value = false;
  }
};

const openCreateModal = () => {
  creating.value = true;
  editing.value = null;
  form.value = { name: '', code: '', city: '', country: 'Saudi Arabia', phone: '', email: '' };
};

const openEdit = (item) => {
  creating.value = false;
  editing.value = item;
  form.value = { ...item };
};

const closeModal = () => {
  creating.value = false;
  editing.value = null;
};

const saveBranch = async () => {
  saving.value = true;
  try {
    if (editing.value) {
      await branchesApi.update(editing.value.id, form.value);
      toast.success('Branch updated successfully');
    } else {
      await branchesApi.create(form.value);
      toast.success('Branch created successfully');
    }
    closeModal();
    await load();
  } catch (e) {
    toast.error(e.response?.data?.message || 'Failed to save branch');
  } finally {
    saving.value = false;
  }
};

const confirmDelete = (item) => {
  deletingItem.value = item;
};

const removeBranch = async () => {
  if (!deletingItem.value) return;
  deleting.value = true;
  try {
    await branchesApi.remove(deletingItem.value.id);
    toast.success('Branch deleted');
    deletingItem.value = null;
    await load();
  } catch (e) {
    toast.error(e.response?.data?.message || 'Failed to delete branch');
  } finally {
    deleting.value = false;
  }
};

onMounted(load);
</script>
