import { createHighlighter } from "shiki";
import { defineConfig, type Plugin } from "vite-plus";

const VIRTUAL_ID = "virtual:website/highlighted-code";
const RESOLVED_VIRTUAL_ID = `\0${VIRTUAL_ID}`;

const INSTALL_CMD = "vp add jsr:@ayaexptech/presen-it";
const DEV_CMD = "vp dev";
const BUILD_CMD = "vp build";

const CONFIG_SNIPPET = `import { defineConfig } from "vite-plus";
import { presenit } from "@ayaexptech/presen-it";

export default defineConfig({
    plugins: [presenit()],
});`;

const MARKDOWN_SNIPPET = `---
title: Intro Talk
theme: light
hue: 210
---

# Hello, Presen'it!

<!-- presen-it! slide-break -->

## Agenda

- Write Markdown
<!-- presen-it! reveal -->
- Present anywhere`;

const VIRTUAL_SNIPPET = `import { decks } from "@ayaexptech/presen-it/decks";
// Or untyped virtual ID:
// import { decks } from "virtual:presenit/decks";

for (const deck of decks) {
    console.log(deck.url, deck.title, deck.slideCount);
}`;

const MINI_CONFIG_SNIPPET = `import { defineConfig } from "vite";
import { presenit } from "@ayaexptech/presen-it";

export default defineConfig({
    plugins: [presenit({
        siteUrl: "https://example.com",
        ogImage: true,
    })],
});`;

function miniMarkdownSource(theme: "light" | "dark", hue: "30" | "150" | "210"): string {
    return `---
theme: ${theme}
hue: ${hue}
---

- Step zero
<!-- presen-it! reveal (at=1) -->
- Step one
<!-- presen-it! reveal (at=2) -->
- Step two`;
}

function shikiCodeBlocksPlugin(): Plugin {
    let cachedModule: Promise<string> | undefined;

    const buildModule = async (): Promise<string> => {
        const highlighter = await createHighlighter({
            themes: ["github-light", "github-dark"],
            langs: ["bash", "ts", "markdown"],
        });

        try {
            const highlight = (code: string, lang: "bash" | "ts" | "markdown"): string =>
                highlighter.codeToHtml(code, {
                    lang,
                    themes: { light: "github-light", dark: "github-dark" },
                    defaultColor: false,
                });

            const entry = (code: string, lang: "bash" | "ts" | "markdown") => ({
                code,
                html: highlight(code, lang),
            });

            const themes = ["light", "dark"] as const;
            const hues = ["30", "150", "210"] as const;
            const miniMarkdownSnippets = Object.fromEntries(
                themes.map((theme) => [
                    theme,
                    Object.fromEntries(
                        hues.map((hue) => [
                            hue,
                            highlight(miniMarkdownSource(theme, hue), "markdown"),
                        ]),
                    ),
                ]),
            );

            return [
                `export const installCmd = ${JSON.stringify(entry(INSTALL_CMD, "bash"))};`,
                `export const devCmd = ${JSON.stringify(entry(DEV_CMD, "bash"))};`,
                `export const buildCmd = ${JSON.stringify(entry(BUILD_CMD, "bash"))};`,
                `export const configSnippet = ${JSON.stringify(entry(CONFIG_SNIPPET, "ts"))};`,
                `export const markdownSnippet = ${JSON.stringify(entry(MARKDOWN_SNIPPET, "markdown"))};`,
                `export const virtualSnippet = ${JSON.stringify(entry(VIRTUAL_SNIPPET, "ts"))};`,
                `export const miniConfigSnippet = ${JSON.stringify(entry(MINI_CONFIG_SNIPPET, "ts"))};`,
                `export const miniMarkdownSnippets = ${JSON.stringify(miniMarkdownSnippets)};`,
            ].join("\n");
        } finally {
            highlighter.dispose();
        }
    };

    return {
        name: "website-shiki-code-blocks",
        resolveId(id) {
            if (id === VIRTUAL_ID) return RESOLVED_VIRTUAL_ID;
            return undefined;
        },
        load(id) {
            if (id !== RESOLVED_VIRTUAL_ID) return undefined;
            cachedModule ??= buildModule();
            return cachedModule;
        },
    };
}

export default defineConfig({
    base: "./",
    plugins: [shikiCodeBlocksPlugin()],
    build: {
        outDir: "dist",
        emptyOutDir: true,
    },
});
