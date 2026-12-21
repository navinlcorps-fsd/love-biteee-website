import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

// "@/..." means src/..., the same as in the app, so route files can be tested as they are.
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { testTimeout: 600000, hookTimeout: 600000 },
});
