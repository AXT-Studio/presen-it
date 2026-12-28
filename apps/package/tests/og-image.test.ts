import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vite-plus/test";
import {
    generateOgpImage,
    OGP_HEIGHT,
    OGP_WIDTH,
    oklchToHex,
    resolveOgpPalette,
} from "../src/ogp/index.ts";

function readPngDimensions(bytes: Uint8Array): { width: number; height: number } {
    // PNG signature (8 bytes) + IHDR length (4) + "IHDR" (4) + width (4 BE) + height (4 BE)
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    return {
        width: view.getUint32(16, false),
        height: view.getUint32(20, false),
    };
}

function expectValidOgpPng(bytes: Uint8Array | null): void {
    expect(bytes).not.toBeNull();
    expect(Array.from(bytes!.slice(0, 8))).toEqual([
        0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);
    expect(readPngDimensions(bytes!)).toEqual({ width: OGP_WIDTH, height: OGP_HEIGHT });
}

describe("OGP color helpers", () => {
    it("converts OKLCH values to valid sRGB hex strings", () => {
        expect(oklchToHex(0, 0, 0)).toBe("#000000");
        expect(oklchToHex(1, 0, 0)).toBe("#ffffff");
        expect(oklchToHex(0.6, 0.15, 210)).toMatch(/^#[0-9a-f]{6}$/);
    });

    it("normalizes hue and resolves light/dark palettes", () => {
        const dark = resolveOgpPalette("dark", 400);
        const light = resolveOgpPalette("light", -90);
        expect(dark.hue).toBe(40);
        expect(dark.canvas).toBe("#0a0a0a");
        expect(light.hue).toBe(270);
        expect(light.canvas).toBe("#fafafa");
        expect(dark.accent).not.toBe(light.accent);
    });
});

describe("generateOgpImage", () => {
    it("renders a valid 1200×630 PNG for English and Japanese decks", async () => {
        const cacheDir = await mkdtemp(path.join(tmpdir(), "presenit-ogp-test-"));
        try {
            const en = await generateOgpImage(
                {
                    title: "Presen'it! v3 Launch",
                    description: "Swiss-grid markdown slides for the web.",
                    theme: "dark",
                    hue: 210,
                    fontFamily: { sans: "Geist, sans-serif", mono: "Geist Mono, monospace" },
                },
                { cacheDir },
            );
            expectValidOgpPng(en);

            const ja = await generateOgpImage(
                {
                    title: "日本語タイトルのテスト",
                    description: "ライトテーマとカスタムフォントの検証",
                    theme: "light",
                    hue: 281.44,
                    fontFamily: {
                        sans: 'Ubuntu, "M PLUS 1", sans-serif',
                        mono: '"M PLUS 1 Code", monospace',
                    },
                },
                { cacheDir },
            );
            expectValidOgpPng(ja);
        } finally {
            await rm(cacheDir, { recursive: true, force: true });
        }
    }, 30_000);

    it("handles offline fetch rejection gracefully without crashing", async () => {
        const cacheDir = await mkdtemp(path.join(tmpdir(), "presenit-ogp-offline-"));
        const warnings: string[] = [];
        const fetchSpy = vi
            .spyOn(globalThis, "fetch")
            .mockRejectedValue(new Error("network offline"));
        try {
            const en = await generateOgpImage(
                {
                    title: "Offline English Deck",
                    theme: "dark",
                    hue: 180,
                    fontFamily: { sans: "Geist, sans-serif", mono: "Geist Mono, monospace" },
                },
                { cacheDir, onWarn: (msg) => warnings.push(msg) },
            );
            expectValidOgpPng(en);

            const ja = await generateOgpImage(
                {
                    title: "オフライン日本語",
                    theme: "light",
                    hue: 210,
                    fontFamily: { sans: '"M PLUS 1", sans-serif', mono: "monospace" },
                },
                { cacheDir, onWarn: (msg) => warnings.push(msg) },
            );
            expect(ja).toBeNull();
            expect(warnings.length).toBeGreaterThan(0);
        } finally {
            fetchSpy.mockRestore();
            await rm(cacheDir, { recursive: true, force: true });
        }
    });
});
