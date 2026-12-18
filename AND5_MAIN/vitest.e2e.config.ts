import { defineConfig } from 'vitest/config';

// Needs the built demo (npm run build:demo) and Edge or Chrome.
export default defineConfig({
    test: { include: ['tests/e2e/*.test.ts'], testTimeout: 60000, hookTimeout: 60000, fileParallelism: false },
});
