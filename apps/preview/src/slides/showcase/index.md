---
title: Presen'it! v3 Showcase
description: Dark blueprint tour of multi-column reveals, aligned tables, Mermaid v13 layouts and math, KaTeX, Shiki, alerts, and speaker notes.
theme: dark
hue: 210
width: 1920
height: 1080
footer: Presen'it! v3 Showcase
---

<!-- presen-it! slide-break (center-x=true&center-y=true) -->

# Presen'it! v3 Showcase

Markdown slides with Mermaid v13, ELK layout, TeX math, Shiki highlighting, and Takumi Open Graph cards.

<!-- Welcome the audience and mention they can press P to open the presenter console with speaker notes and a live timer. -->

<!-- presen-it! slide-break -->

## Multi-column reveal steps

<!-- presen-it! reveal (at=1) -->

### Authoring

- Plain Markdown with YAML frontmatter
- Sticky `reveal` steps across columns
- Inline HTML disabled by default

<!-- presen-it! column-break -->

<!-- presen-it! reveal (at=2) -->

### Rendering

- Zero-browser Mermaid v13 SVGs
- KaTeX display and inline formulas
- Shiki syntax highlighting

<!-- presen-it! column-break -->

<!-- presen-it! reveal (at=3) -->

### Delivery

- Auto-scaling blueprint viewer
- Synchronized presenter console
- Static 1200×630 `ogp.png` cards

<!-- Advance through each column one step at a time using Space or ArrowRight. Point out how the reveal counter tracks steps 1 through 3. -->

<!-- presen-it! slide-break -->

## Table alignment

All four GFM column alignment modes render with explicit CSS alignment:

| Default     | Left                 | Center |  Right |
| ----------- | :------------------- | :----: | -----: |
| Parser      | `unified` + `remark` |  AST   |  12 ms |
| Diagrams    | `mermaid@13`         |  SVG   |  48 ms |
| Code blocks | `shiki`              |  HTML  |  22 ms |
| Open Graph  | `takumi-js`          |  PNG   | 180 ms |

<!-- Highlight that Default, Left, Center, and Right columns are each distinct, and numeric durations align cleanly on the right edge. -->

<!-- presen-it! slide-break -->

## Mermaid v13 default flowchart

Standard `dagre` layout automatically inherits the deck hue (`210`) and dark theme tokens:

```mermaid
flowchart LR
    MD["Markdown source"] --> Parse["parseSlideMarkdown()"]
    Parse --> Render["renderDeckAsync()"]
    Render --> HTML["Slide HTML"]
    Render --> OGP["ogp.png (1200×630)"]
```

<!-- Note that Mermaid renders entirely in Node at build time without launching headless Chrome. -->

<!-- presen-it! slide-break -->

## Mermaid v13 with ELK layout

Complex multi-stage pipelines use `@mermaid-js/layout-elk` via code block YAML frontmatter:

```mermaid
---
config:
  layout: elk
---
flowchart LR
    subgraph Input["Input"]
        A["index.md"]
        B["vite.config.ts"]
    end
    subgraph Core["Build pipeline"]
        C["Frontmatter & Directives"]
        D["Rich Blocks"]
        E["Takumi OGP"]
    end
    subgraph Output["Static dist/"]
        F["deck/index.html"]
        G["deck/ogp.png"]
        H["virtual:presenit/decks"]
    end
    A --> C
    B --> C
    C --> D
    C --> E
    C --> H
    D --> F
    E --> G
```

<!-- ELK handles subgraph spacing and crossing minimization cleanly for architecture diagrams. -->

<!-- presen-it! slide-break -->

## Mermaid v13 with TeX math

Inline `$$...$$` expressions inside Mermaid labels compile directly to standalone SVG glyph paths:

```mermaid
flowchart LR
    Mass["$$E = mc^2$$"] --> Sum["$$\sum_{i=1}^n x_i$$"]
    Sum --> Output["Normalized score"]
```

<!-- presen-it! slide-break -->

## KaTeX math and Shiki code

<!-- presen-it! column-break -->

### KaTeX expressions

Inline math such as $f(x) = \alpha x + \beta$ aligns with body text.

$$
\mathrm{softmax}(z_i) = \frac{e^{z_i}}{\sum_{j=1}^{K} e^{z_j}}
$$

<!-- presen-it! column-break -->

### Vite configuration

```ts
import presenit from "@ayaexptech/presen-it";
import { defineConfig } from "vite-plus";

export default defineConfig({
    base: "./",
    plugins: [
        presenit({
            includes: ["src/slides/**/index.md"],
            root: "src/slides",
        }),
    ],
});
```

<!-- Shiki uses github-dark automatically when theme is dark. -->

<!-- presen-it! slide-break -->

## GitHub alerts

> [!NOTE]
> Decks discovered by `presenit()` automatically expose metadata through `@ayaexptech/presen-it/decks`.

> [!TIP]
> Press `O` for the slide overview grid, `L` for the laser pointer, and `?` to inspect every keyboard shortcut.

> [!WARNING]
> Leave `rawHTML: false` unless the Markdown source is trusted and requires inline HTML elements such as `<ruby>`.

<!-- Wrap up the showcase and invite attendees to inspect the Japanese and Architecture decks next. -->
