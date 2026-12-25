import { defineStore } from 'pinia';
import api from '@/api/axios';
import { loginApi, meApi } from '@/api/auth';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('erp_token') || null,
    isInitialized: false,
  }),
  getters: {
    isAuthenticated: (state) => !!state.token && !!state.user,
  },
  actions: {
    setToken(token) {
      this.token = token;
      if (token) localStorage.setItem('erp_token', token);
      else localStorage.removeItem('erp_token');
      api.defaults.headers.common.Authorization = token ? `Bearer ${token}` : undefined;
    },
    async login(credentials) {
      const { data } = await loginApi(credentials);
      this.setToken(data.token);
      this.user = data.user;
      return data;
    },
    async init() {
      if (this.isInitialized) return;
      this.isInitialized = true;
      if (!this.token) return;
      api.defaults.headers.common.Authorization = `Bearer ${this.token}`;
      try {
        const { data } = await meApi();
        this.user = data.user;
      } catch (err) {
        this.setToken(null);
        this.user = null;
      }
    },
    async logout() {
      this.setToken(null);
      this.user = null;
      this.isInitialized = false;
    },
    userHasPermission(permission) {
      if (!this.user || !this.user.role) return false;
      if (this.user.role.name === 'Super Admin') return true;
      const perms = this.user.role.permissions || [];
      return perms.some((p) => p.action === permission || p.name === permission);
    },
  },
});
