<script setup lang="ts">
import { ref, onUnmounted } from 'vue';
import jsQR from 'jsqr';
import { open } from '@tauri-apps/plugin-dialog';
import { readFile } from '@tauri-apps/plugin-fs';
import { openUrl } from '@tauri-apps/plugin-opener';
import { Camera, CameraOff, FolderOpen, Copy, Check, ExternalLink, QrCode } from 'lucide-vue-next';
import { storeToRefs } from 'pinia';
import { useQrStorage } from '../composables/useQrStorage';
import { useSettingsStore } from '../stores/settings';
import { decodeQrFromBytes } from '../utils/qrParser';
import type { QrItem } from '../types/qr';

const { addItem } = useQrStorage();
const settingsStore = useSettingsStore();
const { t } = storeToRefs(settingsStore);

const videoRef = ref<HTMLVideoElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);
const fileInputRef = ref<HTMLInputElement | null>(null);

const isScanning = ref(false);
const flashActive = ref(false);
const errorMsg = ref('');
const lastScanned = ref<QrItem | null>(null);
const copied = ref(false);

function triggerFlash() {
    flashActive.value = true;
    setTimeout(() => {
        flashActive.value = false;
    }, 320);
}

let stream: MediaStream | null = null;
let animFrameId: number | null = null;
let lastValue = '';
let lastTime = 0;

async function startCamera() {
    errorMsg.value = '';
    if (!navigator.mediaDevices?.getUserMedia) {
        errorMsg.value = `${t.value.cameraError} (mediaDevices indisponível neste WebView)`;
        return;
    }

    try {
        try {
            stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: 'environment' } },
                audio: false,
            });
        } catch {
            stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: false,
            });
        }

        if (videoRef.value) {
            videoRef.value.srcObject = stream;
            await videoRef.value.play();
            isScanning.value = true;
            scanLoop();
        }
    } catch (err) {
        const detail = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
        errorMsg.value = `${t.value.cameraError} (${detail})`;
        console.error(err);
    }
}

function stopCamera() {
    isScanning.value = false;
    if (animFrameId !== null) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
    }
    if (stream) {
        stream.getTracks().forEach((t) => t.stop());
        stream = null;
    }
    if (videoRef.value) {
        videoRef.value.srcObject = null;
    }
}

function scanLoop() {
    if (!isScanning.value || !videoRef.value || !canvasRef.value) return;

    const video = videoRef.value;
    const canvas = canvasRef.value;

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: 'dontInvert',
            });

            if (code && code.data) {
                const now = Date.now();
                if (code.data !== lastValue || now - lastTime > 2500) {
                    lastValue = code.data;
                    lastTime = now;
                    triggerFlash();
                    addItem(code.data, 'camera').then((item) => {
                        lastScanned.value = item;
                    });
                }
            }
        }
    }

    animFrameId = requestAnimationFrame(scanLoop);
}

async function pickImageNative() {
    errorMsg.value = '';
    try {
        const selected = await open({
            multiple: false,
            title: 'Selecionar imagem com QR Code',
            filters: [
                {
                    name: 'Imagens',
                    extensions: ['png', 'jpg', 'jpeg', 'webp', 'bmp', 'gif'],
                },
            ],
        });

        if (!selected) return;
        const filePath = Array.isArray(selected) ? selected[0] : selected;
        const bytes = await readFile(filePath);
        const decoded = await decodeQrFromBytes(bytes);

        if (decoded) {
            lastScanned.value = await addItem(decoded, 'file');
        } else {
            errorMsg.value = t.value.fileNoQr;
        }
    } catch (err) {
        // Fallback para navegador comum caso não esteja rodando no runtime Tauri
        if (fileInputRef.value) {
            fileInputRef.value.click();
        } else {
            errorMsg.value = t.value.fileError;
            console.error(err);
        }
    }
}

async function onBrowserFileChange(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    try {
        const buffer = await file.arrayBuffer();
        const decoded = await decodeQrFromBytes(new Uint8Array(buffer), file.type);
        if (decoded) {
            lastScanned.value = await addItem(decoded, 'file');
        } else {
            errorMsg.value = t.value.fileNoQr;
        }
    } catch {
        errorMsg.value = t.value.fileError;
    } finally {
        input.value = '';
    }
}

async function copyValue(val: string) {
    await navigator.clipboard.writeText(val);
    copied.value = true;
    setTimeout(() => {
        copied.value = false;
    }, 1800);
}

async function openExternal(url: string) {
    try {
        await openUrl(url);
    } catch {
        window.open(url, '_blank');
    }
}

onUnmounted(() => {
    stopCamera();
});
</script>

