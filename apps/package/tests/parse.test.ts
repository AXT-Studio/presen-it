import { describe, expect, it } from "vite-plus/test";
import { parseDirectiveComment } from "../src/parse/directive.ts";
import { parseFrontmatter, splitFrontmatter } from "../src/parse/frontmatter.ts";
import { parseSlideMarkdown } from "../src/parse/index.ts";
import { DEFAULT_CONFIG, type Diagnostic } from "../src/types.ts";

function messages(diagnostics: Diagnostic[]): string[] {
    return diagnostics.map((d) => d.message);
}

describe("parseFrontmatter", () => {
    it("uses defaults when frontmatter is absent", () => {
        const result = parseFrontmatter("# Hello\n");
        expect(result.config).toEqual(DEFAULT_CONFIG);
        expect(result.body).toBe("# Hello\n");
        expect(result.diagnostics).toEqual([]);
    });

    it("parses valid frontmatter and normalizes hue modulo 360", () => {
        const result = parseFrontmatter(`---
title: My Talk
description: A short blurb
theme: dark
hue: 400
width: 1280
height: 720
fontSize: 24
rawHTML: true
break: hard
footer: "© 2026 Example"
fontFamily:
  sans: '"Inter", sans-serif'
  mono: ["JetBrains Mono", ui-monospace, monospace]
pageTransition:
  type: scroll
  duration: 0.35
animation:
  duration: 0.5
---

# Title
`);
        expect(result.config.title).toBe("My Talk");
        expect(result.config.description).toBe("A short blurb");
        expect(result.config.theme).toBe("dark");
        expect(result.config.hue).toBe(40);
        expect(result.config.width).toBe(1280);
        expect(result.config.height).toBe(720);
        expect(result.config.fontSize).toBe(24);
        expect(result.config.rawHTML).toBe(true);
        expect(result.config.break).toBe("hard");
        expect(result.config.footer).toBe("© 2026 Example");
        expect(result.config.fontFamily.sans).toBe('"Inter", sans-serif');
        expect(result.config.fontFamily.mono).toBe('"JetBrains Mono", ui-monospace, monospace');
        expect(result.config.pageTransition).toEqual({ type: "scroll", duration: 0.35 });
        expect(result.config.animation).toEqual({ duration: 0.5 });
        expect(result.body.trimStart().startsWith("# Title")).toBe(true);
        expect(result.diagnostics).toEqual([]);
    });

    it("formats fontFamily string arrays and warns on invalid values", () => {
        const arrayResult = parseFrontmatter(`---
fontFamily:
  sans:
    - Edu VIC WA NT Hand
    - Zen Kurenaido
    - cursive
---

# Hi
`);
        expect(arrayResult.config.fontFamily.sans).toBe(
            '"Edu VIC WA NT Hand", "Zen Kurenaido", cursive',
        );
        expect(arrayResult.diagnostics).toEqual([]);

        const badResult = parseFrontmatter(`---
theme: sepia
width: -10
title: 42
footer: 99
pageTransition:
  type: zoom
  duration: -1
animation:
  duration: -2
---

body
`);
        expect(badResult.config.theme).toBe(DEFAULT_CONFIG.theme);
        expect(badResult.config.width).toBe(DEFAULT_CONFIG.width);
        expect(badResult.config.title).toBe("");
        expect(badResult.config.footer).toBe("");
        expect(badResult.config.pageTransition).toEqual(DEFAULT_CONFIG.pageTransition);
        expect(badResult.config.animation).toEqual(DEFAULT_CONFIG.animation);
        const msgs = messages(badResult.diagnostics);
        expect(msgs.some((m) => m.includes("frontmatter.theme"))).toBe(true);
        expect(msgs.some((m) => m.includes("frontmatter.width"))).toBe(true);
        expect(msgs.some((m) => m.includes("frontmatter.title"))).toBe(true);
        expect(msgs.some((m) => m.includes("frontmatter.footer"))).toBe(true);
    });

    it("ignores unknown keys without error and preserves raw keys in splitFrontmatter", () => {
        const source = `---
title: Hello
customTag: v3
tags:
  - slides
  - math
---

# Hi
`;
        const result = parseFrontmatter(source);
        expect(result.diagnostics).toEqual([]);
        expect(splitFrontmatter(source).raw).toEqual({
            title: "Hello",
            customTag: "v3",
            tags: ["slides", "math"],
        });
    });

    it("falls back to defaults and warns on malformed YAML", () => {
        const result = parseFrontmatter(`---
title: [unclosed
---

body
`);
        expect(result.config).toEqual(DEFAULT_CONFIG);
        expect(result.diagnostics.length).toBeGreaterThan(0);
    });
});

