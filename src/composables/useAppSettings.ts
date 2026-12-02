import { ref, computed } from 'vue';
import { load, type Store } from '@tauri-apps/plugin-store';

export type Locale = 'pt_BR' | 'en_US';
export type ThemeMode = 'dark' | 'light' | 'auto';

const SETTINGS_KEY = 'app_settings';
const STORE_FILE = 'qr-settings.json';

const locale = ref<Locale>('pt_BR');
const theme = ref<ThemeMode>('dark');
const isLoaded = ref(false);
let tauriStore: Store | null = null;

const messages = {
    pt_BR: {
        appTitle: 'QR Reader',
        savedCount: 'salvos',
        navScanner: 'Scanner',
        navHistory: 'Histórico',
        navConfig: 'Config',
        navAbout: 'Sobre',
        startCamera: 'Usar Câmera',
        stopCamera: 'Parar Câmera',
        openFile: 'Abrir Arquivo',
        cameraHint: 'Aponte a câmera para um QR Code ou selecione uma imagem do dispositivo.',
        savedToHistory: 'Salvo no histórico',
        copy: 'Copiar',
        copied: 'Copiado!',
        openLink: 'Abrir Link',
        searchPlaceholder: 'Buscar por valor, label ou tag...',
        noItems: 'Nenhum QR Code encontrado no histórico.',
        all: 'Todos',
        text: 'Texto',
        noLabel: 'Sem label',
        configTitle: 'Configurações',
        languageLabel: 'Idioma',
        themeLabel: 'Tema',
        themeDark: 'Escuro',
        themeLight: 'Claro',
        themeAuto: 'Automático',
        aboutTitle: 'Sobre o App',
        version: 'Versão',
        commit: 'Commit ID',
        repository: 'Repositório no GitHub',
        store: 'Loja (Google Play)',
    },
    en_US: {
        appTitle: 'QR Reader',
        savedCount: 'saved',
        navScanner: 'Scanner',
        navHistory: 'History',
        navConfig: 'Settings',
        navAbout: 'About',
        startCamera: 'Use Camera',
        stopCamera: 'Stop Camera',
        openFile: 'Open File',
        cameraHint: 'Point the camera at a QR Code or select an image from your device.',
        savedToHistory: 'Saved to history',
        copy: 'Copy',
        copied: 'Copied!',
        openLink: 'Open Link',
        searchPlaceholder: 'Search by value, label or tag...',
        noItems: 'No QR Codes found in history.',
        all: 'All',
        text: 'Text',
        noLabel: 'No label',
        configTitle: 'Settings',
        languageLabel: 'Language',
        themeLabel: 'Theme',
        themeDark: 'Dark',
        themeLight: 'Light',
        themeAuto: 'Auto',
        aboutTitle: 'About',
        version: 'Version',
        commit: 'Commit ID',
        repository: 'GitHub Repository',
        store: 'Store (Google Play)',
    },
} as const;

async function getStore(): Promise<Store | null> {
    if (tauriStore) return tauriStore;
    try {
        tauriStore = await load(STORE_FILE, { autoSave: true });
        return tauriStore;
    } catch {
        return null;
    }
}

function applyTheme(mode: ThemeMode) {
    const root = document.documentElement;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldBeDark = mode === 'dark' || (mode === 'auto' && prefersDark);
    root.classList.toggle('dark', shouldBeDark);
}

async function persistSettings() {
    const payload = { locale: locale.value, theme: theme.value };
    const store = await getStore();
    if (store) {
        await store.set(SETTINGS_KEY, payload);
        await store.save();
    } else {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(payload));
    }
}

export function useAppSettings() {
    const t = computed(() => messages[locale.value]);

    async function loadSettings() {
        if (isLoaded.value) return;
        const store = await getStore();
        let saved: { locale?: Locale; theme?: ThemeMode } | null = null;

        if (store) {
            saved = (await store.get<{ locale?: Locale; theme?: ThemeMode }>(SETTINGS_KEY)) ?? null;
        } else {
            try {
                const raw = localStorage.getItem(SETTINGS_KEY);
                saved = raw ? JSON.parse(raw) : null;
            } catch {
                saved = null;
            }
        }

        if (saved?.locale === 'pt_BR' || saved?.locale === 'en_US') {
            locale.value = saved.locale;
        }
        if (saved?.theme === 'dark' || saved?.theme === 'light' || saved?.theme === 'auto') {
            theme.value = saved.theme;
        }

        applyTheme(theme.value);
        isLoaded.value = true;
    }

    async function setLocale(newLocale: Locale) {
        locale.value = newLocale;
        await persistSettings();
    }

    async function setTheme(newTheme: ThemeMode) {
        theme.value = newTheme;
        applyTheme(newTheme);
        await persistSettings();
    }

    return {
        locale,
        theme,
        t,
        loadSettings,
        setLocale,
        setTheme,
    };
}
