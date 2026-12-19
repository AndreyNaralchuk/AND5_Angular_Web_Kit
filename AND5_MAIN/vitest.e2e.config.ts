import { defineConfig } from 'vitest/config';

// Browser tests of the modules (src/<Kit>/<module>/tests/e2e). Needs the built demo (npm run build:demo) and Edge or Chrome.
export default defineConfig({
    test: {
        include: ['src/*/*/tests/e2e/*.test.ts'],
        testTimeout: 60000,
        hookTimeout: 60000,
        fileParallelism: false,
    },
});
