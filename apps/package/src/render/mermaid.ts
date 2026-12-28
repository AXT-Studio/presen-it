import elkLayouts from "@mermaid-js/layout-elk";
import { math } from "@mermaid-js/plugin-math";
import { createMermaid, type Mermaid } from "mermaid";
import { buildSlidePalette, normalizeHueAngle, oklchToHex } from "../color.ts";
import type { Diagnostic, ThemeName } from "../types.ts";
import { DEFAULT_CONFIG } from "../types.ts";

export type MermaidRenderOptions = {
    theme: ThemeName;
    hue?: number;
    fontFamily?: string;
    fontSize?: number;
    /** Explicit SVG id; when omitted, a deterministic hash-based id is generated. */
    id?: string;
    /** Optional sequence index used to keep ids unique across identical diagrams. */
    index?: number;
    /** Optional diagnostic sink notified on invalid syntax or render failure. */
    diagnostics?: Diagnostic[];
};

const DEFAULT_MERMAID_FONT_SIZE = 16;

let mermaidPromise: Promise<Mermaid> | null = null;

function getMermaid(): Promise<Mermaid> {
    if (!mermaidPromise) {
        mermaidPromise = (async () => {
            const instance = createMermaid();
            await instance.registerPlugins([elkLayouts, math]);
            return instance;
        })().catch((error: unknown) => {
            mermaidPromise = null;
            throw error;
        });
    }
    return mermaidPromise;
}

