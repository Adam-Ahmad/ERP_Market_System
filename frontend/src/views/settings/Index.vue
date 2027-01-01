<template>
  <div class="space-y-6">
    <PageHeader
      title="System Settings"
      subtitle="Configure global and branch-level application preferences"
      :icon="Settings"
    >
      <template #actions>
        <button type="button" class="btn-primary" @click="openCreateModal">
          <Plus :size="16" />
          Add Setting
        </button>
      </template>
    </PageHeader>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-xs">
        <Search :size="16" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          v-model="search"
          type="search"
          placeholder="Search settings by key or value…"
          class="input pl-10"
        />
      </div>
      <p class="text-xs font-medium text-slate-500">
        {{ filtered.length }} {{ filtered.length === 1 ? 'setting' : 'settings' }}
      </p>
    </div>

    <DataTable
      :columns="settingColumns"
      :items="filtered"
      :loading="loading"
      empty-message="No settings match your search."
      :actions="[
        { label: 'Edit', handler: openEdit },
        { label: 'Delete', variant: 'danger', handler: confirmDelete }
      ]"
    >
      <template #cell-key="{ value }">
        <span class="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">{{ value }}</span>
      </template>
      <template #cell-branch="{ item }">
        <span :class="item.branch?.name ? 'badge-info' : 'badge-neutral'">
          {{ item.branch?.name || 'Global' }}
        </span>
      </template>
    </DataTable>

    <Modal
      :open="modalOpen"
      :title="editing ? 'Edit Setting' : 'New Setting'"
      subtitle="Define a configuration key/value pair."
      @close="closeModal"
    >
      <form id="setting-form" class="grid grid-cols-1 gap-4" @submit.prevent="saveSetting">
        <div>
          <label class="label">Key</label>
          <input v-model="form.key" class="input font-mono" placeholder="e.g. company_name" required />
        </div>
        <div>
          <label class="label">Value</label>
          <input v-model="form.value" class="input" required />
        </div>
        <div>
          <label class="label">Branch Scope</label>
          <select v-model="form.branch_id" class="input">
            <option value="">Global (All Branches)</option>
            <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }}</option>
          </select>
        </div>
      </form>

      <template #footer>
        <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" class="btn-outline" :disabled="saving" @click="closeModal">Cancel</button>
          <button type="submit" form="setting-form" class="btn-primary" :disabled="saving">
            {{ saving ? 'Saving…' : (editing ? 'Save Changes' : 'Create Setting') }}
          </button>
        </div>
      </template>
    </Modal>

    <ConfirmDialog
      :open="Boolean(deletingItem)"
      title="Delete setting"
      :message="`Are you sure you want to delete setting &quot;${deletingItem?.key}&quot;?`"
      :loading="deleting"
      @cancel="deletingItem = null"
      @confirm="removeSetting"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { Plus, Search, Settings } from 'lucide-vue-next';
import DataTable from '@/components/common/DataTable.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import Modal from '@/components/common/Modal.vue';
import ConfirmDialog from '@/components/common/ConfirmDialog.vue';
import { useToast } from '@/composables/useToast';
import settingsApi from '@/api/settings';
import branchesApi from '@/api/branches';

const toast = useToast();
const settings = ref([]);
const branches = ref([]);
const search = ref('');
const form = ref({ key: '', value: '', branch_id: '' });
const creating = ref(false);
const editing = ref(null);
const loading = ref(false);
const saving = ref(false);
const deletingItem = ref(null);
const deleting = ref(false);

const modalOpen = computed(() => creating.value || Boolean(editing.value));

const settingColumns = [
  { key: 'key', label: 'Key', field: 'key' },
  { key: 'value', label: 'Value', field: 'value' },
  { key: 'branch', label: 'Scope', field: 'branch' },
];

const filtered = computed(() => {
  const s = search.value.trim().toLowerCase();
  if (!s) return settings.value;
  return settings.value.filter((st) =>
    [st.key, st.value, st.branch?.name].some((v) => String(v || '').toLowerCase().includes(s))
  );
});

const load = async () => {
  loading.value = true;
  try {
    const [s, b] = await Promise.all([settingsApi.list(), branchesApi.list()]);
    settings.value = (s.data || s).data || s;
    branches.value = (b.data || b).data || b;
  } catch (e) {
    toast.error(e.response?.data?.message || 'Failed to load settings');
  } finally {
    loading.value = false;
  }
};

const openCreateModal = () => {
  creating.value = true;
  editing.value = null;
  form.value = { key: '', value: '', branch_id: '' };
};

const openEdit = (item) => {
  creating.value = false;
  editing.value = item;
  form.value = { ...item, branch_id: item.branch_id ?? '' };
};

const closeModal = () => {
  creating.value = false;
  editing.value = null;
};

const saveSetting = async () => {
  saving.value = true;
  try {
    const payload = { ...form.value, branch_id: form.value.branch_id || null };
    if (editing.value) {
      await settingsApi.update(editing.value.id, payload);
      toast.success('Setting updated');
    } else {
      await settingsApi.create(payload);
      toast.success('Setting created');
    }
    closeModal();
    await load();
  } catch (e) {
    toast.error(e.response?.data?.message || 'Failed to save setting');
  } finally {
    saving.value = false;
  }
};

const confirmDelete = (item) => {
  deletingItem.value = item;
};

const removeSetting = async () => {
  if (!deletingItem.value) return;
  deleting.value = true;
  try {
    await settingsApi.remove(deletingItem.value.id);
    toast.success('Setting deleted');
    deletingItem.value = null;
    await load();
  } catch (e) {
    toast.error(e.response?.data?.message || 'Failed to delete setting');
  } finally {
    deleting.value = false;
  }
};

onMounted(load);
</script>
