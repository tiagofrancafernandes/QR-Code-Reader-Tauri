<script setup lang="ts">
import { Globe, Moon, Sun, Monitor } from 'lucide-vue-next';
import { storeToRefs } from 'pinia';
import { useSettingsStore, type Locale, type ThemeMode } from '../stores/settings';

const settingsStore = useSettingsStore();
const { locale, theme, t } = storeToRefs(settingsStore);
const { setLocale, setTheme } = settingsStore;

const languages: { value: Locale; label: string }[] = [
    { value: 'pt_BR', label: 'Português (pt_BR)' },
    { value: 'en_US', label: 'English (en_US)' },
];

const themes: { value: ThemeMode; label: () => string; icon: typeof Moon }[] = [
    { value: 'dark', label: () => t.value.themeDark, icon: Moon },
    { value: 'light', label: () => t.value.themeLight, icon: Sun },
    { value: 'auto', label: () => t.value.themeAuto, icon: Monitor },
];
</script>

<template>
    <div class="flex flex-col gap-5 p-4 pb-24">
        <h2 class="text-base font-bold text-zinc-900 dark:text-zinc-100">{{ t.configTitle }}</h2>

        <!-- Language Selector -->
        <div class="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div class="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                <Globe class="h-4 w-4 text-emerald-500" />
                <span>{{ t.languageLabel }}</span>
            </div>

            <div class="grid grid-cols-2 gap-2.5">
                <button
                    v-for="lang in languages"
                    :key="lang.value"
                    @click="setLocale(lang.value)"
                    class="rounded-xl border px-3 py-2.5 text-xs font-semibold transition"
                    :class="
                        locale === lang.value
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                            : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800'
                    "
                >
                    {{ lang.label }}
                </button>
            </div>
        </div>

        <!-- Theme Selector -->
        <div class="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div class="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                <Sun class="h-4 w-4 text-amber-500" />
                <span>{{ t.themeLabel }}</span>
            </div>

            <div class="grid grid-cols-3 gap-2.5">
                <button
                    v-for="item in themes"
                    :key="item.value"
                    @click="setTheme(item.value)"
                    class="flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 text-xs font-semibold transition"
                    :class="
                        theme === item.value
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                            : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800'
                    "
                >
                    <component :is="item.icon" class="h-4 w-4" />
                    <span>{{ item.label() }}</span>
                </button>
            </div>
        </div>
    </div>
</template>
