<template>
  <div class="space-y-6">
    <PageHeader
      title="Finance & Accounting"
      subtitle="Profit & loss overview, chart of accounts, and journal entries"
      :icon="Briefcase"
    >
      <template #actions>
        <button type="button" class="btn-primary" @click="openEntryModal">
          <Plus :size="16" />
          New Journal Entry
        </button>
      </template>
    </PageHeader>

    <!-- P&L summary -->
    <section class="grid grid-cols-1 gap-4 sm:grid-cols-3" aria-label="Profit and loss summary">
      <KpiCard
        label="Revenue"
        :value="formatMoney(finance.revenue)"
        trend="Total credited income"
        :positive="true"
        :icon="TrendingUp"
      />
      <KpiCard
        label="Expenses"
        :value="formatMoney(finance.expense)"
        trend="Total operating costs"
        :positive="false"
        :icon="TrendingDown"
      />
      <KpiCard
        label="Net Profit"
        :value="formatMoney(finance.profit)"
        trend="Revenue minus expenses"
        :positive="Number(finance.profit || 0) >= 0"
        :icon="CircleDollarSign"
      />
    </section>

    <div class="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-semibold text-slate-900">Chart of Accounts</h2>
          <span class="text-xs font-medium text-slate-500">{{ accounts.length }} accounts</span>
        </div>
        <DataTable :columns="accountColumns" :items="accounts" :loading="loading" empty-message="No accounts configured.">
          <template #cell-code="{ value }">
            <span class="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">{{ value }}</span>
          </template>
          <template #cell-type="{ value }">
            <span class="badge-info capitalize">{{ value }}</span>
          </template>
        </DataTable>
      </div>

      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-semibold text-slate-900">Journal Entries</h2>
          <span class="text-xs font-medium text-slate-500">{{ entries.length }} entries</span>
        </div>
        <DataTable :columns="entryColumns" :items="entries" :loading="loading" empty-message="No journal entries posted yet.">
          <template #cell-entry_number="{ value }">
            <span class="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">{{ value }}</span>
          </template>
          <template #cell-status="{ value }">
            <span :class="value === 'posted' ? 'badge-success' : 'badge-neutral'" class="capitalize">{{ value || 'posted' }}</span>
          </template>
        </DataTable>
      </div>
    </div>

    <Modal
      :open="entryOpen"
      title="Post Journal Entry"
      subtitle="Ensure total debits equal total credits before posting."
      size="lg"
      @close="entryOpen = false"
    >
      <form id="journal-form" class="space-y-5" @submit.prevent="postEntry">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label class="label">Entry Number</label>
            <input v-model="entry.entry_number" class="input font-mono" placeholder="e.g. JE-1001" required />
          </div>
          <div>
            <label class="label">Date</label>
            <input v-model="entry.entry_date" class="input" type="date" required />
          </div>
          <div class="sm:col-span-2">
            <label class="label">Description</label>
            <input v-model="entry.description" class="input" placeholder="e.g. Monthly office rent" />
          </div>
        </div>

        <div class="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div class="mb-3 flex items-center justify-between">
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-600">Entry Lines</span>
            <button type="button" class="btn-outline px-3 py-1.5 text-xs" @click="addLine">
              <Plus :size="14" />
              Add Line
            </button>
          </div>

          <div class="space-y-2.5">
            <div
              v-for="(line, i) in entry.lines"
              :key="i"
              class="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200/80 bg-white p-3 sm:grid-cols-12 sm:items-end"
            >
              <div class="sm:col-span-6">
                <label class="label sm:text-[11px]">Account</label>
                <select v-model="line.account_id" class="input text-sm" required>
                  <option value="" disabled>Select account</option>
                  <option v-for="a in accounts" :key="a.id" :value="a.id">{{ a.code }} - {{ a.name }}</option>
                </select>
              </div>
              <div class="grid grid-cols-2 gap-2 sm:col-span-5">
                <div>
                  <label class="label sm:text-[11px]">Debit</label>
                  <input v-model.number="line.debit" type="number" step="0.01" min="0" class="input text-sm" placeholder="0.00" />
                </div>
                <div>
                  <label class="label sm:text-[11px]">Credit</label>
                  <input v-model.number="line.credit" type="number" step="0.01" min="0" class="input text-sm" placeholder="0.00" />
                </div>
              </div>
              <div class="flex justify-end sm:col-span-1">
                <button
                  type="button"
                  class="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                  :disabled="entry.lines.length === 1"
                  aria-label="Remove line"
                  @click="removeLine(i)"
                >
                  <Trash2 :size="16" />
                </button>
              </div>
            </div>
          </div>

          <div class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-sm">
            <div class="flex gap-4">
              <span class="text-slate-600">Debit: <strong class="text-slate-900">{{ totalDebit.toFixed(2) }}</strong></span>
              <span class="text-slate-600">Credit: <strong class="text-slate-900">{{ totalCredit.toFixed(2) }}</strong></span>
            </div>
            <span :class="isBalanced ? 'badge-success' : 'badge-warning'">
              {{ isBalanced ? 'Balanced' : 'Unbalanced' }}
            </span>
          </div>
        </div>
      </form>

      <template #footer>
        <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" class="btn-outline" :disabled="saving" @click="entryOpen = false">Cancel</button>
          <button type="submit" form="journal-form" class="btn-primary" :disabled="saving">
            {{ saving ? 'Posting…' : 'Post Entry' }}
          </button>
        </div>
      </template>
    </Modal>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { Briefcase, CircleDollarSign, Plus, Trash2, TrendingDown, TrendingUp } from 'lucide-vue-next';
