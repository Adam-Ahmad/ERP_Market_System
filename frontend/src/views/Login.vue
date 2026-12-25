<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-100 px-4">
    <div class="w-full max-w-md">
      <div class="card p-8 mx-auto">
        <div class="text-center mb-8">
          <div class="w-12 h-12 rounded bg-brand-600 flex items-center justify-center text-white font-bold text-xl mx-auto mb-4">
            E
          </div>
          <h2 class="text-2xl font-bold text-slate-900">ERP Market</h2>
          <p class="text-slate-600 text-sm mt-2">Sign in to your account</p>
        </div>

        <form @submit.prevent="handleLogin" class="space-y-4">
          <div>
            <label class="label">Email address</label>
            <input
              v-model="form.email"
              type="email"
              class="input"
              placeholder="admin@erp.com"
              required
            />
          </div>

          <div>
            <label class="label">Password</label>
            <input
              v-model="form.password"
              type="password"
              class="input"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            class="btn-primary w-full py-2"
            :disabled="loading"
          >
            {{ loading ? 'Signing in…' : 'Sign in' }}
          </button>
        </form>

        <p class="mt-6 text-center text-xs text-slate-500">
          Demo credentials:<br />
          <span class="font-mono text-slate-400">admin@erp.com / admin123</span><br />
          <span class="font-mono text-slate-400">manager@erp.com / manager123</span><br />
          <span class="font-mono text-slate-400">clerk@erp.com / clerk123</span>
        </p>

        <div v-if="error" class="mt-4 p-3 rounded bg-red-50 border border-red-200 text-red-700 text-sm">
          {{ error }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { loginApi } from '@/api/auth';

const router = useRouter();
const authStore = useAuthStore();
const form = ref({ email: '', password: '' });
const loading = ref(false);
const error = ref('');

const handleLogin = async () => {
  error.value = '';
  loading.value = true;
  try {
    await authStore.login(form.value);
    const redirect = router.currentRoute.value.query.redirect || '/';
    await router.push(redirect);
  } catch (err) {
    error.value = err.response?.data?.message || 'Invalid email or password';
  } finally {
    loading.value = false;
  }
};
</script>
