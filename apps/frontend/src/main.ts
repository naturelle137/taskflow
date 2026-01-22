import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import { router } from './router';
import './index.css';

const app = createApp(App);

// State management
app.use(createPinia());

// Routing
app.use(router);

// Mount the app
app.mount('#app');