function fnv1aHex(input: string): string {
    let hash = 0x811c9dc5;
    for (let i = 0; i < input.length; i += 1) {
        hash ^= input.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(16).padStart(8, "0");
}

function makeDeterministicId(code: string, theme: ThemeName, hue: number, index?: number): string {
    const hash = fnv1aHex(`${theme}:${hue}:${code}`);
    return index === undefined ? `presenit-mermaid-${hash}` : `presenit-mermaid-${hash}-${index}`;
}

/**
 * Build a cohesive literal-hex `themeVariables` palette matching the slide's
 * `(theme, hue)` colors. Never emits raw `oklch()` or `var()` strings.
 */
export function buildMermaidThemeVariables(
    theme: ThemeName,
    rawHue: number,
    fontFamily: string = DEFAULT_CONFIG.fontFamily.sans,
): Record<string, string> {
    const hue = normalizeHueAngle(rawHue);
    const palette = buildSlidePalette(theme, hue);
    const isDark = theme === "dark";

    const secondaryBkg = isDark ? oklchToHex(0.28, 0.025, hue) : oklchToHex(0.935, 0.02, hue);
    const tertiaryBkg = isDark ? oklchToHex(0.22, 0.015, hue) : oklchToHex(0.965, 0.012, hue);
    const accentMuted = isDark ? oklchToHex(0.58, 0.09, hue) : oklchToHex(0.62, 0.1, hue);
    const scale1 = isDark ? oklchToHex(0.32, 0.06, hue + 35) : oklchToHex(0.92, 0.05, hue + 35);
    const scale2 = isDark ? oklchToHex(0.32, 0.06, hue + 120) : oklchToHex(0.92, 0.05, hue + 120);
    const scale3 = isDark ? oklchToHex(0.32, 0.06, hue - 45) : oklchToHex(0.92, 0.05, hue - 45);
    const critBkg = isDark ? oklchToHex(0.36, 0.11, 25) : oklchToHex(0.93, 0.05, 25);
    const critBorder = isDark ? oklchToHex(0.7, 0.16, 25) : oklchToHex(0.56, 0.18, 25);
    const onAccent = isDark ? oklchToHex(0.16, 0.02, hue) : oklchToHex(0.99, 0.005, hue);

    return {
        fontFamily,
        background: palette.slideBg,
        primaryColor: palette.accentSoft,
        primaryTextColor: palette.text,
        primaryBorderColor: palette.accent,
        secondaryColor: secondaryBkg,
        secondaryTextColor: palette.text,
        secondaryBorderColor: palette.border,
        tertiaryColor: tertiaryBkg,
        tertiaryTextColor: palette.text,
        tertiaryBorderColor: palette.border,
        mainBkg: palette.surface,
        nodeBorder: palette.accent,
        nodeTextColor: palette.text,
        textColor: palette.text,
        titleColor: palette.text,
        lineColor: palette.textMuted,
        arrowheadColor: palette.textMuted,
        edgeLabelBackground: palette.slideBg,
        clusterBkg: tertiaryBkg,
        clusterBorder: palette.border,
        // Sequence diagrams
        actorBkg: palette.surface,
        actorBorder: palette.accent,
        actorTextColor: palette.text,
        actorLineColor: palette.border,
        signalColor: palette.textMuted,
        signalTextColor: palette.text,
        labelBoxBkgColor: palette.surface,
        labelBoxBorderColor: palette.border,
        labelTextColor: palette.text,
        loopTextColor: palette.textMuted,
        noteBkgColor: palette.accentSoft,
        noteBorderColor: palette.accent,
        noteTextColor: palette.text,
        activationBkgColor: palette.accentSoft,
        activationBorderColor: palette.accent,
        sequenceNumberColor: onAccent,
        // State / Class / ER / Gantt
        sectionBkgColor: tertiaryBkg,
        altSectionBkgColor: palette.slideBg,
        sectionBkgColor2: secondaryBkg,
        taskBkgColor: palette.accentSoft,
        taskBorderColor: palette.accent,
        taskTextColor: palette.text,
        taskTextLightColor: onAccent,
        taskTextDarkColor: palette.text,
        taskTextOutsideColor: palette.text,
        gridColor: palette.border,
        doneTaskBkgColor: palette.surface,
        doneTaskBorderColor: palette.border,
        activeTaskBkgColor: palette.accent,
        activeTaskBorderColor: palette.accentHover,
        critBkgColor: critBkg,
        critBorderColor: critBorder,
        todayLineColor: palette.accent,
        attributeBackgroundColorOdd: palette.slideBg,
        attributeBackgroundColorEven: palette.surface,
        // Categorical / Git / Pie accents
        git0: palette.accent,
        git1: accentMuted,
        git2: palette.textMuted,
        git3: palette.border,
        cScale0: palette.accentSoft,
        cScale1: scale1,
        cScale2: scale2,
        cScale3: scale3,
    };
}

const SVG_OPEN_TAG_RE = /<svg\b[^>]*>/i;
const VIEWBOX_RE = /\bviewBox="[^"]*?\s+[^"]*?\s+([0-9.eE+-]+)\s+([0-9.eE+-]+)"/i;
const STYLE_ATTR_RE = /\bstyle="([^"]*)"/i;
const MAX_WIDTH_DECL_RE = /(^|;)\s*max-width\s*:\s*[^;"]+/gi;

/**
 * Keep Mermaid's `viewBox` and `--_*` CSS custom properties while removing fixed
 * `height` attributes and scaling inline `max-width` proportionally to slide `fontSize`
 * so small diagrams remain legible and large diagrams never overflow a slide.
 */
function makeSvgResponsive(svg: string, slideFontSize: number): string {
    const tagMatch = SVG_OPEN_TAG_RE.exec(svg);
    if (!tagMatch) {
        return svg;
    }

    let tag = tagMatch[0];
    tag = tag.replace(/\sheight="[^"]*"/i, "");

    const viewBoxMatch = VIEWBOX_RE.exec(tag);
    const viewBoxWidth = viewBoxMatch ? Number.parseFloat(viewBoxMatch[1]!) : Number.NaN;
    const scale =
        Number.isFinite(slideFontSize) && slideFontSize > 0
            ? slideFontSize / DEFAULT_MERMAID_FONT_SIZE
            : 2;
    const scaledMaxWidth =
        Number.isFinite(viewBoxWidth) && viewBoxWidth > 0
            ? `min(100%, ${Math.round(viewBoxWidth * scale)}px)`
            : null;

    if (STYLE_ATTR_RE.test(tag)) {
        tag = tag.replace(STYLE_ATTR_RE, (_full, styleValue: string) => {
            const cleaned = styleValue
                .replace(MAX_WIDTH_DECL_RE, "")
                .replace(/^;+|;+$/g, "")
                .trim();
            const next = scaledMaxWidth
                ? cleaned
                    ? `max-width:${scaledMaxWidth};${cleaned}`
                    : `max-width:${scaledMaxWidth}`
                : cleaned;
            return next ? `style="${next}"` : "";
        });
    } else if (scaledMaxWidth) {
        tag = tag.replace(/>$/, ` style="max-width:${scaledMaxWidth}">`);
    }

    return `${svg.slice(0, tagMatch.index)}${tag}${svg.slice(tagMatch.index + tagMatch[0].length)}`;
}

/**
 * Render a Mermaid diagram at build time in Node using Mermaid v13 with ELK layout
 * and MathJax TeX math plugins registered once.
 *
 * Returns the responsive `<svg>` string, or `null` if rendering fails (recording a
 * diagnostic warning when `options.diagnostics` is provided).
 */
export async function renderMermaidDiagram(
    code: string,
    options: MermaidRenderOptions,
): Promise<string | null> {
    const trimmed = code.trim();
    if (!trimmed) {
        return null;
    }

    const hue = normalizeHueAngle(options.hue ?? DEFAULT_CONFIG.hue);
    const fontFamily = options.fontFamily ?? DEFAULT_CONFIG.fontFamily.sans;
    const fontSize = options.fontSize ?? DEFAULT_CONFIG.fontSize;
    const id = options.id ?? makeDeterministicId(trimmed, options.theme, hue, options.index);

    try {
        const mermaid = await getMermaid();
        const themeVariables = buildMermaidThemeVariables(options.theme, hue, fontFamily);
        const result = await mermaid.render(id, trimmed, {
            config: {
                startOnLoad: false,
                theme: "base",
                darkMode: options.theme === "dark",
                fontFamily,
                themeVariables,
            },
        });
        return makeSvgResponsive(result.svg, fontSize);
    } catch (error) {
        const detail = error instanceof Error ? error.message.split("\n")[0] : String(error);
        options.diagnostics?.push({
            severity: "warning",
            message: `Failed to render Mermaid diagram: ${detail}; falling back to code block`,
        });
        return null;
    }
}
