import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: { include: ['projects/*/src/**/*.test.ts', 'projects/*/tests/**/*.test.ts', 'tests/*.test.ts'] },
});
