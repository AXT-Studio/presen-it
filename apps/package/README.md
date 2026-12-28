# @ayaexptech/presen-it

[![JSR](https://jsr.io/badges/@ayaexptech/presen-it?label=Latest%20version)](https://jsr.io/@ayaexptech/presen-it)

**AyaExpTech Presen'it!** (`@ayaexptech/presen-it`) is a Vite plugin that turns Markdown files into presentation slide decks. Write slides with HTML comment directives, preview them live, run a synced presenter view, export PDF via browser print, and generate 1200×630 OGP cards without Chrome or Puppeteer.

- **Zero-config discovery**: any matching Markdown file becomes its own slide route.
- **Rich technical content**: Shiki syntax highlighting, KaTeX math, GFM aligned tables, GitHub alerts, and official Mermaid v13 (`dagre` / `elk` layouts + `$$math$$`).
- **Blueprint viewer & presenter view**: keyboard-first toolbar, slide overview grid, laser pointer, blackout, speaker notes, elapsed timer, and cross-tab sync.
- **Zero-Chrome OGP cards**: renders dedicated 1200×630 PNG cards with `takumi-js` at build time.

Website: [`https://axt-studio.github.io/presen-it/`](https://axt-studio.github.io/presen-it/)

## Requirements

- Node.js `>=22.18.0`
- Vite `^8.0.0`

## Quickstart (Vite+)

1. Install the package from JSR:

```sh
vp add -D jsr:@ayaexptech/presen-it
```

> **Using pnpm or npm?** You can also install with `pnpm add -D jsr:@ayaexptech/presen-it` or `npx jsr add -D @ayaexptech/presen-it`.

2. Register the plugin in `vite.config.ts`:

```ts
import { defineConfig } from "vite";
import presenit from "@ayaexptech/presen-it";

export default defineConfig({
    plugins: [presenit()],
});
```

3. Create your first deck at `src/slides/intro/index.md`:

```md
---
title: Intro Deck
description: Markdown slides built with Vite.
theme: dark
hue: 210
---

# Intro Deck

Write slides in plain Markdown.

<!-- presen-it! slide-break -->

## Key points

<!-- presen-it! reveal (at=1) -->

- Reveal steps stay readable in raw Markdown.

<!-- presen-it! reveal (at=2) -->

- Diagrams, math, and tables render at build time.

<!-- Keep speaker notes at the end of a slide. -->
```

4. Start the dev server or build static HTML:

```sh
vp dev
vp build
```

With the default options, `src/slides/intro/index.md` is served at `/slides/intro/`.

## Plugin options (`PresenitOptions`)

Pass an optional configuration object to `presenit(options)`:

| Option     | Type       | Default               | Description                                                                                                                                    |
| ---------- | ---------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `includes` | `string[]` | `["src/**/index.md"]` | Glob patterns (relative to Vite root) selecting Markdown deck files.                                                                           |
| `excludes` | `string[]` | `[]`                  | Glob patterns to exclude. `node_modules`, `dist`, and `.git` are always excluded.                                                              |
| `root`     | `string`   | `"src"`               | Base directory (relative to Vite root) used to derive deck URL routes. This is separate from Vite's own `root`.                                |
| `siteUrl`  | `string`   | —                     | Public origin (or output root URL when `base: "./"`) used to emit absolute `og:url` and `og:image` tags. Not needed when `base` is a full URL. |
| `ogImage`  | `boolean`  | `true`                | Generate a 1200×630 OGP card PNG (`<route>/ogp.png`) for each deck during production builds using `takumi-js`.                                 |

## Frontmatter options

Place YAML frontmatter at the top of a deck Markdown file. Unknown keys are ignored by the viewer and preserved in `PresenitDeck.frontmatter`.

| Key                       | Type                           | Default                                      | Description                                                                               |
| ------------------------- | ------------------------------ | -------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `title`                   | `string`                       | `""`                                         | Deck `<title>` and OGP title. Falls back to `AyaExpTech Presen'it! — <route>` when empty. |
| `description`             | `string`                       | `""`                                         | Used for `<meta name="description">`, `og:description`, and the OGP card subtitle.        |
| `theme`                   | `"light" \| "dark"`            | `"light"`                                    | Base slide and viewer chrome theme.                                                       |
| `hue`                     | `number`                       | `210`                                        | Accent hue angle in degrees (normalized modulo 360).                                      |
| `width`                   | `number`                       | `1920`                                       | Logical slide canvas width in pixels (`> 0`).                                             |
| `height`                  | `number`                       | `1080`                                       | Logical slide canvas height in pixels (`> 0`).                                            |
| `fontSize`                | `number`                       | `32`                                         | Base slide font size in pixels (`> 0`).                                                   |
| `fontFamily.sans`         | `string \| string[]`           | `'"M PLUS 1", system-ui, sans-serif'`        | Sans-serif font stack for slides and OGP cards.                                           |
| `fontFamily.mono`         | `string \| string[]`           | `'"M PLUS 1 Code", ui-monospace, monospace'` | Monospace font stack for code, counters, and OGP cards.                                   |
| `pageTransition.type`     | `"none" \| "fade" \| "scroll"` | `"fade"`                                     | Transition style when moving between slides.                                              |
| `pageTransition.duration` | `number`                       | `0.2`                                        | Slide transition duration in seconds (`>= 0`).                                            |
| `animation.duration`      | `number`                       | `0.3`                                        | Fragment reveal fade duration in seconds (`>= 0`).                                        |
| `rawHTML`                 | `boolean`                      | `false`                                      | Allow raw HTML inside Markdown slides.                                                    |
| `break`                   | `"soft" \| "hard"`             | `"soft"`                                     | `"soft"` turns single newlines into `<br>`; `"hard"` follows standard CommonMark.         |
| `footer`                  | `string`                       | `""`                                         | Text shown in the bottom-left footer of every slide.                                      |

## Directives & speaker notes

Directives use standard HTML comments so decks remain valid Markdown everywhere. Directives inside fenced code blocks are left untouched.

| Syntax                              | Purpose                                                                                                         |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `<!-- presen-it! slide-break -->`   | Start a new slide. Supports optional `center-x` and `center-y` booleans. A leading comment configures slide 1.  |
| `<!-- presen-it! column-break -->`  | Start a new column on the current slide (up to 3 recommended; warns on 4+). Supports `center-x` and `center-y`. |
| `<!-- presen-it! reveal (at=1) -->` | Assign a non-negative reveal step (`at=N`). Sticky across following blocks and columns until changed.           |
| `<!-- speaker note text -->`        | Any trailing non-directive HTML comment at the end of a slide's last column becomes speaker notes.              |

Pass boolean and numeric arguments inside parentheses joined by `&`, for example:

```md
<!-- presen-it! slide-break (center-x=true&center-y=true) -->
```

A leading `## Heading` before any column content or `column-break` is promoted to the slide header.

## Rich content

- **Syntax highlighting**: fenced code blocks are highlighted with Shiki using `github-light` / `github-dark` to match the deck `theme`.
- **GitHub alerts**: blockquotes starting with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, or `[!CAUTION]` render as semantic `<aside>` callouts.
- **GFM tables**: aligned tables (`:---`, `:---:`, `---:`) preserve column alignment and responsive overflow handling.
- **KaTeX math**: inline `$...$` and display `$$...$$` expressions render with KaTeX `0.18.1` (CSS is inlined automatically for decks containing math; MathML is hidden during print/PDF export to prevent double-rendering).
- **Mermaid v13**: fenced `mermaid` blocks render at build time using official `mermaid` v13 with the `base` theme derived from your slide's `theme` and `hue`.
    - Use Mermaid frontmatter to switch layout engines (such as `elk` via `@mermaid-js/layout-elk`) instead of the default `dagre`.
    - TeX math inside diagram labels (`$$...$$`) is supported via `@mermaid-js/plugin-math`.

````md
```mermaid
---
config:
  layout: elk
---
flowchart LR
  A["Input $$x$$"] --> B["Transform $$f(x)$$"]
  B --> C[Output]
```
````

## Dedicated OGP cards (no Chrome required)

When `ogImage` is `true` (the default), production builds generate a dedicated 1200×630 PNG card for every deck using [`takumi-js`](https://github.com/kane50613/takumi). There is no Chrome, Chromium, or Puppeteer dependency.

- Colors are derived directly from each deck's `theme` and `hue`.
- Fonts are fetched and cached locally with automatic `Noto Sans JP` fallback when titles or descriptions contain CJK characters.
- If a deck requires CJK glyphs while offline with no cached font, the plugin logs a warning and skips only that image instead of failing the build.

## Deck index (`virtual:presenit/decks`)

Import deck metadata from `virtual:presenit/decks` or the typed subpath `@ayaexptech/presen-it/decks` to build your own index page:

```ts
import { decks } from "@ayaexptech/presen-it/decks";

for (const deck of decks) {
    console.log(deck.title, deck.url, deck.slideCount);
}
```

Each entry implements `PresenitDeck`:

- `url`: viewer URL including Vite `base` (ends with `/`)
- `route`: unique route path without `base` (for example `/slides/intro/`)
- `source`: Markdown file path relative to Vite root
- `title`: resolved viewer title
- `description`: frontmatter description (`""` when unset)
- `slideCount`: number of slides
- `theme`: `"light" | "dark"`
- `hue`: normalized hue (`0–359`)
- `width`, `height`: slide canvas dimensions in pixels
- `frontmatter`: raw JSON-compatible YAML mapping including custom keys

## Viewer shortcuts & presenter view

Open any deck with `?presenter` appended to its URL (or press `P`) to launch the synced presenter view with current slide, next slide/step preview, speaker notes, and an elapsed timer. Both tabs stay synchronized over `BroadcastChannel`.

| Key                                        | Action                                       |
| ------------------------------------------ | -------------------------------------------- |
| `ArrowRight`, `Space`, `Enter`, `PageDown` | Next reveal step or slide                    |
| `ArrowLeft`, `PageUp`                      | Previous reveal step or slide                |
| `Home` / `End`                             | Jump to first or last slide                  |
| `O`                                        | Toggle slide overview grid                   |
| `P`                                        | Open presenter view (`?presenter`)           |
| `F`                                        | Toggle fullscreen                            |
| `L`                                        | Toggle laser pointer                         |
| `B`, `.`                                   | Toggle blackout screen                       |
| `T`                                        | Pause / resume timer (presenter view)        |
| `R`                                        | Reset timer (presenter view)                 |
| `Esc`                                      | Close active dialog, blackout, or focus ring |

Use your browser's print dialog (or the toolbar's **Save as PDF** action) to export a deck to PDF at its configured aspect ratio.

## License

Copyright (c) 2026- Ayasaka-Koto (AyaExpTech). Released under the [MIT License](LICENSE).