import DataTable from '@/components/common/DataTable.vue';
import KpiCard from '@/components/common/KpiCard.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import Modal from '@/components/common/Modal.vue';
import { useToast } from '@/composables/useToast';
import { reportsApi } from '@/api/reports';
import accountsApi from '@/api/accounts';
import journalApi from '@/api/journal-entries';

const toast = useToast();
const finance = ref({ revenue: 0, expense: 0, profit: 0 });
const accounts = ref([]);
const entries = ref([]);
const loading = ref(false);
const saving = ref(false);
const entryOpen = ref(false);
const entry = ref({
  entry_number: '',
  entry_date: new Date().toISOString().slice(0, 10),
  description: '',
  lines: [{ account_id: '', debit: 0, credit: 0 }],
});

const formatMoney = (value) => new Intl.NumberFormat('en-SA', {
  style: 'currency',
  currency: 'SAR',
  maximumFractionDigits: 2,
}).format(Number(value) || 0);

const formatDate = (d) => {
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};

const accountColumns = [
  { key: 'code', label: 'Code', field: 'code' },
  { key: 'name', label: 'Name', field: 'name' },
  { key: 'type', label: 'Type', field: 'type' },
];

const entryColumns = [
  { key: 'entry_number', label: 'Entry #', field: 'entry_number' },
  { key: 'entry_date', label: 'Date', field: 'entry_date', format: (e) => formatDate(e.entry_date) },
  { key: 'status', label: 'Status', field: 'status' },
];

const totalDebit = computed(() => entry.value.lines.reduce((s, l) => s + Number(l.debit || 0), 0));
const totalCredit = computed(() => entry.value.lines.reduce((s, l) => s + Number(l.credit || 0), 0));
const isBalanced = computed(() => totalDebit.value > 0 && Math.abs(totalDebit.value - totalCredit.value) < 0.01);

const load = async () => {
  loading.value = true;
  try {
    const [f, a, e] = await Promise.all([reportsApi.finance(), accountsApi.list(), journalApi.list()]);
    const finData = f.data?.data || f.data || f;
    finance.value = {
      revenue: Number(finData.revenue ?? finData.total_revenue ?? 0),
      expense: Number(finData.expense ?? finData.total_expense ?? finData.expenses ?? 0),
      profit: Number(finData.profit ?? finData.net_profit ?? 0),
    };
    accounts.value = (a.data || a).data || a;
    entries.value = (e.data || e).data || e;
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to load finance data');
  } finally {
    loading.value = false;
  }
};

const openEntryModal = () => {
  entry.value = {
    entry_number: `JE-${Date.now().toString().slice(-6)}`,
    entry_date: new Date().toISOString().slice(0, 10),
    description: '',
    lines: [
      { account_id: '', debit: 0, credit: 0 },
      { account_id: '', debit: 0, credit: 0 },
    ],
  };
  entryOpen.value = true;
};

const addLine = () => entry.value.lines.push({ account_id: '', debit: 0, credit: 0 });
const removeLine = (i) => { if (entry.value.lines.length > 1) entry.value.lines.splice(i, 1); };

const postEntry = async () => {
  saving.value = true;
  try {
    await journalApi.create(entry.value);
    toast.success('Journal entry posted');
    entryOpen.value = false;
    await load();
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to post entry');
  } finally {
    saving.value = false;
  }
};

onMounted(load);
</script>
