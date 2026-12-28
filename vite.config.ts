import { defineConfig } from "vite-plus";

export default defineConfig({
    fmt: {
        useTabs: false,
        printWidth: 100,
        singleQuote: false,
        semi: true,
        ignorePatterns: [
            "**/dist/**",
            "**/coverage/**",
            "pnpm-lock.yaml",
            "apps/package/src/generated/**",
        ],
    },
    lint: {
        plugins: ["typescript", "unicorn", "oxc"],
        categories: {
            correctness: "error",
        },
        rules: {},
        env: {
            builtin: true,
        },
        ignorePatterns: ["**/dist/**", "**/coverage/**", "apps/package/src/generated/**"],
        options: {
            typeAware: true,
            typeCheck: true,
        },
    },
    test: {
        environment: "node",
        include: ["apps/*/tests/**/*.test.ts"],
    },
});
