import { defineConfig } from "vite-plus";

export default defineConfig({
    pack: {
        entry: ["mod.ts", "decks.ts"],
        format: ["esm"],
        fixedExtension: false,
        dts: true,
        clean: true,
        deps: {
            neverBundle: [/^node:/, "vite"],
        },
    },
});