describe("parseDirectiveComment", () => {
    it("returns null for ordinary comments", () => {
        const diagnostics: Diagnostic[] = [];
        expect(parseDirectiveComment("<!-- speaker note -->", diagnostics)).toBeNull();
        expect(diagnostics).toEqual([]);
    });

    it("parses slide-break, column-break, and reveal directives", () => {
        const diagnostics: Diagnostic[] = [];
        const slideBreak = parseDirectiveComment(
            "<!-- presen-it! slide-break (center-x=true&center-y=false) -->",
            diagnostics,
        );
        expect(slideBreak).toEqual({
            command: "slide-break",
            options: { centerX: true, centerY: false },
        });

        const columnBreak = parseDirectiveComment("<!-- presen-it! column-break -->", diagnostics);
        expect(columnBreak).toEqual({ command: "column-break", options: {} });

        const reveal = parseDirectiveComment("<!-- presen-it! reveal (at=3) -->", diagnostics);
        expect(reveal).toEqual({ command: "reveal", options: { at: 3 } });
        expect(diagnostics).toEqual([]);
    });

    it("reports a warning for unknown directives and invalid reveal steps", () => {
        const diagnostics: Diagnostic[] = [];
        expect(parseDirectiveComment("<!-- presen-it! unknown -->", diagnostics)).toBeNull();
        expect(parseDirectiveComment("<!-- presen-it! reveal (at=-1) -->", diagnostics)).toBeNull();
        expect(diagnostics.length).toBe(2);
        expect(diagnostics.every((d) => d.severity === "warning")).toBe(true);
    });
});

describe("parseSlideMarkdown", () => {
    it("splits slides, columns, hoists leading h2, and extracts speaker notes", () => {
        const deck = parseSlideMarkdown(`<!-- presen-it! slide-break (center-x=true) -->

## Overview

Left column

<!-- presen-it! column-break (center-y=false) -->

Right column

<!-- speaker note for slide 1 -->

<!-- presen-it! slide-break -->

Second slide
`);
        expect(deck.slides).toHaveLength(2);
        const first = deck.slides[0]!;
        expect(first.align).toEqual({ centerX: true, centerY: true });
        expect(first.header?.depth).toBe(2);
        expect(first.columns).toHaveLength(2);
        expect(first.columns[0]!.align).toEqual({ centerX: true, centerY: true });
        expect(first.columns[1]!.align).toEqual({ centerX: true, centerY: false });
        expect(first.notes).toBe("speaker note for slide 1");
        expect(deck.slides[1]!.notes).toBeNull();
        expect(deck.diagnostics).toEqual([]);
    });

    it("tracks sticky reveal steps and warns on 4+ columns", () => {
        const deck = parseSlideMarkdown(`<!-- presen-it! reveal (at=2) -->

Step 2

<!-- presen-it! column-break -->

Col 2

<!-- presen-it! column-break -->

Col 3

<!-- presen-it! column-break -->

Col 4
`);
        const slide = deck.slides[0]!;
        expect(slide.maxStep).toBe(2);
        expect(slide.columns).toHaveLength(4);
        expect(messages(deck.diagnostics).some((m) => m.includes("4"))).toBe(true);
    });

    it("does not treat directives inside code fences as slide breaks", () => {
        const deck = parseSlideMarkdown(
            "```html\n<!-- presen-it! slide-break -->\n```\n\nStill slide 1",
        );
        expect(deck.slides).toHaveLength(1);
        expect(deck.slides[0]!.columns[0]!.children[0]!.type).toBe("code");
    });

    it("respects break: soft vs break: hard", () => {
        const soft = parseSlideMarkdown("line 1\nline 2");
        const softPara = soft.slides[0]!.columns[0]!.children[0]!;
        expect(softPara.type).toBe("paragraph");
        if (softPara.type === "paragraph") {
            expect(softPara.children.some((c) => c.type === "break")).toBe(true);
        }

        const hard = parseSlideMarkdown(`---
break: hard
---

line 1
line 2`);
        const hardPara = hard.slides[0]!.columns[0]!.children[0]!;
        expect(hardPara.type).toBe("paragraph");
        if (hardPara.type === "paragraph") {
            expect(hardPara.children.some((c) => c.type === "break")).toBe(false);
        }
    });
});
