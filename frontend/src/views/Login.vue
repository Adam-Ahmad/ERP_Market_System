<template>
  <main class="min-h-screen bg-slate-950 lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(440px,.95fr)]">
    <section class="relative hidden min-h-screen overflow-hidden px-10 py-9 text-white lg:flex lg:flex-col xl:px-16">
      <div class="pointer-events-none absolute -left-24 top-1/4 h-96 w-96 rounded-full bg-brand-600/25 blur-3xl" />
      <div class="pointer-events-none absolute -bottom-36 right-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
      <div class="relative flex items-center gap-3">
        <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-lg font-bold shadow-lg shadow-brand-900/40">E</span>
        <span class="text-xl font-semibold tracking-tight">ERP<span class="text-brand-400">Market</span></span>
      </div>

      <div class="relative my-auto max-w-xl py-16">
        <div class="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-slate-300">
          <Sparkles :size="14" class="text-brand-300" />
          Your business, in focus
        </div>
        <h1 class="text-balance text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">Run your operations with clarity.</h1>
        <p class="mt-5 max-w-lg text-base leading-7 text-slate-400">Bring sales, inventory, finance, and every branch together in one workspace built for better decisions.</p>

        <div class="mt-10 space-y-4">
          <div class="flex items-center gap-3 text-sm text-slate-300">
            <span class="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-brand-300"><BarChart3 :size="17" /></span>
            Real-time business performance
          </div>
          <div class="flex items-center gap-3 text-sm text-slate-300">
            <span class="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-brand-300"><Boxes :size="17" /></span>
            Connected inventory and sales
          </div>
          <div class="flex items-center gap-3 text-sm text-slate-300">
            <span class="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-brand-300"><ShieldCheck :size="17" /></span>
            Role-based access for your team
          </div>
        </div>
      </div>

      <p class="relative text-xs text-slate-500">ERP Market · Business management, made simple.</p>
    </section>

    <section class="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10 sm:px-8">
      <div class="w-full max-w-md">
        <div class="mb-8 flex items-center gap-3 lg:hidden">
          <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-lg font-bold text-white">E</span>
          <span class="text-lg font-semibold tracking-tight text-slate-900">ERP<span class="text-brand-600">Market</span></span>
        </div>

        <div class="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/[0.06] sm:p-9">
          <div class="mb-8">
            <p class="text-sm font-semibold text-brand-700">Welcome back</p>
            <h2 class="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Sign in to your account</h2>
            <p class="mt-2 text-sm leading-6 text-slate-500">Enter your details to access your workspace.</p>
          </div>

          <form class="space-y-5" @submit.prevent="handleLogin">
            <div>
              <label for="email" class="mb-1.5 block text-sm font-medium text-slate-700">Email address</label>
              <input
                id="email"
                v-model="form.email"
                type="email"
                class="input"
                placeholder="you@company.com"
                autocomplete="username"
                required
              />
            </div>

            <div>
              <div class="mb-1.5 flex items-center justify-between">
                <label for="password" class="block text-sm font-medium text-slate-700">Password</label>
              </div>
              <input
                id="password"
                v-model="form.password"
                type="password"
                class="input"
                placeholder="Enter your password"
                autocomplete="current-password"
                required
              />
            </div>

            <div v-if="error" class="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700" role="alert">
              <AlertCircle :size="17" class="mt-0.5 shrink-0" />
              {{ error }}
            </div>

            <button type="submit" class="btn-primary w-full py-2.5" :disabled="loading">
              {{ loading ? 'Signing in…' : 'Sign in' }}
              <ArrowRight v-if="!loading" :size="16" />
            </button>
          </form>

          <div v-if="isDemoEnvironment" class="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p class="text-xs font-semibold text-slate-700">Local demo accounts</p>
            <p class="mt-1.5 font-mono text-[11px] leading-5 text-slate-500">admin@erp.com / admin123<br />manager@erp.com / manager123<br />clerk@erp.com / clerk123</p>
          </div>
        </div>

        <p class="mt-6 text-center text-xs text-slate-400">Secure access to your business workspace</p>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { AlertCircle, ArrowRight, BarChart3, Boxes, ShieldCheck, Sparkles } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const authStore = useAuthStore();
const form = ref({ email: '', password: '' });
const loading = ref(false);
const error = ref('');
const isDemoEnvironment = import.meta.env.DEV;

const handleLogin = async () => {
  error.value = '';
  loading.value = true;
  try {
    await authStore.login(form.value);
    const redirect = router.currentRoute.value.query.redirect || '/';
    await router.push(redirect);
  } catch (err) {
    error.value = err.response?.data?.message || 'Unable to sign in. Check your credentials and try again.';
  } finally {
    loading.value = false;
  }
};
</script>
