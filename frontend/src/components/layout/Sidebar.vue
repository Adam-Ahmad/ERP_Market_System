<template>
  <div
    v-if="open"
    class="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
    aria-hidden="true"
    @click="close"
  />

  <aside
    class="fixed inset-y-0 left-0 z-50 flex w-64 -translate-x-full flex-col border-r border-white/10 bg-[linear-gradient(180deg,#0b1f3a_0%,#071426_100%)] text-white transition-transform duration-300 lg:translate-x-0"
    :class="{ '!translate-x-0': open }"
    aria-label="Main navigation"
  >
    <div class="flex h-[72px] shrink-0 items-center justify-between border-b border-white/[0.08] px-5">
      <RouterLink to="/" class="flex items-center gap-3" @click="close">
        <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 text-lg font-bold shadow-lg shadow-brand-950/40">
          <Layers3 :size="20" />
        </span>
        <span class="text-lg font-semibold tracking-tight">ERP<span class="text-brand-300">Market</span></span>
      </RouterLink>
      <button class="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden" aria-label="Close menu" @click="close">
        <X :size="18" />
      </button>
    </div>

    <div class="px-5 pb-2 pt-7 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Workspace</div>
    <nav class="flex-1 space-y-1 overflow-y-auto px-3" aria-label="Workspace">
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors"
        :class="route.path === item.to
          ? 'bg-brand-500/20 text-white shadow-sm ring-1 ring-inset ring-brand-300/20'
          : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'"
        @click="close"
      >
        <component :is="item.icon" :size="18" :stroke-width="1.8" />
        <span>{{ item.label }}</span>
        <span v-if="route.path === item.to" class="ml-auto h-1.5 w-1.5 rounded-full bg-brand-300 shadow-[0_0_10px_rgba(147,197,253,.8)]" />
      </RouterLink>
    </nav>

    <div class="m-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
      <div class="flex items-center gap-3">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-sm font-semibold text-slate-200">
          {{ initials }}
        </div>
        <div class="min-w-0">
          <p class="truncate text-sm font-medium text-white">{{ userName }}</p>
          <p class="truncate text-xs text-slate-500">{{ userRole }}</p>
        </div>
        <span class="ml-auto h-2 w-2 rounded-full bg-emerald-400" title="Signed in" />
      </div>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { BarChart3, Briefcase, Building2, Layers3, LayoutDashboard, Package, Settings, ShoppingCart, Users, X } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/auth';

defineProps({ open: { type: Boolean, default: false } });
const emit = defineEmits(['close']);
const authStore = useAuthStore();
const route = useRoute();

const userName = computed(() => {
  const user = authStore.user || {};
  return `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'User';
});
const userRole = computed(() => authStore.user?.role?.name || 'Team member');
const initials = computed(() => userName.value.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase());
const close = () => emit('close');

const navItems = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Branches', to: '/branches', icon: Building2 },
  { label: 'Users', to: '/users', icon: Users },
  { label: 'Products', to: '/products', icon: Package },
  { label: 'Sales', to: '/sales', icon: ShoppingCart },
  { label: 'Finance', to: '/finance', icon: Briefcase },
  { label: 'Reports', to: '/reports', icon: BarChart3 },
  { label: 'Settings', to: '/settings', icon: Settings },
];
</script>
