---
title: Presen'it! v3 Architecture
description: Overview of the zero-browser build pipeline from Markdown parsing and ELK diagrams to Takumi OGP emission.
theme: light
hue: 150
footer: Presen'it! v3 Architecture
---

<!-- presen-it! slide-break (center-x=true&center-y=true) -->

# Presen'it! v3 Architecture

One Vite plugin turning Markdown decks into static HTML, synchronized presenter views, and Open Graph PNGs.

<!-- Introduce the high-level pipeline: no headless browser, pure Node build-time rendering. -->

<!-- presen-it! slide-break -->

## System pipeline

```mermaid
---
config:
  layout: elk
---
flowchart LR
    subgraph Source["Authoring"]
        MD["src/slides/**/index.md"]
        Assets["Relative images & videos"]
    end
    subgraph Plugin["@ayaexptech/presen-it"]
        Discover["Route discovery"]
        Parse["parseSlideMarkdown()"]
        Render["renderDeckAsync()"]
        OGP["generateOgpImage()"]
    end
    subgraph Bundle["Output"]
        HTML["<route>/index.html"]
        PNG["<route>/ogp.png"]
        Decks["@ayaexptech/presen-it/decks"]
    end
    MD --> Discover
    Assets --> Render
    Discover --> Parse
    Parse --> Render
    Parse --> OGP
    Discover --> Decks
    Render --> HTML
    OGP --> PNG
```

<!-- Walk left to right through route discovery, parsing, async rich-block rendering, and static asset emission. -->

<!-- presen-it! slide-break -->

## v3 checklist

- [x] Replace `beautiful-mermaid` with `mermaid@13` and `@mermaid-js/layout-elk`
- [x] Support TeX math inside Mermaid labels via `@mermaid-js/plugin-math`
- [x] Replace Puppeteer screenshots with Takumi `1200×630` PNG cards
- [x] Ship blueprint viewer chrome and upgraded presenter console
- [x] Keep full compatibility with v2 Markdown decks and real-talk fixtures

<!-- presen-it! slide-break -->

## Related decks

- Explore rendering features in the [Presen'it! v3 Showcase](../showcase/index.md).
- Inspect CJK fonts, `<ruby>` tags, and scroll transitions in the [Japanese demo](../japanese/index.md).

> [!TIP]
> Relative `.md` links between sibling decks are automatically rewritten to their resolved Vite routes during both `vp dev` and `vp build`.

<!-- Explain how sibling deck links work without hardcoding base paths. -->
