<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold text-slate-900">System Settings</h1>
        <p class="text-slate-600 text-sm">Configure application preferences</p>
      </div>
      <button @click="openCreateModal" class="btn-primary px-4 py-2">
        <i class="lucide-icon mr-2" data-lucide="plus"></i> Add Setting
      </button>
    </div>

    <div class="flex gap-2 mb-2">
      <input v-model="search" type="search" placeholder="Search settings…" class="input w-80" />
    </div>

    <DataTable
      :columns="settingColumns"
      :items="filtered"
      :actions="[{ label: 'Edit', handler: openEdit }, { label: 'Delete', handler: removeSetting }]"
    />

    <div v-if="creating || editing" class="card p-6 mt-4">
      <h3 class="text-sm font-semibold text-slate-900 mb-4">{{ creating ? 'New Setting' : 'Edit Setting' }}</h3>
      <form @submit.prevent="saveSetting" class="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label class="label">Key</label>
          <input v-model="form.key" class="input" placeholder="e.g. company_name" required />
        </div>
        <div class="md:col-span-2">
          <label class="label">Value</label>
          <input v-model="form.value" class="input" required />
        </div>
        <div>
          <label class="label">Branch</label>
          <select v-model="form.branch_id" class="input">
            <option value="">Global</option>
            <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }}</option>
          </select>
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
import settingsApi from '@/api/settings';
import branchesApi from '@/api/branches';

const settings = ref([]);
const branches = ref([]);
const search = ref('');
const form = ref({ key: '', value: '', branch_id: '' });
const creating = ref(false);
const editing = ref(null);

const settingColumns = [
  { label: 'Key', field: 'key' },
  { label: 'Value', field: 'value' },
  { label: 'Branch', field: 'branch', format: (s) => s.branch?.name || 'Global' },
];

const filtered = computed(() => {
  const s = search.value.toLowerCase();
  return settings.value.filter((st) => st.key.toLowerCase().includes(s));
});

const load = async () => {
  const [s, b] = await Promise.all([settingsApi.list(), branchesApi.list()]);
  settings.value = (s.data || s).data || s;
  branches.value = (b.data || b).data || b;
};

const openCreateModal = () => { creating.value = true; editing.value = null; form.value = { key: '', value: '', branch_id: '' }; };
const openEdit = (item) => { creating.value = false; editing.value = item; form.value = { ...item }; };
const closeModal = () => { creating.value = false; editing.value = null; };

const saveSetting = async () => {
  try {
    if (editing.value) await settingsApi.update(editing.value.id, form.value);
    else await settingsApi.create(form.value);
    closeModal();
    await load();
  } catch (e) { alert(e.response?.data?.message || 'Failed to save setting'); }
};

const removeSetting = async (item) => {
  if (!confirm(`Delete setting "${item.key}"?`)) return;
  try {
    await settingsApi.remove(item.id);
    await load();
  } catch (e) { alert(e.response?.data?.message || 'Failed to delete'); }
};

onMounted(load);
</script>
