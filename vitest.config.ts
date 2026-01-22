import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
    test: {
        globals: true,
        environment: 'node',
        include: ['tests/unit/**/*.test.ts'],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html', 'json-summary'],
            reportsDirectory: './coverage',
            include: [
                'apps/backend/src/**/*.ts',
                'packages/shared/src/**/*.ts',
            ],
            exclude: [
                '**/*.test.ts',
                '**/*.spec.ts',
                '**/index.ts',
                '**/types/**',
                '**/db/migrations/**',
            ],
            thresholds: {
                lines: 80,
                branches: 75,
                functions: 80,
                statements: 80,
            },
        },
    },
    resolve: {
        alias: {
            '@taskflow/shared': resolve(__dirname, 'packages/shared/src'),
        },
    },
});
