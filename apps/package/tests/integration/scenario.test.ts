import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { build } from "vite-plus";
import { presenit } from "../../src/vite/plugin.ts";

const SVG_MARK = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="16" cy="16" r="14" fill="#3b82f6"/></svg>`;

let tempDirs: string[] = [];

async function makeTempProject(): Promise<string> {
    const dir = await realpath(await mkdtemp(path.join(os.tmpdir(), "presenit-int-")));
    tempDirs.push(dir);
    return dir;
}

afterEach(async () => {
    for (const dir of tempDirs) {
        await rm(dir, { recursive: true, force: true });
    }
    tempDirs = [];
});

async function writeDeckProject(root: string): Promise<void> {
    await mkdir(path.join(root, "src/slides/first/assets"), { recursive: true });
    await mkdir(path.join(root, "src/slides/second"), { recursive: true });

    await writeFile(path.join(root, "src/slides/first/assets/mark.svg"), SVG_MARK);
    await writeFile(
        path.join(root, "src/slides/first/index.md"),
        `---
title: First Deck
description: Integration test deck
theme: dark
hue: 210
fontFamily:
  sans: [Geist, sans-serif]
  mono: [Geist Mono, monospace]
---
# First slide

![mark](./assets/mark.svg)

<!-- presen-it! slide-break -->

## Table & Mermaid

| Default | Left | Center | Right |
| --- | :--- | :---: | ---: |
| a | b | c | d |

\`\`\`mermaid
graph LR
    A[Start] --> B[End]
\`\`\`
`,
    );

    await writeFile(
        path.join(root, "src/slides/second/index.md"),
        `---
title: Second Deck
theme: light
hue: 150
fontFamily:
  sans: [Geist, sans-serif]
  mono: [Geist Mono, monospace]
---
# Second slide

[Go to first](../first/index.md)
`,
    );

    await writeFile(
        path.join(root, "index.html"),
        `<!doctype html><html><head></head><body><script type="module" src="/src/main.ts"></script></body></html>`,
    );
    await writeFile(
        path.join(root, "src/main.ts"),
        `import { decks } from "virtual:presenit/decks";
import { decks as pkgDecks } from "@ayaexptech/presen-it/decks";
console.log(decks, pkgDecks);
`,
    );
}

describe("presenit Vite plugin integration", () => {
    it("builds multiple decks, emits Takumi ogp.png + meta tags, preserves table alignment, and renders Mermaid v13", async () => {
        const root = await makeTempProject();
        await writeDeckProject(root);

        await build({
            root,
            base: "/",
            configFile: false,
            logLevel: "silent",
            plugins: [
                presenit({
                    siteUrl: "https://slides.example.com",
                    ogImage: true,
                }),
            ],
        });

        const dist = path.join(root, "dist");
        const firstHtml = await readFile(path.join(dist, "slides/first/index.html"), "utf8");
        const secondHtml = await readFile(path.join(dist, "slides/second/index.html"), "utf8");

        // OGP meta tags & emitted 1200x630 PNG files
        expect(firstHtml).toContain(
            'property="og:image" content="https://slides.example.com/slides/first/ogp.png"',
        );
        expect(firstHtml).toContain('property="og:image:width" content="1200"');
        expect(firstHtml).toContain('property="og:image:height" content="630"');
        expect(firstHtml).toContain('name="twitter:card" content="summary_large_image"');

        const ogpBytes = await readFile(path.join(dist, "slides/first/ogp.png"));
        expect(Array.from(ogpBytes.subarray(0, 8))).toEqual([
            0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
        ]);
        const view = new DataView(ogpBytes.buffer, ogpBytes.byteOffset, ogpBytes.byteLength);
        expect(view.getUint32(16, false)).toBe(1200);
        expect(view.getUint32(20, false)).toBe(630);
        expect(existsSync(path.join(dist, "slides/second/ogp.png"))).toBe(true);

        // Table column alignment & Mermaid v13 SVG present in built HTML
        expect(firstHtml).toContain("<th>Default</th>");
        expect(firstHtml).toContain('<th style="text-align: left">Left</th>');
        expect(firstHtml).toContain('<th style="text-align: center">Center</th>');
        expect(firstHtml).toContain('<th style="text-align: right">Right</th>');
        expect(firstHtml).toContain("presenit-mermaid");
        expect(firstHtml).toMatch(/<svg[\s>]/);

        // Sibling .md link rewritten to relative deck route
        expect(secondHtml).toContain('href="../first/"');
        expect(secondHtml).not.toContain("../first/index.md");

        // Relative asset inlined (data URI for small SVG) or emitted
        expect(firstHtml).toMatch(/src="(?:data:image\/svg\+xml,|[^"]*mark[^"]*\.svg)/);
    }, 30_000);

    it("omits ogp.png and og:image tags when ogImage is false", async () => {
        const root = await makeTempProject();
        await writeDeckProject(root);

        await build({
            root,
            base: "/",
            configFile: false,
            logLevel: "silent",
            plugins: [presenit({ ogImage: false })],
        });

        const dist = path.join(root, "dist");
        const firstHtml = await readFile(path.join(dist, "slides/first/index.html"), "utf8");
        expect(existsSync(path.join(dist, "slides/first/ogp.png"))).toBe(false);
        expect(firstHtml).not.toContain("og:image");
    }, 30_000);

    it("rejects build.lib and build.ssr modes", async () => {
        const root = await makeTempProject();
        await writeDeckProject(root);

        await expect(
            build({
                root,
                configFile: false,
                logLevel: "silent",
                plugins: [presenit({ ogImage: false })],
                build: { lib: { entry: path.join(root, "src/main.ts"), formats: ["es"] } },
            }),
        ).rejects.toThrow(/Client HTML builds are required/);

        await expect(
            build({
                root,
                configFile: false,
                logLevel: "silent",
                plugins: [presenit({ ogImage: false })],
                build: { ssr: path.join(root, "src/main.ts") },
            }),
        ).rejects.toThrow(/Client HTML builds are required/);
    });

    it("throws on duplicate deck routes", async () => {
        const root = await makeTempProject();
        await mkdir(path.join(root, "src/slides"), { recursive: true });
        await writeFile(path.join(root, "src/slides/dup.md"), "# One");
        await mkdir(path.join(root, "src/slides/dup"), { recursive: true });
        await writeFile(path.join(root, "src/slides/dup/index.md"), "# Two");

        await expect(
            build({
                root,
                configFile: false,
                logLevel: "silent",
                plugins: [presenit({ includes: ["src/slides/**/*.md"], ogImage: false })],
            }),
        ).rejects.toThrow(/[Dd]uplicate/);
    });
});
