import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve(__dirname, '../../lab/retoma');

function collectRelativeFiles(dir: string, rootDir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectRelativeFiles(full, rootDir));
    } else if (entry.isFile()) {
      const rel = path.relative(rootDir, full).split(path.sep).join('/');
      if (rel === 'sw.js') continue;
      // Only precache runtime web assets (skip unused non-latin font subsets if any)
      if (/\.(html|js|css|woff2|svg|webmanifest|json)$/i.test(rel)) {
        results.push(rel);
      }
    }
  }
  return results.sort();
}

/**
 * Injects the exact compiled JS, CSS, WOFF2 font, and curriculum JSON asset list
 * plus a content-derived CACHE_VERSION into lab/retoma/sw.js at build time so
 * every required asset is precached during the very first Service Worker install.
 */
function retomaOfflinePrecachePlugin(): Plugin {
  return {
    name: 'retoma-offline-precache',
    apply: 'build',
    closeBundle() {
      const swPath = path.join(OUT_DIR, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const files = collectRelativeFiles(OUT_DIR, OUT_DIR);
      const hash = crypto
        .createHash('sha256')
        .update(files.join('\n'))
        .digest('hex')
        .slice(0, 12);

      const cacheVersion = `retoma-v2-${hash}`;
      const precacheListJson = JSON.stringify(['', ...files], null, 2);

      let swSource = fs.readFileSync(swPath, 'utf8');
      swSource = swSource
        .replace(/__RETOMA_CACHE_VERSION__/g, cacheVersion)
        .replace(/\[\s*'__RETOMA_PRECACHE_PLACEHOLDER__',?\s*\]/, precacheListJson);

      fs.writeFileSync(swPath, swSource, 'utf8');
    },
  };
}

export default defineConfig({
  base: '/lab/retoma/',
  plugins: [react(), tailwindcss(), retomaOfflinePrecachePlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    outDir: OUT_DIR,
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          charts: ['recharts'],
          storage: ['dexie', 'ts-fsrs'],
        },
      },
    },
  },
});
