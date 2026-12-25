<template>
  <header class="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 z-30">
    <div class="flex items-center justify-between px-6 h-full">
      <div class="flex items-center gap-4">
        <button
          @click="sidebarOpen = true"
          class="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100"
          aria-label="Open menu"
        >
          <i class="lucide-icon" data-lucide="menu"></i>
        </button>
        <div class="hidden lg:flex items-center gap-1">
          <div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span class="text-sm font-medium text-slate-700">System Online</span>
        </div>
      </div>

      <div class="hidden lg:flex items-center flex-1 max-w-md">
        <div class="relative w-full">
          <i class="lucide-icon absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" data-lucide="search" />
          <input
            type="search"
            placeholder="Search products, customers, sales…"
            class="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      <div class="flex items-center gap-3">
        <button class="hidden sm:flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-700 hover:text-brand-600 transition-colors">
          <span class="w-6 h-6 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-bold">
            <i class="lucide-icon" data-lucide="device-mobile"></i>
          </span>
          PWA Ready
        </button>
        <button
          @click="openUserMenu"
          class="flex items-center gap-2 p-1 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
          aria-label="User menu"
        >
          <span class="hidden sm:block text-sm font-medium text-slate-700">{{ userName }}</span>
          <img
            class="w-8 h-8 rounded-full border border-slate-200"
            :src="userAvatar"
            alt="avatar"
          />
        </button>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const sidebarOpen = ref(false);

const userName = computedName(authStore.user);
const userAvatar = authStore.user?.avatar || null;

const openUserMenu = () => {
  // Placeholder for a dropdown; keeps UI complete without extra deps
  console.log('User menu clicked');
};

function computedName(user) {
  if (!user) return 'User';
  return `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'User';
}
</script>
