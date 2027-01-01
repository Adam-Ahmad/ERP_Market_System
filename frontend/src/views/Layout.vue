<template>
  <div class="min-h-screen bg-[#f5f7fb] relative">
    <Sidebar :open="sidebarOpen" @close="sidebarOpen = false" />
    <Header @toggle-sidebar="sidebarOpen = !sidebarOpen" />

    <main class="min-h-screen px-4 pb-24 pt-[96px] sm:px-6 lg:ml-64 lg:px-8 lg:pb-8">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" class="mx-auto w-full max-w-[1440px]" />
        </transition>
      </router-view>
    </main>

    <nav
      v-if="isMobile"
      class="fixed inset-x-3 bottom-3 z-40 grid h-[68px] grid-cols-5 items-center rounded-2xl border border-slate-200/80 bg-white/95 px-1 shadow-[0_12px_40px_rgba(15,23,42,.18)] backdrop-blur-xl lg:hidden"
      aria-label="Mobile navigation"
    >
      <RouterLink v-for="item in mobileNav" :key="item.to" :to="item.to" class="flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold transition" :class="route.path === item.to ? 'bg-brand-50 text-brand-700' : 'text-slate-500'">
        <component :is="item.icon" :size="19" :stroke-width="1.9" />
        <span>{{ item.label }}</span>
      </RouterLink>
    </nav>

    <button
      v-if="installPrompt"
      type="button"
      class="fixed bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-brand-200 bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xl shadow-brand-900/20 lg:bottom-6 lg:left-auto lg:right-6 lg:translate-x-0"
      @click="installApp"
    >
      <Download :size="16" />
      Install ERP Market
    </button>

    <div v-if="!isOnline" class="fixed left-1/2 top-20 z-[60] -translate-x-1/2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 shadow-lg lg:top-24">
      Offline mode
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { BarChart3, Download, LayoutDashboard, Package, Settings, ShoppingCart } from 'lucide-vue-next';
import Sidebar from '@/components/layout/Sidebar.vue';
import Header from '@/components/layout/Header.vue';

const sidebarOpen = ref(false);
const route = useRoute();
const isOnline = ref(navigator.onLine);
const isMobile = ref(window.matchMedia('(max-width: 1023px)').matches);
const installPrompt = ref(null);

const mobileNav = [
  { label: 'Home', to: '/', icon: LayoutDashboard },
  { label: 'Products', to: '/products', icon: Package },
  { label: 'Sales', to: '/sales', icon: ShoppingCart },
  { label: 'Reports', to: '/reports', icon: BarChart3 },
  { label: 'Settings', to: '/settings', icon: Settings },
];

const onBeforeInstallPrompt = (event) => {
  event.preventDefault();
  installPrompt.value = event;
};
const onAppInstalled = () => { installPrompt.value = null; };
const onOnline = () => { isOnline.value = true; };
const onOffline = () => { isOnline.value = false; };
const onViewportChange = (event) => { isMobile.value = event.matches; };

const installApp = async () => {
  if (!installPrompt.value) return;
  await installPrompt.value.prompt();
  await installPrompt.value.userChoice;
  installPrompt.value = null;
};

onMounted(() => {
  window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
  window.addEventListener('appinstalled', onAppInstalled);
  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);
  window.matchMedia('(max-width: 1023px)').addEventListener('change', onViewportChange);
});

onUnmounted(() => {
  window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
  window.removeEventListener('appinstalled', onAppInstalled);
  window.removeEventListener('online', onOnline);
  window.removeEventListener('offline', onOffline);
  window.matchMedia('(max-width: 1023px)').removeEventListener('change', onViewportChange);
});
</script>
