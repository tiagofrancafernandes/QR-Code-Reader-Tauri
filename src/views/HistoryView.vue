<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { openUrl } from '@tauri-apps/plugin-opener';
import { Search, Star, Trash2, Tag, Plus, X, Copy, ExternalLink, Pencil, Check, Wifi } from 'lucide-vue-next';
import { storeToRefs } from 'pinia';
import { useQrStorage } from '../composables/useQrStorage';
import { useSettingsStore } from '../stores/settings';
import { parseWifiInfo } from '../utils/qrParser';
import type { QrType } from '../types/qr';

const settingsStore = useSettingsStore();
const { t } = storeToRefs(settingsStore);

const { items, loadItems, toggleFavorite, updateLabel, addTag, removeTag, deleteItem } = useQrStorage();

const searchQuery = ref('');
const selectedType = ref<'all' | QrType>('all');
const onlyFavorites = ref(false);

const editingLabelId = ref<string | null>(null);
const labelDraft = ref('');
const tagDrafts = ref<Record<string, string>>({});
const copiedId = ref<string | null>(null);

const typeFilters = computed<{ value: 'all' | QrType; label: string }[]>(() => [
    { value: 'all', label: t.value.all },
    { value: 'url', label: 'URL' },
    { value: 'text', label: t.value.text },
    { value: 'wifi', label: 'Wi-Fi' },
    { value: 'email', label: t.value.email },
    { value: 'phone', label: t.value.phone },
    { value: 'sms', label: 'SMS' },
    { value: 'geo', label: 'Geo' },
]);

onMounted(() => {
    loadItems();
});

const filteredItems = computed(() => {
    const q = searchQuery.value.trim().toLowerCase();

    return items.value.filter((item) => {
        if (onlyFavorites.value && !item.favorite) return false;
        if (selectedType.value !== 'all' && item.type !== selectedType.value) return false;

        if (!q) return true;

        const matchValue = item.value.toLowerCase().includes(q);
        const matchLabel = item.label.toLowerCase().includes(q);
        const matchTags = item.tags.some((t) => t.toLowerCase().includes(q));
        return matchValue || matchLabel || matchTags;
    });
});

function startEditLabel(id: string, currentLabel: string) {
    editingLabelId.value = id;
    labelDraft.value = currentLabel;
}

async function saveLabel(id: string) {
    await updateLabel(id, labelDraft.value);
    editingLabelId.value = null;
}

async function handleAddTag(id: string) {
    const draft = tagDrafts.value[id] || '';
    if (!draft.trim()) return;
    await addTag(id, draft);
    tagDrafts.value[id] = '';
}

async function copyValue(id: string, val: string) {
    await navigator.clipboard.writeText(val);
    copiedId.value = id;
    setTimeout(() => {
        if (copiedId.value === id) copiedId.value = null;
    }, 1500);
}

async function openExternal(url: string) {
    try {
        await openUrl(url);
    } catch {
        window.open(url, '_blank');
    }
}

function formatDate(ts: number) {
    return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(ts));
}
</script>

