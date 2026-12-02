<script setup lang="ts">
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { QrCode, History } from 'lucide-vue-next';
import { useQrStorage } from './composables/useQrStorage';

const route = useRoute();
const { loadItems, items } = useQrStorage();

onMounted(() => {
  loadItems();
});
</script>

<template>
  <div class="mx-auto flex min-h-screen max-w-md flex-col bg-zinc-950 text-zinc-100">
    <!-- Top Header -->
    <header class="sticky top-0 z-20 flex items-center justify-between border-b border-zinc-800/80 bg-zinc-950/90 px-4 py-3.5 backdrop-blur">
      <div class="flex items-center gap-2.5">
        <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
          <QrCode class="h-5 w-5" />
        </div>
        <h1 class="text-base font-bold tracking-tight">QR Reader</h1>
      </div>
      <span class="rounded-full bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-400 border border-zinc-800">
        {{ items.length }} salvos
      </span>
    </header>

    <!-- Page Content -->
    <main class="flex-1">
      <router-view />
    </main>

    <!-- Bottom Navigation -->
    <nav class="fixed bottom-0 left-0 right-0 z-20 mx-auto flex max-w-md border-t border-zinc-800/80 bg-zinc-950/95 backdrop-blur">
      <router-link
        to="/"
        class="flex flex-1 flex-col items-center justify-center gap-1 py-3 text-xs font-medium transition"
        :class="route.path === '/' ? 'text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'"
      >
        <QrCode class="h-5 w-5" />
        <span>Scanner</span>
      </router-link>

      <router-link
        to="/history"
        class="flex flex-1 flex-col items-center justify-center gap-1 py-3 text-xs font-medium transition"
        :class="route.path === '/history' ? 'text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'"
      >
        <History class="h-5 w-5" />
        <span>Histórico</span>
      </router-link>
    </nav>
  </div>
</template>