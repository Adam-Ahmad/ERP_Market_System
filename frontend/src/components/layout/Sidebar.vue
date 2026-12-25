<template>
  <aside
    class="fixed left-0 top-0 z-40 h-screen w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:relative lg:z-auto"
    :class="{ '-translate-x-full': !sidebarOpen }"
  >
    <div class="flex h-16 items-center justify-between px-6 border-b border-slate-800 shrink-0">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded bg-brand-600 flex items-center justify-center text-white font-bold text-lg">
          E
        </div>
        <span class="font-bold text-xl tracking-tight">ERP<span class="text-brand-500">Market</span></span>
      </div>
      <button
        @click="sidebarOpen = false"
        class="lg:hidden p-1 text-slate-400 hover:text-white"
        aria-label="Close menu"
      >
        <i class="lucide-icon" data-lucide="x"></i>
      </button>
    </div>

    <nav class="mt-6 px-3 space-y-1">
      <a
        v-for="(item, i) in navItems"
        :key="i"
        :href="item.to"
        @click.native="sidebarOpen = false"
        class="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors"
        :class="
          isActive(item.to)
            ? 'bg-brand-600/10 text-brand-400 border-r-3 border-brand-500'
            : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
        "
      >
        <i class="lucide-icon w-5 h-5" :data-lucide="item.icon"></i>
        {{ item.label }}
      </a>
    </nav>

    <div class="absolute bottom-0 left-0 right-0 p-6 border-t border-slate-800">
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 rounded-full bg-slate-800 overflow-hidden flex-shrink-0">
          <img class="w-full h-full object-cover" :src="user.avatar" alt="avatar" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-sm font-semibold text-white truncate">{{ user.name }}</p>
          <p class="text-xs text-slate-500 truncate">{{ user.role }}</p>
        </div>
      </div>
    </div>
  </aside>

  <div
    v-if="sidebarOpen"
    class="fixed inset-0 z-30 bg-black/50 lg:hidden transition-opacity opacity-100"
    @click="sidebarOpen = false"
  />
</template>

<script setup>
import { ref, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRoute } from 'vue-router';

const authStore = useAuthStore();
const route = useRoute();
const sidebarOpen = ref(true);

const user = computed(() => {
  const u = authStore.user || {};
  return {
    name: `${u.first_name || ''} ${u.last_name || ''}`.trim() || 'User',
    role: u.role?.name || 'User',
    avatar: u.avatar || null,
  };
});

const navItems = [
  { label: 'Dashboard', to: '/', icon: 'LayoutDashboard' },
  { label: 'Branches', to: '/branches', icon: 'Building2' },
  { label: 'Users', to: '/users', icon: 'Users' },
  { label: 'Products', to: '/products', icon: 'Package' },
  { label: 'Sales', to: '/sales', icon: 'ShoppingCart' },
  { label: 'Finance', to: '/finance', icon: 'Briefcase' },
  { label: 'Reports', to: '/reports', icon: 'BarChart3' },
  { label: 'Settings', to: '/settings', icon: 'Settings' },
];

const isActive = (to) => route.name === to.slice(1).charAt(0).toUpperCase() + to.slice(2) || route.path === to;
</script>
