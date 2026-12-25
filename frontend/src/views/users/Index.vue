<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold text-slate-900">Users</h1>
        <p class="text-slate-600 text-sm">Team members and permissions</p>
      </div>
      <button @click="openCreateModal" class="btn-primary px-4 py-2">
        <i class="lucide-icon mr-2" data-lucide="user-plus"></i> Add User
      </button>
    </div>

    <DataTable
      :columns="userColumns"
      :items="users"
      :actions="[
        { label: 'Edit', handler: openEdit },
        { label: 'Delete', handler: removeUser }
      ]"
    />

    <div v-if="creating || editing" class="card p-6 mt-4">
      <h3 class="text-sm font-semibold text-slate-900 mb-4">{{ creating ? 'New User' : 'Edit User' }}</h3>
      <form @submit.prevent="saveUser" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="label">First Name</label>
          <input v-model="form.first_name" class="input" required />
        </div>
        <div>
          <label class="label">Last Name</label>
          <input v-model="form.last_name" class="input" required />
        </div>
        <div class="md:col-span-2">
          <label class="label">Email</label>
          <input v-model="form.email" class="input" type="email" required />
        </div>
        <div>
          <label class="label">Phone</label>
          <input v-model="form.phone" class="input" />
        </div>
        <div>
          <label class="label">Password</label>
          <input v-model="form.password" class="input" :placeholder="editing ? 'leave blank to keep' : ''" />
        </div>
        <div>
          <label class="label">Role</label>
          <select v-model="form.role_id" class="input">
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
        <div class="md:col-span-2 flex items-center gap-2">
          <input type="checkbox" v-model="form.is_active" class="rounded" />
          <label class="text-sm text-slate-700">Active</label>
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
import usersApi from '@/api/users';
import rolesApi from '@/api/roles';
import branchesApi from '@/api/branches';

const users = ref([]);
const roles = ref([]);
const branches = ref([]);
const form = ref({ first_name: '', last_name: '', email: '', phone: '', password: '', role_id: '', branch_id: '', is_active: true });
const creating = ref(false);
const editing = ref(null);

const userColumns = [
  { label: 'Name', field: 'first_name', format: (u) => `${u.first_name} ${u.last_name}` },
  { label: 'Email', field: 'email' },
  { label: 'Role', field: 'role', format: (u) => u.role?.name },
  { label: 'Branch', field: 'branch', format: (u) => u.branch?.name || 'Global' },
  { label: 'Status', field: 'is_active', format: (v) => (v ? 'Active' : 'Inactive') },
];

const load = async () => {
  const [u, r, b] = await Promise.all([usersApi.list(), rolesApi.list(), branchesApi.list()]);
  users.value = (u.data || u).data || u;
  roles.value = (r.data || r).data || r;
  branches.value = (b.data || b).data || b;
};

const openCreateModal = () => { creating.value = true; editing.value = null; form.value = { first_name: '', last_name: '', email: '', phone: '', password: '', role_id: '', branch_id: '', is_active: true }; };
const openEdit = (item) => { creating.value = false; editing.value = item; form.value = { ...item, password: '' }; };
const closeModal = () => { creating.value = false; editing.value = null; };

const saveUser = async () => {
  try {
    if (editing.value) await usersApi.update(editing.value.id, form.value);
    else await usersApi.create(form.value);
    closeModal();
    await load();
  } catch (e) { alert(e.response?.data?.message || 'Failed to save user'); }
};

const removeUser = async (item) => {
  if (!confirm(`Delete user "${item.email}"?`)) return;
  try {
    await usersApi.remove(item.id);
    await load();
  } catch (e) { alert(e.response?.data?.message || 'Failed to delete'); }
};

onMounted(load);
</script>