<template>
    <div class="flex flex-col gap-4 p-4 pb-24">
        <!-- Camera Viewport -->
        <div
            class="relative aspect-square w-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-lg"
        >
            <video ref="videoRef" class="h-full w-full object-cover" playsinline muted />
            <canvas ref="canvasRef" class="hidden" />

            <!-- Idle overlay -->
            <div
                v-if="!isScanning"
                class="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-zinc-100/95 p-6 text-center dark:bg-zinc-900/90"
            >
                <div class="rounded-full bg-emerald-500/15 p-4 text-emerald-500 dark:text-emerald-400">
                    <QrCode class="h-10 w-10" />
                </div>
                <p class="text-sm text-zinc-600 dark:text-zinc-400">
                    {{ t.cameraHint }}
                </p>
            </div>

            <!-- Soft Flash Overlay on Scan -->
            <div
                class="pointer-events-none absolute inset-0 bg-white/75 transition-opacity duration-300"
                :class="flashActive ? 'opacity-100' : 'opacity-0'"
            />

            <!-- Scanning reticle with animated corners & scan line -->
            <div v-if="isScanning" class="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div
                    class="relative h-52 w-52 rounded-2xl border-2 border-emerald-400/50 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]"
                >
                    <span
                        class="absolute -left-0.5 -top-0.5 h-6 w-6 rounded-tl-xl border-l-4 border-t-4 border-emerald-400 animate-pulse"
                    />
                    <span
                        class="absolute -right-0.5 -top-0.5 h-6 w-6 rounded-tr-xl border-r-4 border-t-4 border-emerald-400 animate-pulse"
                    />
                    <span
                        class="absolute -bottom-0.5 -left-0.5 h-6 w-6 rounded-bl-xl border-b-4 border-l-4 border-emerald-400 animate-pulse"
                    />
                    <span
                        class="absolute -bottom-0.5 -right-0.5 h-6 w-6 rounded-br-xl border-b-4 border-r-4 border-emerald-400 animate-pulse"
                    />
                    <div
                        class="animate-scan-line absolute left-3 right-3 h-0.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]"
                    />
                </div>
            </div>
        </div>

        <!-- Action Buttons -->
        <div class="grid grid-cols-2 gap-3">
            <button
                @click="isScanning ? stopCamera() : startCamera()"
                class="flex items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold transition active:scale-95"
                :class="
                    isScanning
                        ? 'bg-rose-600 text-white hover:bg-rose-500'
                        : 'bg-emerald-600 text-white hover:bg-emerald-500'
                "
            >
                <CameraOff v-if="isScanning" class="h-5 w-5" />
                <Camera v-else class="h-5 w-5" />
                <span>{{ isScanning ? t.stopCamera : t.startCamera }}</span>
            </button>

            <button
                @click="pickImageNative"
                class="flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-3.5 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-100 active:scale-95 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            >
                <FolderOpen class="h-5 w-5 text-sky-500 dark:text-sky-400" />
                <span>{{ t.openFile }}</span>
            </button>

            <input ref="fileInputRef" type="file" accept="image/*" class="hidden" @change="onBrowserFileChange" />
        </div>

        <!-- Error Message -->
        <div
            v-if="errorMsg"
            class="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300"
        >
            {{ errorMsg }}
        </div>

        <!-- Last Scanned Result -->
        <div
            v-if="lastScanned"
            class="rounded-2xl border border-emerald-500/30 bg-white p-4 shadow-md dark:bg-zinc-900"
        >
            <div class="mb-2 flex items-center justify-between">
                <span
                    class="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium uppercase text-emerald-600 dark:text-emerald-300"
                >
                    {{ lastScanned.type }}
                </span>
                <span class="text-xs text-zinc-500">
                    {{ t.savedToHistory }}
                </span>
            </div>

            <p class="break-all text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {{ lastScanned.value }}
            </p>

            <div class="mt-3 flex gap-2">
                <button
                    @click="copyValue(lastScanned.value)"
                    class="flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                >
                    <Check v-if="copied" class="h-4 w-4 text-emerald-500" />
                    <Copy v-else class="h-4 w-4" />
                    <span>{{ copied ? t.copied : t.copy }}</span>
                </button>

                <button
                    v-if="lastScanned.type === 'url'"
                    @click="openExternal(lastScanned.value)"
                    class="flex items-center gap-1.5 rounded-lg bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-sky-600 hover:bg-sky-500/25 dark:text-sky-300"
                >
                    <ExternalLink class="h-4 w-4" />
                    <span>{{ t.openLink }}</span>
                </button>
            </div>
        </div>
    </div>
</template>
