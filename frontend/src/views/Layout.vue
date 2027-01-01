<template>
  <div class="min-h-screen bg-[#f5f7fb] relative">
    <Sidebar :open="sidebarOpen" @close="sidebarOpen = false" />
    <Header @toggle-sidebar="sidebarOpen = !sidebarOpen" />

    <main class="min-h-screen px-4 pb-8 pt-[96px] sm:px-6 lg:ml-64 lg:px-8">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" class="mx-auto w-full max-w-[1440px]" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import Sidebar from '@/components/layout/Sidebar.vue';
import Header from '@/components/layout/Header.vue';

const sidebarOpen = ref(false);
</script>
