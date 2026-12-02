<script setup lang="ts">
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { QrCode, History, Settings, Info } from 'lucide-vue-next';
import { useQrStorage } from './composables/useQrStorage';
import { useSettingsStore } from './stores/settings';

const route = useRoute();
const { loadItems, items } = useQrStorage();
const settingsStore = useSettingsStore();
const { t } = storeToRefs(settingsStore);

onMounted(() => {
    settingsStore.loadSettings();
    loadItems();
});
</script>

<template>
    <div
        class="mx-auto flex min-h-screen max-w-md flex-col bg-zinc-50 text-zinc-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100"
    >
        <!-- Top Header -->
        <header
            class="sticky top-0 z-20 flex items-center justify-between border-b border-zinc-200/80 bg-zinc-50/90 px-4 py-3.5 backdrop-blur dark:border-zinc-800/80 dark:bg-zinc-950/90"
        >
            <div class="flex items-center gap-2.5">
                <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
                    <QrCode class="h-5 w-5" />
                </div>
                <h1 class="text-base font-bold tracking-tight">{{ t.appTitle }}</h1>
            </div>
            <span
                class="rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
            >
                {{ items.length }} {{ t.savedCount }}
            </span>
        </header>

        <!-- Page Content -->
        <main class="flex-1">
            <router-view />
        </main>

        <!-- Bottom Navigation -->
        <nav
            class="fixed bottom-0 left-0 right-0 z-20 mx-auto flex max-w-md border-t border-zinc-200/80 bg-zinc-50/95 backdrop-blur dark:border-zinc-800/80 dark:bg-zinc-950/95"
        >
            <router-link
                to="/"
                class="flex flex-1 flex-col items-center justify-center gap-1 py-3 text-[11px] font-medium transition"
                :class="
                    route.path === '/'
                        ? 'text-emerald-500'
                        : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                "
            >
                <QrCode class="h-5 w-5" />
                <span>{{ t.navScanner }}</span>
            </router-link>

            <router-link
                to="/history"
                class="flex flex-1 flex-col items-center justify-center gap-1 py-3 text-[11px] font-medium transition"
                :class="
                    route.path === '/history'
                        ? 'text-emerald-500'
                        : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                "
            >
                <History class="h-5 w-5" />
                <span>{{ t.navHistory }}</span>
            </router-link>

            <router-link
                to="/config"
                class="flex flex-1 flex-col items-center justify-center gap-1 py-3 text-[11px] font-medium transition"
                :class="
                    route.path === '/config'
                        ? 'text-emerald-500'
                        : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                "
            >
                <Settings class="h-5 w-5" />
                <span>{{ t.navConfig }}</span>
            </router-link>

            <router-link
                to="/about"
                class="flex flex-1 flex-col items-center justify-center gap-1 py-3 text-[11px] font-medium transition"
                :class="
                    route.path === '/about'
                        ? 'text-emerald-500'
                        : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                "
            >
                <Info class="h-5 w-5" />
                <span>{{ t.navAbout }}</span>
            </router-link>
        </nav>
    </div>
</template>
