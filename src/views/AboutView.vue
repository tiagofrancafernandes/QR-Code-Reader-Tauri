<script setup lang="ts">
import { openUrl } from '@tauri-apps/plugin-opener';
import { storeToRefs } from 'pinia';
import { QrCode, GitBranch, Tag, ExternalLink, Store } from 'lucide-vue-next';
import IconGitHub from '@/components/Icons/Github.vue';
import { useSettingsStore } from '../stores/settings';

declare const __APP_VERSION__: string;
declare const __COMMIT_HASH__: string;

const settingsStore = useSettingsStore();
const { t } = storeToRefs(settingsStore);

const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.1.0';
const commitHash = typeof __COMMIT_HASH__ !== 'undefined' ? __COMMIT_HASH__ : 'dev';

const repoUrl = 'https://github.com/tiagofrancafernandes/QR-Code-Reader-Tauri';
const storeUrl = 'https://play.google.com/store/apps/details?id=com.tiagofrancafernandes.qrreader';

async function openExternal(url: string) {
    try {
        await openUrl(url);
    } catch {
        window.open(url, '_blank');
    }
}
</script>

<template>
    <div class="flex flex-col gap-4 p-4 pb-24">
        <div
            class="flex flex-col items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-6 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
            <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
                <QrCode class="h-9 w-9" />
            </div>
            <div>
                <h2 class="text-lg font-bold text-zinc-900 dark:text-zinc-100">{{ t.appTitle }}</h2>
                <p class="text-xs text-zinc-500 dark:text-zinc-400">Tauri v2 • Vue 3 • Tailwind CSS v4</p>
            </div>
        </div>

        <div
            class="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white shadow-sm dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900"
        >
            <div class="flex items-center justify-between px-4 py-3.5">
                <div class="flex items-center gap-2.5 text-sm text-zinc-600 dark:text-zinc-400">
                    <Tag class="h-4 w-4 text-emerald-500" />
                    <span>{{ t.version }}</span>
                </div>
                <span class="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">v{{ appVersion }}</span>
            </div>

            <div class="flex items-center justify-between px-4 py-3.5">
                <div class="flex items-center gap-2.5 text-sm text-zinc-600 dark:text-zinc-400">
                    <GitBranch class="h-4 w-4 text-sky-500" />
                    <span>{{ t.commit }}</span>
                </div>
                <span
                    class="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-xs font-medium text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
                >
                    {{ commitHash }}
                </span>
            </div>

            <button
                @click="openExternal(repoUrl)"
                class="flex w-full items-center justify-between px-4 py-3.5 text-left transition hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
            >
                <div class="flex items-center gap-2.5 text-sm text-zinc-600 dark:text-zinc-400">
                    <IconGitHub class="h-4 w-4 text-gray-500" />
                    <span class="text-sm font-medium text-zinc-800 dark:text-zinc-200">{{ t.repository }}</span>
                </div>
                <ExternalLink class="h-4 w-4 text-zinc-400" />
            </button>

            <button
                @click="openExternal(storeUrl)"
                class="flex w-full items-center justify-between px-4 py-3.5 text-left transition hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
            >
                <div class="flex items-center gap-2">
                    <Store class="h-4 w-4 text-emerald-500" />
                    <span class="text-sm font-medium text-zinc-800 dark:text-zinc-200">{{ t.store }}</span>
                </div>
                <ExternalLink class="h-4 w-4 text-zinc-400" />
            </button>
        </div>
    </div>
</template>
