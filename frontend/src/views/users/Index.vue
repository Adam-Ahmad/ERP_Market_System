<template>
  <div class="space-y-6">
    <PageHeader
      title="Users & Access"
      subtitle="Manage team members, roles, and branch assignments"
      :icon="Users"
    >
      <template #actions>
        <button type="button" class="btn-primary" @click="openCreateModal">
          <UserPlus :size="16" />
          Add User
        </button>
      </template>
    </PageHeader>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-xs">
        <Search :size="16" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          v-model="search"
          type="search"
          placeholder="Search users by name, email, role…"
          class="input pl-10"
        />
      </div>
      <p class="text-xs font-medium text-slate-500">
        {{ filteredUsers.length }} {{ filteredUsers.length === 1 ? 'user' : 'users' }}
      </p>
    </div>

    <DataTable
      :columns="userColumns"
      :items="filteredUsers"
      :loading="loading"
      empty-message="No users match your search."
      :actions="[
        { label: 'Edit', handler: openEdit },
        { label: 'Delete', variant: 'danger', handler: confirmDelete }
      ]"
    >
      <template #cell-name="{ item }">
        <div class="flex items-center gap-3">
          <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-xs font-semibold text-brand-700">
            {{ `${item.first_name?.[0] || ''}${item.last_name?.[0] || ''}`.toUpperCase() || 'U' }}
          </span>
          <span class="font-medium text-slate-900">{{ item.first_name }} {{ item.last_name }}</span>
        </div>
      </template>
      <template #cell-role="{ item }">
        <span class="badge-info">{{ item.role?.name || '—' }}</span>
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
      :title="editing ? 'Edit User' : 'New User'"
      subtitle="Configure profile details, role permissions, and branch scope."
      @close="closeModal"
    >
      <form id="user-form" class="grid grid-cols-1 gap-4 sm:grid-cols-2" @submit.prevent="saveUser">
        <div>
          <label class="label">First Name</label>
          <input v-model="form.first_name" class="input" required />
        </div>
        <div>
          <label class="label">Last Name</label>
          <input v-model="form.last_name" class="input" required />
        </div>
        <div class="sm:col-span-2">
          <label class="label">Email</label>
          <input v-model="form.email" class="input" type="email" required />
        </div>
        <div>
          <label class="label">Phone</label>
          <input v-model="form.phone" class="input" />
        </div>
        <div>
          <label class="label">Password</label>
          <input
            v-model="form.password"
            type="password"
            class="input"
            :placeholder="editing ? 'Leave blank to keep current' : 'Minimum 6 characters'"
            :required="!editing"
          />
        </div>
        <div>
          <label class="label">Role</label>
          <select v-model="form.role_id" class="input" required>
            <option value="" disabled>Select role</option>
            <option v-for="r in roles" :key="r.id" :value="r.id">{{ r.name }}</option>
          </select>
        </div>
        <div>
          <label class="label">Branch</label>
          <select v-model="form.branch_id" class="input">
            <option value="">None (Global)</option>
            <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }}</option>
          </select>
        </div>
        <div class="sm:col-span-2">
          <label class="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
            <input v-model="form.is_active" type="checkbox" class="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500" />
            <span class="text-sm font-medium text-slate-700">Account is active</span>
          </label>
        </div>
      </form>

      <template #footer>
        <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" class="btn-outline" :disabled="saving" @click="closeModal">Cancel</button>
          <button type="submit" form="user-form" class="btn-primary" :disabled="saving">
            {{ saving ? 'Saving…' : (editing ? 'Save Changes' : 'Create User') }}
          </button>
        </div>
      </template>
    </Modal>

    <ConfirmDialog
      :open="Boolean(deletingItem)"
      title="Delete user"
      :message="`Are you sure you want to remove ${deletingItem?.email}? This action cannot be undone.`"
      :loading="deleting"
      @cancel="deletingItem = null"
      @confirm="removeUser"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { Search, UserPlus, Users } from 'lucide-vue-next';
import DataTable from '@/components/common/DataTable.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import Modal from '@/components/common/Modal.vue';
import ConfirmDialog from '@/components/common/ConfirmDialog.vue';
import { useToast } from '@/composables/useToast';
import usersApi from '@/api/users';
import rolesApi from '@/api/roles';
import branchesApi from '@/api/branches';

const toast = useToast();
const users = ref([]);
const roles = ref([]);
const branches = ref([]);
const search = ref('');
const form = ref({ first_name: '', last_name: '', email: '', phone: '', password: '', role_id: '', branch_id: '', is_active: true });
const creating = ref(false);
const editing = ref(null);
const loading = ref(false);
const saving = ref(false);
const deletingItem = ref(null);
const deleting = ref(false);

const modalOpen = computed(() => creating.value || Boolean(editing.value));

const userColumns = [
  { key: 'name', label: 'User', field: 'first_name' },
  { key: 'email', label: 'Email', field: 'email' },
  { key: 'role', label: 'Role', field: 'role' },
  { key: 'branch', label: 'Branch', field: 'branch', format: (u) => u.branch?.name || 'Global' },
  { key: 'is_active', label: 'Status', field: 'is_active' },
];

const filteredUsers = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return users.value;
  return users.value.filter((u) =>
    [`${u.first_name} ${u.last_name}`, u.email, u.role?.name, u.branch?.name]
      .some((v) => String(v || '').toLowerCase().includes(q))
  );
});

const load = async () => {
  loading.value = true;
  try {
    const [u, r, b] = await Promise.all([usersApi.list(), rolesApi.list(), branchesApi.list()]);
    users.value = (u.data || u).data || u;
    roles.value = (r.data || r).data || r;
    branches.value = (b.data || b).data || b;
  } catch (e) {
    toast.error(e.response?.data?.message || 'Failed to load users');
  } finally {
    loading.value = false;
  }
};

const openCreateModal = () => {
  creating.value = true;
  editing.value = null;
  form.value = { first_name: '', last_name: '', email: '', phone: '', password: '', role_id: '', branch_id: '', is_active: true };
};

const openEdit = (item) => {
  creating.value = false;
  editing.value = item;
  form.value = { ...item, branch_id: item.branch_id ?? '', password: '' };
};

const closeModal = () => {
  creating.value = false;
  editing.value = null;
};

const saveUser = async () => {
  saving.value = true;
  try {
    const payload = { ...form.value, branch_id: form.value.branch_id || null };
    if (editing.value && !payload.password) delete payload.password;
    if (editing.value) {
      await usersApi.update(editing.value.id, payload);
      toast.success('User updated successfully');
    } else {
      await usersApi.create(payload);
      toast.success('User created successfully');
    }
    closeModal();
    await load();
  } catch (e) {
    toast.error(e.response?.data?.message || 'Failed to save user');
  } finally {
    saving.value = false;
  }
};

const confirmDelete = (item) => {
  deletingItem.value = item;
};

const removeUser = async () => {
  if (!deletingItem.value) return;
  deleting.value = true;
  try {
    await usersApi.remove(deletingItem.value.id);
    toast.success('User deleted');
    deletingItem.value = null;
    await load();
  } catch (e) {
    toast.error(e.response?.data?.message || 'Failed to delete user');
  } finally {
    deleting.value = false;
  }
};

onMounted(load);
</script>
