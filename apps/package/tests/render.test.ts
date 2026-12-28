import { describe, expect, it } from "vite-plus/test";
import { parseSlideMarkdown } from "../src/parse/index.ts";
import { buildThemeCss, renderDeckAsync } from "../src/render/index.ts";
import { DEFAULT_CONFIG } from "../src/types.ts";

describe("slide and theme rendering", () => {
    it("renders slide structure, theme CSS variables, and footer", async () => {
        const deck = parseSlideMarkdown(`---
theme: dark
hue: 281.44
footer: "ACME Conf 2026"
---

## Heading

Body text
`);
        const result = await renderDeckAsync(deck);

        expect(result.html).toContain('data-theme="dark"');
        expect(result.html).toContain('class="presenit-slide"');
        expect(result.html).toContain('class="presenit-slide-header"');
        expect(result.html).toContain('class="presenit-slide-footer">ACME Conf 2026</div>');
        expect(result.html).toContain('class="presenit-slide-number">1 / 1</div>');
        expect(result.css).toMatch(/--presenit-hue: 281\.44/);
        expect(result.css).toContain("oklch(");
    });

    it("builds distinct light and dark OKLCH palettes", () => {
        const light = buildThemeCss({ ...DEFAULT_CONFIG, theme: "light", hue: 210 });
        const dark = buildThemeCss({ ...DEFAULT_CONFIG, theme: "dark", hue: 210 });
        expect(light).toContain("--presenit-slide-bg: oklch(0.99");
        expect(dark).toContain("--presenit-slide-bg: oklch(0.2 ");
    });

    it("escapes rawHTML when false and allows it when true", async () => {
        const md = '<span class="custom">hi</span>';
        const escaped = await renderDeckAsync(parseSlideMarkdown(md));
        expect(escaped.slides[0]!.html).not.toContain('<span class="custom">');
        expect(escaped.slides[0]!.html).toMatch(/(?:&lt;|&#x3C;)span/);

        const allowed = await renderDeckAsync(
            parseSlideMarkdown(`---\nrawHTML: true\n---\n\n${md}`),
        );
        expect(allowed.slides[0]!.html).toContain('<span class="custom">hi</span>');
    });

    it("sanitizes javascript: and data: URLs in links", async () => {
        const result = await renderDeckAsync(
            parseSlideMarkdown(
                "[xss](javascript:alert(1)) [data](data:text/html,hi) [ok](https://example.com)",
            ),
        );
        const html = result.slides[0]!.html;
        expect(html).not.toContain("javascript:");
        expect(html).not.toContain("data:text/html");
        expect(html).toContain('href="https://example.com"');
    });

    it("renders all five GitHub alert types", async () => {
        const deck = parseSlideMarkdown(`> [!NOTE]
> note body

> [!TIP]
> tip body

> [!IMPORTANT]
> important body

> [!WARNING]
> warning body

> [!CAUTION]
> caution body
`);
        const html = (await renderDeckAsync(deck)).slides[0]!.html;
        for (const kind of ["note", "tip", "important", "warning", "caution"]) {
            expect(html).toContain(`presenit-alert presenit-alert--${kind}`);
            expect(html).not.toContain(`[!${kind.toUpperCase()}]`);
        }
    });

    it("renders GFM task lists", async () => {
        const deck = parseSlideMarkdown("- [x] Done\n- [ ] Todo\n");
        const html = (await renderDeckAsync(deck)).slides[0]!.html;
        expect(html).toContain('class="contains-task-list"');
        expect(html).toContain('type="checkbox"');
        expect(html).toContain("checked");
    });

    it("highlights known code fences with Shiki and falls back for unknown languages", async () => {
        const deck = parseSlideMarkdown(`\`\`\`ts
const answer: number = 42;
\`\`\`

\`\`\`unknownlang123
plain text
\`\`\`
`);
        const html = (await renderDeckAsync(deck)).slides[0]!.html;
        expect(html).toContain('class="shiki');
        expect(html).toContain("answer");
        expect(html).toContain("plain text");
    });

    it("preserves explicit table column alignment without CSS clobbering", async () => {
        const deck = parseSlideMarkdown(`| Default | Left | Center | Right |
| --- | :--- | :---: | ---: |
| a | b | c | d |
`);
        const result = await renderDeckAsync(deck);
        const html = result.slides[0]!.html;

        // Unspecified column has no inline text-align override
        expect(html).toContain("<th>Default</th>");
        expect(html).toContain("<td>a</td>");

        // Explicit alignments emit inline style="text-align: ..."
        expect(html).toContain('<th style="text-align: left">Left</th>');
        expect(html).toContain('<th style="text-align: center">Center</th>');
        expect(html).toContain('<th style="text-align: right">Right</th>');
        expect(html).toContain('<td style="text-align: left">b</td>');
        expect(html).toContain('<td style="text-align: center">c</td>');
        expect(html).toContain('<td style="text-align: right">d</td>');

        // Default left CSS rule guards against clobbering explicit align / text-align
        expect(result.css).toContain(
            '.presenit-column :is(th, td):not([align]):not([style*="text-align"])',
        );
    });
});
