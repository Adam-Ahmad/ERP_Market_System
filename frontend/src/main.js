import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

registerSW({
  immediate: true,
  onRegisteredSW(swUrl, registration) {
    if (import.meta.env.DEV) console.info('PWA service worker:', swUrl, registration);
  },
});

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.mount('#app');
