import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: { include: ['src/*/*/src/**/*.test.ts', 'src/*/*/tests/**/*.test.ts', 'tests/*.test.ts'] },
});
