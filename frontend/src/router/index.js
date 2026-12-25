import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const routes = [
  { path: '/login', name: 'Login', component: () => import('@/views/Login.vue'), meta: { guest: true } },
  { path: '/', name: 'Dashboard', component: () => import('@/views/Dashboard.vue'), meta: { requiresAuth: true, permission: 'view_reports' } },

  { path: '/branches', name: 'Branches', component: () => import('@/views/branches/Index.vue'), meta: { requiresAuth: true, permission: 'view_branches' } },
  { path: '/users', name: 'Users', component: () => import('@/views/users/Index.vue'), meta: { requiresAuth: true, permission: 'view_users' } },
  { path: '/products', name: 'Products', component: () => import('@/views/products/Index.vue'), meta: { requiresAuth: true, permission: 'view_products' } },
  { path: '/sales', name: 'Sales', component: () => import('@/views/sales/Index.vue'), meta: { requiresAuth: true, permission: 'view_sales' } },
  { path: '/finance', name: 'Finance', component: () => import('@/views/finance/Index.vue'), meta: { requiresAuth: true, permission: 'view_finance' } },
  { path: '/reports', name: 'Reports', component: () => import('@/views/reports/Index.vue'), meta: { requiresAuth: true, permission: 'view_reports' } },
  { path: '/settings', name: 'Settings', component: () => import('@/views/settings/Index.vue'), meta: { requiresAuth: true, permission: 'view_settings' } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();
  const isAuthenticated = authStore.isAuthenticated;

  if (to.meta.requiresAuth && !isAuthenticated) {
    await authStore.init();
    if (!authStore.isAuthenticated) return next({ name: 'Login', query: { redirect: to.fullPath } });
  }
  if (to.meta.guest && isAuthenticated) return next({ name: 'Dashboard' });

  if (to.meta.permission && authStore.user && !authStore.userHasPermission(to.meta.permission)) {
    return next({ name: 'Dashboard', query: { denied: '1' } });
  }

  next();
});

export default router;
