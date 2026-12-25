<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-xl font-bold text-slate-900">Finance</h1>
      <p class="text-slate-600 text-sm">Chart of accounts and journal entries</p>
    </div>

    <!-- P&L summary -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
      <kpi-card label="Revenue" value="SAR 0" positive icon="TrendingUp" :data="finance" key="revenue" />
      <kpi-card label="Expenses" value="SAR 0" :negative="true" icon="TrendingDown" :data="finance" key="expense" />
      <kpi-card label="Net Profit" value="SAR 0" positive icon="DollarSign" :data="finance" key="profit" />
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="card p-6">
        <h3 class="text-sm font-semibold text-slate-900 mb-4">Chart of Accounts</h3>
        <DataTable :columns="accountColumns" :items="accounts" />
      </div>

      <div class="card p-6">
        <h3 class="text-sm font-semibold text-slate-900 mb-4">Journal Entries</h3>
        <DataTable :columns="entryColumns" :items="entries" />
      </div>
    </div>

    <div v-if="entryOpen" class="card p-6 mt-4">
      <h3 class="text-sm font-semibold text-slate-900 mb-4">Post Journal Entry</h3>
      <form @submit.prevent="postEntry" class="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label class="label">Entry Number</label>
          <input v-model="entry.entry_number" class="input" required />
        </div>
        <div>
          <label class="label">Date</label>
          <input v-model="entry.entry_date" class="input" type="date" required />
        </div>
        <div class="md:col-span-2">
          <label class="label">Description</label>
          <input v-model="entry.description" class="input" />
        </div>
        <div class="md:col-span-4 border-t pt-4">
          <div class="flex justify-between items-center mb-2">
            <span class="text-sm font-medium text-slate-700">Lines</span>
            <button type="button" @click="addLine" class="btn-secondary text-xs px-2 py-1">+ Line</button>
          </div>
          <div v-for="(line, i) in entry.lines" :key="i" class="grid grid-cols-1 md:grid-cols-4 gap-2 mb-2">
            <div>
              <select v-model="line.account_id" class="input w-full text-sm">
                <option value="">Account</option>
                <option v-for="a in accounts" :key="a.id" :value="a.id">{{ a.code }} - {{ a.name }}</option>
              </select>
            </div>
            <div>
              <input v-model="line.debit" type="number" step="0.01" class="input w-full text-sm" placeholder="0.00" />
            </div>
            <div>
              <input v-model="line.credit" type="number" step="0.01" class="input w-full text-sm" placeholder="0.00" />
            </div>
            <div class="flex items-end">
              <button @click="removeLine(i)" class="btn-danger text-xs px-2 py-1">×</button>
            </div>
          </div>
        </div>
        <div class="md:col-span-4 flex gap-3 pt-2">
          <button type="submit" class="btn-primary px-4">Post Entry</button>
          <button type="button" @click="entryOpen = false" class="btn-outline px-4">Cancel</button>
        </div>
      </form>
    </div>

    <div class="mt-6 flex justify-end">
      <button @click="entryOpen = true" class="btn-primary px-4 py-2">
        <i class="lucide-icon mr-2" data-lucide="plus"></i> New Journal Entry
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import DataTable from '@/components/common/DataTable.vue';
import { reportsApi } from '@/api/reports';
import accountsApi from '@/api/accounts';
import journalApi from '@/api/journal-entries';

const finance = ref({ revenue: 0, expense: 0, profit: 0 });
const accounts = ref([]);
const entries = ref([]);
const entryOpen = ref(false);
const entry = ref({ entry_number: '', entry_date: new Date().toISOString().slice(0, 10), description: '', lines: [{ account_id: '', debit: 0, credit: 0 }] });

const accountColumns = [
  { label: 'Code', field: 'code' },
  { label: 'Name', field: 'name' },
  { label: 'Type', field: 'type' },
];

const entryColumns = [
  { label: 'Entry #', field: 'entry_number' },
  { label: 'Date', field: 'entry_date', format: (d) => new Date(d).toLocaleDateString() },
  { label: 'Status', field: 'status' },
];

const load = async () => {
  const [f, a, e] = await Promise.all([reportsApi.finance(), accountsApi.list(), journalApi.list()]);
  finance.value = f.data || f;
  accounts.value = (a.data || a).data || a;
  entries.value = (e.data || e).data || e;
};

const addLine = () => entry.value.lines.push({ account_id: '', debit: 0, credit: 0 });
const removeLine = (i) => { if (entry.value.lines.length > 1) entry.value.lines.splice(i, 1); };

const postEntry = async () => {
  try {
    await journalApi.create(entry.value);
    entryOpen.value = false;
    await load();
  } catch (err) { alert(err.response?.data?.message || 'Failed to post entry'); }
};

onMounted(load);
</script>
