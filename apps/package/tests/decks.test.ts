import { describe, expect, it } from "vite-plus/test";
import {
    deckMetadata,
    decksModuleCode,
    deckTitle,
    RELATIVE_BASE_TOKEN,
    replaceRelativeBase,
    type PresenitDeck,
} from "../src/vite/decks.ts";
import {
    OG_IMAGE_HEIGHT,
    OG_IMAGE_WIDTH,
    ogMeta,
    publicURL,
    validateSiteUrl,
    withoutOgImage,
} from "../src/vite/og-image.ts";
import { DEFAULT_CONFIG } from "../src/types.ts";

const location = { route: "/slides/a/", source: "src/slides/a/index.md" };

async function evaluate(code: string, url?: string): Promise<PresenitDeck[]> {
    const source = url ? code.replaceAll("import.meta.url", JSON.stringify(url)) : code;
    const module = await import("data:text/javascript," + encodeURIComponent(source));
    return module.decks;
}

describe("deckTitle & deckMetadata", () => {
    it("falls back to default title when unset", () => {
        expect(deckTitle(DEFAULT_CONFIG, "/slides/a/")).toBe("AyaExpTech Presen'it! — /slides/a/");
        expect(deckTitle({ ...DEFAULT_CONFIG, title: "  My Talk  " }, "/slides/a/")).toBe(
            "My Talk",
        );
    });

    it("reads frontmatter and counts slides with the deck parser", () => {
        const markdown = `---
title: "  My talk  "
description: A blurb
theme: dark
hue: 400
width: 1280
height: 720
date: 2026-11-12
tags: [vite, slides]
---
<!-- presen-it! slide-break (center-x=true) -->

# Cover

<!-- presen-it! slide-break -->

## Second

<!-- presen-it! slide-break -->

## Third
`;
        expect(deckMetadata(markdown, location)).toEqual({
            route: "/slides/a/",
            source: "src/slides/a/index.md",
            title: "My talk",
            description: "A blurb",
            slideCount: 3,
            theme: "dark",
            hue: 40,
            width: 1280,
            height: 720,
            frontmatter: {
                title: "  My talk  ",
                description: "A blurb",
                theme: "dark",
                hue: 400,
                width: 1280,
                height: 720,
                date: "2026-11-12",
                tags: ["vite", "slides"],
            },
        });
    });

    it("uses defaults when frontmatter is absent or invalid", () => {
        expect(deckMetadata("# Only slide\n", location)).toMatchObject({
            title: "AyaExpTech Presen'it! — /slides/a/",
            description: "",
            slideCount: 1,
            theme: "light",
            hue: 210,
            width: 1920,
            height: 1080,
            frontmatter: {},
        });
        const invalid = deckMetadata("---\ntitle: [unclosed\n---\n# Slide\n", location);
        expect(invalid.title).toBe("AyaExpTech Presen'it! — /slides/a/");
        expect(invalid.frontmatter).toEqual({});
        expect(deckMetadata("---\n- a list\n---\n# Slide\n", location).frontmatter).toEqual({});
    });
});

describe("decksModuleCode & replaceRelativeBase", () => {
    const metadata = deckMetadata("# A\n", location);

    it("prefixes absolute bases", async () => {
        expect((await evaluate(decksModuleCode([metadata], "/demo/")))[0]!.url).toBe(
            "/demo/slides/a/",
        );
        expect((await evaluate(decksModuleCode([metadata], "/")))[0]!.url).toBe("/slides/a/");
        expect(
            (await evaluate(decksModuleCode([metadata], "https://cdn.example/app/")))[0]!.url,
        ).toBe("https://cdn.example/app/slides/a/");
    });

    it("resolves relative bases from the emitted chunk", async () => {
        for (const base of ["./", ""]) {
            const code = decksModuleCode([metadata], base);
            expect(code).toContain(RELATIVE_BASE_TOKEN);
            const nested = replaceRelativeBase(code, "assets/index-abc.js")!;
            expect(nested.length).toBe(code.length);
            expect(
                (await evaluate(nested, "https://host.example/site/assets/index-abc.js"))[0]!.url,
            ).toBe("https://host.example/site/slides/a/");
            const top = replaceRelativeBase(code, "index.js")!;
            expect((await evaluate(top, "https://host.example/site/index.js"))[0]!.url).toBe(
                "https://host.example/site/slides/a/",
            );
        }
        expect(replaceRelativeBase("const a = 1;", "index.js")).toBeNull();
    });
});

describe("@ayaexptech/presen-it/decks stub", () => {
    it("throws a helpful error outside the Vite plugin", async () => {
        await expect(import("../decks.ts")).rejects.toThrow(/presenit\(\) Vite plugin/);
    });
});

describe("OGP metadata helpers", () => {
    it("validates siteUrl and builds public URLs", () => {
        expect(() => validateSiteUrl("https://example.com")).not.toThrow();
        expect(() => validateSiteUrl("not-a-url")).toThrow(/siteUrl/);
        expect(() => validateSiteUrl("ftp://example.com")).toThrow(/http\(s\)/);

        expect(publicURL("/", "https://example.com", "slides/a/ogp.png")).toBe(
            "https://example.com/slides/a/ogp.png",
        );
        expect(publicURL("/sub/", "https://example.com", "slides/a/ogp.png")).toBe(
            "https://example.com/sub/slides/a/ogp.png",
        );
        expect(publicURL("./", "https://example.com/sub/", "slides/a/ogp.png")).toBe(
            "https://example.com/sub/slides/a/ogp.png",
        );
        expect(publicURL("/", undefined, "slides/a/ogp.png")).toBeUndefined();
    });

    it("emits og:image 1200×630 tags and strips them cleanly with withoutOgImage", () => {
        const html = ogMeta({
            title: "My Deck",
            description: "Summary",
            url: "https://example.com/slides/a/",
            image: {
                url: "https://example.com/slides/a/ogp.png",
                width: OG_IMAGE_WIDTH,
                height: OG_IMAGE_HEIGHT,
            },
        });
        expect(html).toContain('property="og:image:width" content="1200"');
        expect(html).toContain('property="og:image:height" content="630"');
        expect(html).toContain('name="twitter:card" content="summary_large_image"');

        const stripped = withoutOgImage(html);
        expect(stripped).not.toContain("og:image");
        expect(stripped).not.toContain("twitter:image");
        expect(stripped).toContain('name="twitter:card" content="summary"');
    });
});