<template>
    <div class="flex flex-col gap-4 p-4 pb-24">
        <!-- Search & Favorites Filter -->
        <div class="flex gap-2">
            <div class="relative flex-1">
                <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                    v-model="searchQuery"
                    type="text"
                    placeholder="Buscar por valor, label ou tag..."
                    class="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-2.5 pl-9 pr-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
                />
            </div>

            <button
                @click="onlyFavorites = !onlyFavorites"
                class="flex items-center justify-center rounded-xl border px-3.5 transition"
                :class="
                    onlyFavorites
                        ? 'border-amber-500/50 bg-amber-500/15 text-amber-400'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                "
                title="Filtrar favoritos"
            >
                <Star class="h-5 w-5" :class="{ 'fill-amber-400': onlyFavorites }" />
            </button>
        </div>

        <!-- Type Filter Pills -->
        <div class="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
                v-for="f in typeFilters"
                :key="f.value"
                @click="selectedType = f.value"
                class="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition"
                :class="
                    selectedType === f.value
                        ? 'bg-emerald-600 text-white'
                        : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                "
            >
                {{ f.label }}
            </button>
        </div>

        <!-- Empty State -->
        <div
            v-if="filteredItems.length === 0"
            class="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 p-8 text-center"
        >
            <p class="text-sm text-zinc-400">Nenhum QR Code encontrado no histórico.</p>
        </div>

        <!-- History List -->
        <div v-else class="flex flex-col gap-3">
            <div
                v-for="item in filteredItems"
                :key="item.id"
                class="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 shadow-sm"
            >
                <!-- Top Row: Type, Source, Date, Favorite, Delete -->
                <div class="mb-2 flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2">
                        <span
                            class="rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] font-semibold uppercase text-emerald-400"
                        >
                            {{ item.type }}
                        </span>
                        <span class="text-[11px] text-zinc-500">
                            {{ item.source === 'camera' ? 'Câmera' : 'Arquivo' }} • {{ formatDate(item.createdAt) }}
                        </span>
                    </div>

                    <div class="flex items-center gap-1">
                        <button
                            @click="toggleFavorite(item.id)"
                            class="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800"
                            :class="{ 'text-amber-400': item.favorite }"
                        >
                            <Star class="h-4 w-4" :class="{ 'fill-amber-400': item.favorite }" />
                        </button>
                        <button
                            @click="deleteItem(item.id)"
                            class="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-800 hover:text-rose-400"
                        >
                            <Trash2 class="h-4 w-4" />
                        </button>
                    </div>
                </div>

                <!-- Label Row -->
                <div class="mb-2">
                    <div v-if="editingLabelId === item.id" class="flex items-center gap-2">
                        <input
                            v-model="labelDraft"
                            type="text"
                            placeholder="Nome / Label..."
                            class="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-100 focus:border-emerald-500 focus:outline-none"
                            @keyup.enter="saveLabel(item.id)"
                        />
                        <button @click="saveLabel(item.id)" class="rounded-lg bg-emerald-600 p-1.5 text-white">
                            <Check class="h-3.5 w-3.5" />
                        </button>
                    </div>
                    <div v-else class="flex items-center gap-1.5">
                        <span
                            class="text-xs font-medium"
                            :class="item.label ? 'text-zinc-200' : 'text-zinc-500 italic'"
                        >
                            {{ item.label || 'Sem label' }}
                        </span>
                        <button
                            @click="startEditLabel(item.id, item.label)"
                            class="rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300"
                        >
                            <Pencil class="h-3 w-3" />
                        </button>
                    </div>
                </div>

                <!-- Value -->
                <div class="mb-3 rounded-xl bg-zinc-950/70 p-3">
                    <div v-if="item.type === 'wifi'" class="flex items-start gap-2 text-xs text-zinc-200">
                        <Wifi class="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                        <div>
                            <p class="font-semibold">Rede: {{ parseWifiInfo(item.value).ssid || 'Desconhecida' }}</p>
                            <p v-if="parseWifiInfo(item.value).password" class="text-zinc-400">
                                Senha: {{ parseWifiInfo(item.value).password }}
                            </p>
                        </div>
                    </div>
                    <p v-else class="break-all text-sm text-zinc-100">
                        {{ item.value }}
                    </p>
                </div>

                <!-- Tags -->
                <div class="mb-3 flex flex-wrap items-center gap-1.5">
                    <span
                        v-for="tag in item.tags"
                        :key="tag"
                        class="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs text-zinc-300"
                    >
                        <Tag class="h-3 w-3 text-emerald-400" />
                        {{ tag }}
                        <button @click="removeTag(item.id, tag)" class="ml-0.5 text-zinc-500 hover:text-rose-400">
                            <X class="h-3 w-3" />
                        </button>
                    </span>

                    <div class="inline-flex items-center gap-1">
                        <input
                            v-model="tagDrafts[item.id]"
                            type="text"
                            placeholder="+ tag"
                            class="w-20 rounded-full border border-zinc-800 bg-zinc-950 px-2.5 py-0.5 text-xs text-zinc-200 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
                            @keyup.enter="handleAddTag(item.id)"
                        />
                        <button
                            @click="handleAddTag(item.id)"
                            class="rounded-full bg-zinc-800 p-1 text-zinc-400 hover:text-emerald-400"
                        >
                            <Plus class="h-3 w-3" />
                        </button>
                    </div>
                </div>

                <!-- Quick Actions -->
                <div class="flex gap-2">
                    <button
                        @click="copyValue(item.id, item.value)"
                        class="flex items-center gap-1.5 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-700"
                    >
                        <Check v-if="copiedId === item.id" class="h-3.5 w-3.5 text-emerald-400" />
                        <Copy v-else class="h-3.5 w-3.5" />
                        <span>{{ copiedId === item.id ? 'Copiado' : 'Copiar' }}</span>
                    </button>

                    <button
                        v-if="item.type === 'url'"
                        @click="openExternal(item.value)"
                        class="flex items-center gap-1.5 rounded-lg bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/25"
                    >
                        <ExternalLink class="h-3.5 w-3.5" />
                        <span>Abrir URL</span>
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>
