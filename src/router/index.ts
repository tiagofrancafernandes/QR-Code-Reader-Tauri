import { createRouter, createWebHistory } from 'vue-router';
import ScannerView from '../views/ScannerView.vue';
import HistoryView from '../views/HistoryView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'scanner',
      component: ScannerView,
    },
    {
      path: '/history',
      name: 'history',
      component: HistoryView,
    },
  ],
});

export default router;
