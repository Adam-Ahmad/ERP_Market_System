<template>
  <div class="min-h-screen bg-slate-50 relative">
    <Sidebar />
    <Header />

    <main class="lg:pl-64 pt-16 pb-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" class="animate-in" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<script setup>
import Sidebar from '@/components/layout/Sidebar.vue';
import Header from '@/components/layout/Header.vue';
</script>
