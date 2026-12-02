import { createRouter, createWebHistory } from 'vue-router';
import ScannerView from '../views/ScannerView.vue';
import HistoryView from '../views/HistoryView.vue';
import ConfigView from '../views/ConfigView.vue';
import AboutView from '../views/AboutView.vue';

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
        {
            path: '/config',
            name: 'config',
            component: ConfigView,
        },
        {
            path: '/about',
            name: 'about',
            component: AboutView,
        },
    ],
});

export default router;
