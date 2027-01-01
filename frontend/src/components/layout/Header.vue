<template>
  <header class="fixed inset-x-0 top-0 z-30 h-[72px] border-b border-slate-200/70 bg-white/95 backdrop-blur-xl lg:left-64">
    <div class="flex h-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
      <div class="flex min-w-0 items-center gap-3">
        <button
          class="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-slate-900 lg:hidden"
          aria-label="Open navigation menu"
          @click="emit('toggle-sidebar')"
        >
          <Menu :size="19" />
        </button>
        <div class="min-w-0">
          <p class="truncate text-sm font-semibold text-slate-900">{{ pageTitle }}</p>
          <p class="hidden truncate text-xs text-slate-500 sm:block">ERP Market workspace</p>
        </div>
      </div>

      <div class="flex items-center gap-2 sm:gap-4">
        <div class="hidden items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1.5 sm:flex">
          <span class="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span class="text-xs font-medium text-emerald-700">System online</span>
        </div>

        <div ref="menuRef" class="relative">
          <button
            class="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-100"
            :aria-expanded="menuOpen"
            aria-label="Open account menu"
            @click="menuOpen = !menuOpen"
          >
            <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-100 text-sm font-semibold text-brand-700">{{ initials }}</span>
            <span class="hidden text-left sm:block">
              <span class="block max-w-36 truncate text-sm font-medium text-slate-800">{{ userName }}</span>
              <span class="block text-xs text-slate-500">{{ userRole }}</span>
            </span>
            <ChevronDown :size="15" class="hidden text-slate-400 transition-transform sm:block" :class="{ 'rotate-180': menuOpen }" />
          </button>

          <div v-if="menuOpen" class="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10">
            <div class="border-b border-slate-100 px-3 py-2 sm:hidden">
              <p class="truncate text-sm font-medium text-slate-800">{{ userName }}</p>
              <p class="text-xs text-slate-500">{{ userRole }}</p>
            </div>
            <button class="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-700" @click="logout">
              <LogOut :size="16" />
              Sign out
            </button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ChevronDown, LogOut, Menu } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/auth';

const emit = defineEmits(['toggle-sidebar']);
const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const menuOpen = ref(false);
const menuRef = ref(null);

const pageTitle = computed(() => route.name || 'Workspace');
const userName = computed(() => {
  const user = authStore.user || {};
  return `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'User';
});
const userRole = computed(() => authStore.user?.role?.name || 'Team member');
const initials = computed(() => userName.value.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase());

watch(() => route.fullPath, () => { menuOpen.value = false; });

const onClickOutside = (e) => {
  if (menuRef.value && !menuRef.value.contains(e.target)) {
    menuOpen.value = false;
  }
};

onMounted(() => document.addEventListener('click', onClickOutside));
onUnmounted(() => document.removeEventListener('click', onClickOutside));

const logout = async () => {
  await authStore.logout();
  await router.push({ name: 'Login' });
};
</script>
