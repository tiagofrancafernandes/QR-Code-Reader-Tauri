import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import { execSync } from 'node:child_process';
import pkg from './package.json' with { type: 'json' };
// @ts-expect-error type error without @types/node package
import process from 'node:process';
const host = process.env.TAURI_DEV_HOST;

let commitHash = 'dev';
try {
    commitHash = execSync('git rev-parse --short HEAD').toString().trim();
} catch {
    commitHash = 'dev';
}

// https://vite.dev/config/
export default defineConfig(() => ({
    plugins: [vue(), tailwindcss()],
    define: {
        __APP_VERSION__: JSON.stringify(pkg.version),
        __COMMIT_HASH__: JSON.stringify(commitHash),
    },

    // Vite options tailored for Tauri development and only applied in `tauri dev` or `tauri build`
    //
    // 1. prevent Vite from obscuring rust errors
    clearScreen: false,
    // 2. tauri expects a fixed port, fail if that port is not available
    server: {
        port: 1420,
        strictPort: true,
        host: host || false,
        hmr: host
            ? {
                  protocol: 'ws',
                  host,
                  port: 1421,
              }
            : undefined,
        watch: {
            // 3. tell Vite to ignore watching `src-tauri`
            ignored: ['**/src-tauri/**'],
        },
    },
}));
