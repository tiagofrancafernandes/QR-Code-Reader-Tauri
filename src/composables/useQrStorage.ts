import { ref } from 'vue';
import { load, type Store } from '@tauri-apps/plugin-store';
import type { QrItem } from '../types/qr';
import { detectQrType } from '../utils/qrParser';

const STORAGE_KEY = 'qr_history_items';
const STORE_FILE = 'qr-history.json';

const items = ref<QrItem[]>([]);
const isLoaded = ref(false);
let tauriStore: Store | null = null;

async function getStore(): Promise<Store | null> {
    if (tauriStore) return tauriStore;
    try {
        tauriStore = await load(STORE_FILE, { autoSave: true, defaults: { [STORAGE_KEY]: [] } });
        return tauriStore;
    } catch {
        return null;
    }
}

async function persistItems() {
    const store = await getStore();
    if (store) {
        await store.set(STORAGE_KEY, items.value);
        await store.save();
    } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value));
    }
}

export function useQrStorage() {
    async function loadItems() {
        if (isLoaded.value) return;
        const store = await getStore();
        if (store) {
            const saved = await store.get<QrItem[]>(STORAGE_KEY);
            items.value = Array.isArray(saved) ? saved : [];
        } else {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                items.value = raw ? (JSON.parse(raw) as QrItem[]) : [];
            } catch {
                items.value = [];
            }
        }
        isLoaded.value = true;
    }

    async function addItem(value: string, source: 'camera' | 'file'): Promise<QrItem> {
        await loadItems();
        const trimmed = value.trim();
        const newItem: QrItem = {
            id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            value: trimmed,
            type: detectQrType(trimmed),
            label: '',
            tags: [],
            favorite: false,
            source,
            createdAt: Date.now(),
        };
        items.value = [newItem, ...items.value];
        await persistItems();
        return newItem;
    }

    async function toggleFavorite(id: string) {
        const target = items.value.find((i) => i.id === id);
        if (!target) return;
        target.favorite = !target.favorite;
        await persistItems();
    }

    async function updateLabel(id: string, label: string) {
        const target = items.value.find((i) => i.id === id);
        if (!target) return;
        target.label = label.trim();
        await persistItems();
    }

    async function addTag(id: string, tag: string) {
        const clean = tag.trim().toLowerCase();
        if (!clean) return;
        const target = items.value.find((i) => i.id === id);
        if (!target) return;
        if (!target.tags.includes(clean)) {
            target.tags.push(clean);
            await persistItems();
        }
    }

    async function removeTag(id: string, tag: string) {
        const target = items.value.find((i) => i.id === id);
        if (!target) return;
        target.tags = target.tags.filter((t) => t !== tag);
        await persistItems();
    }

    async function deleteItem(id: string) {
        items.value = items.value.filter((i) => i.id !== id);
        await persistItems();
    }

    return {
        items,
        loadItems,
        addItem,
        toggleFavorite,
        updateLabel,
        addTag,
        removeTag,
        deleteItem,
    };
}
