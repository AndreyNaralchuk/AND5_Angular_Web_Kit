import { defineConfig } from 'vitest/config';

// Unit tests: in the modules (src/<Kit>/<module>/src and tests). tests/ has only the tests over several modules.
// The browser tests (tests/e2e in a module) run with vitest.e2e.config.ts.
export default defineConfig({
    test: {
        include: ['src/*/*/src/**/*.test.ts', 'src/*/*/tests/**/*.test.ts', 'tests/*.test.ts'],
        exclude: ['src/*/*/tests/e2e/**', '**/node_modules/**'],
    },
});
