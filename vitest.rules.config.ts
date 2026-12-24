import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';

// Security-rules tests need the Firestore emulator: npm run test:rules
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { include: ['tests/rules.test.ts'], testTimeout: 20000, hookTimeout: 30000 },
});
