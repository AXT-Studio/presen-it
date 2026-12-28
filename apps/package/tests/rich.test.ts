import { describe, expect, it } from "vite-plus/test";
import { parseSlideMarkdown } from "../src/parse/index.ts";
import { renderDeckAsync } from "../src/render/index.ts";
import { buildExportCss, KATEX_FONTS_BASE_URL, loadInlineKatexCss } from "../src/render/rich.ts";

describe("rich content rendering", () => {
    it("renders inline and display math with KaTeX 0.18.1", async () => {
        const deck = parseSlideMarkdown(`Inline $E = mc^2$ math.

$$
\\int_0^1 x^2 \\, dx
$$
`);
        const result = await renderDeckAsync(deck);

        expect(result.hasMath).toBe(true);
        expect(result.html).toContain("katex.min.css");
        expect(result.html).toContain('class="katex"');
        expect(result.html).toContain("katex-display");
        expect(result.html).toContain("katex-sizing");
        expect(result.html).not.toMatch(/class="sizing /);
        expect(result.css).toContain("katex@0.18.1");
    });

    it("inlines local KaTeX CSS with CDN font URLs for export", async () => {
        const css = await loadInlineKatexCss();
        expect(css).toContain(".katex");
        expect(css).toContain(KATEX_FONTS_BASE_URL);
        expect(css).not.toMatch(/url\(fonts\//);

        const deck = parseSlideMarkdown("Inline $x$ math.");
        const result = await renderDeckAsync(deck);
        const exportCss = await buildExportCss(result.css);
        expect(exportCss).not.toMatch(/@import\s+url\(["']?[^"']*katex/i);
        expect(exportCss).toContain(".katex .katex-mathml");
        expect(exportCss).toContain("display: none");
    });

    it("renders Mermaid v13 flowcharts with theme: base hex colors in light and dark modes", async () => {
        for (const theme of ["light", "dark"] as const) {
            const deck = parseSlideMarkdown(`---
theme: ${theme}
hue: 150
---

\`\`\`mermaid
graph LR
    A[Start] --> B[End]
\`\`\`
`);
            const result = await renderDeckAsync(deck);
            const html = result.slides[0]!.html;

            expect(deck.diagnostics).toEqual([]);
            expect(html).toContain("presenit-mermaid");
            expect(html).toMatch(/<svg[\s>]/);

            const svg = html.match(/<svg[\s\S]*?<\/svg>/)?.[0] ?? "";
            expect(svg).toMatch(/#[0-9a-fA-F]{6}/);
            expect(svg).not.toContain("oklch(");
        }
    });

    it("renders Mermaid frontmatter layout: elk via @mermaid-js/layout-elk", async () => {
        const deck = parseSlideMarkdown(`\`\`\`mermaid
---
config:
  layout: elk
---
flowchart LR
    A[Input] --> B[Process] --> C[Output]
\`\`\`
`);
        const result = await renderDeckAsync(deck);
        expect(deck.diagnostics).toEqual([]);
        expect(result.slides[0]!.html).toContain("presenit-mermaid");
        expect(result.slides[0]!.html).toMatch(/<svg[\s>]/);
    });

    it("renders TeX math inside Mermaid code blocks via @mermaid-js/plugin-math", async () => {
        const deck = parseSlideMarkdown(`\`\`\`mermaid
flowchart LR
    A["$$E = mc^2$$"] --> B["Result"]
\`\`\`
`);
        const result = await renderDeckAsync(deck);
        const svg = result.slides[0]!.html.match(/<svg[\s\S]*?<\/svg>/)?.[0] ?? "";

        expect(deck.diagnostics).toEqual([]);
        expect(result.hasMath).toBe(false);
        expect(svg).toContain("<path");
        expect(svg).not.toContain("$$");
    });

    it("warns and falls back to Shiki code block on invalid Mermaid syntax", async () => {
        const deck = parseSlideMarkdown(`\`\`\`mermaid
this is not valid mermaid syntax !!!
\`\`\`
`);
        const result = await renderDeckAsync(deck);
        const html = result.slides[0]!.html;

        expect(deck.diagnostics.some((d) => d.severity === "warning")).toBe(true);
        expect(html).not.toContain("presenit-mermaid");
        expect(html).toContain('class="shiki');
        expect(html).toContain("this is not valid mermaid syntax");
    });
});
