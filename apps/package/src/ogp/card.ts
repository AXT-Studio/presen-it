import type { ContainerNode, Node } from "takumi-js";
import type { OgpPalette } from "./color.ts";
import { buildPresenitLogoSvg } from "./logo.ts";

export interface OgpCardContent {
    title: string;
    description: string;
    siteLabel: string;
    palette: OgpPalette;
    sansFontFamily: string;
    monoFontFamily: string;
}

export const OGP_WIDTH = 1200;
export const OGP_HEIGHT = 630;
export const OGP_MARGIN = 48;

interface TitleMetrics {
    fontSize: number;
    lineHeight: number;
    letterSpacing: number;
}

/** Estimate display width where full-width CJK characters count wider than Latin glyphs. */
function estimateDisplayLength(text: string): number {
    let total = 0;
    for (const ch of text) {
        const cp = ch.codePointAt(0) ?? 0;
        total += cp > 0x2e80 ? 1.95 : 1;
    }
    return total;
}

function computeTitleMetrics(title: string): TitleMetrics {
    const length = estimateDisplayLength(title);
    if (length <= 16) {
        return { fontSize: 64, lineHeight: 1.12, letterSpacing: -1.6 };
    }
    if (length <= 28) {
        return { fontSize: 50, lineHeight: 1.18, letterSpacing: -1.0 };
    }
    if (length <= 46) {
        return { fontSize: 42, lineHeight: 1.24, letterSpacing: -0.6 };
    }
    return { fontSize: 36, lineHeight: 1.28, letterSpacing: -0.3 };
}

function cornerCrosshair(
    position: { top?: number; bottom?: number; left?: number; right?: number },
    color: string,
): ContainerNode {
    const size = 13;
    const half = 6;
    return {
        type: "container",
        style: {
            position: "absolute",
            width: size,
            height: size,
            top: position.top,
            bottom: position.bottom,
            left: position.left,
            right: position.right,
        },
        children: [
            {
                type: "container",
                style: {
                    position: "absolute",
                    left: 0,
                    top: half,
                    width: size,
                    height: 1,
                    backgroundColor: color,
                },
                children: [],
            },
            {
                type: "container",
                style: {
                    position: "absolute",
                    top: 0,
                    left: half,
                    width: 1,
                    height: size,
                    backgroundColor: color,
                },
                children: [],
            },
        ],
    };
}

function slideWireframe(palette: OgpPalette): ContainerNode {
    const barColor = palette.theme === "dark" ? "#3f3f46" : "#d4d4d8";
    const softBarColor = palette.theme === "dark" ? "#27272a" : "#e4e4e7";

    return {
        type: "container",
        style: {
            width: 248,
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "stretch",
        },
        children: [
            // Miniature slide blueprint frame
            {
                type: "container",
                style: {
                    width: 248,
                    height: 140,
                    border: `1px solid ${palette.accentBorder}`,
                    backgroundColor: palette.accentSoft,
                    display: "flex",
                    flexDirection: "column",
                    padding: 16,
                    gap: 10,
                },
                children: [
                    // Slide header line
                    {
                        type: "container",
                        style: {
                            display: "flex",
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                        },
                        children: [
                            {
                                type: "container",
                                style: {
                                    width: 120,
                                    height: 8,
                                    backgroundColor: palette.accent,
                                    borderRadius: 1,
                                },
                                children: [],
                            },
                            {
                                type: "container",
                                style: {
                                    width: 24,
                                    height: 6,
                                    backgroundColor: palette.accentBorder,
                                    borderRadius: 1,
                                },
                                children: [],
                            },
                        ],
                    },
                    // Inner hairline rule
                    {
                        type: "container",
                        style: {
                            width: "100%",
                            height: 1,
                            backgroundColor: palette.accentBorder,
                        },
                        children: [],
                    },
                    // Two-column miniature slide body
                    {
                        type: "container",
                        style: {
                            flex: 1,
                            display: "flex",
                            flexDirection: "row",
                            gap: 12,
                            paddingTop: 2,
                        },
                        children: [
                            // Left text bars
                            {
                                type: "container",
                                style: {
                                    flex: 1,
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "center",
                                    gap: 7,
                                },
                                children: [
                                    {
                                        type: "container",
                                        style: {
                                            width: "92%",
                                            height: 5,
                                            backgroundColor: barColor,
                                            borderRadius: 1,
                                        },
                                        children: [],
                                    },
                                    {
                                        type: "container",
                                        style: {
                                            width: "76%",
                                            height: 5,
                                            backgroundColor: barColor,
                                            borderRadius: 1,
                                        },
                                        children: [],
                                    },
                                    {
                                        type: "container",
                                        style: {
                                            width: "84%",
                                            height: 5,
                                            backgroundColor: softBarColor,
                                            borderRadius: 1,
                                        },
                                        children: [],
                                    },
                                    {
                                        type: "container",
                                        style: {
                                            width: "58%",
                                            height: 5,
                                            backgroundColor: softBarColor,
                                            borderRadius: 1,
                                        },
                                        children: [],
                                    },
                                ],
                            },
                            // Right miniature diagram box
                            {
                                type: "container",
                                style: {
                                    width: 82,
                                    height: "100%",
                                    border: `1px solid ${palette.accentBorder}`,
                                    backgroundColor: palette.surface,
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: 8,
                                    padding: 8,
                                },
                                children: [
                                    {
                                        type: "container",
                                        style: {
                                            width: 48,
                                            height: 14,
                                            border: `1px solid ${palette.accent}`,
                                            backgroundColor: palette.accentSoft,
                                            borderRadius: 2,
                                        },
                                        children: [],
                                    },
                                    {
                                        type: "container",
                                        style: {
                                            width: 1,
                                            height: 8,
                                            backgroundColor: palette.accent,
                                        },
                                        children: [],
                                    },
                                    {
                                        type: "container",
                                        style: {
                                            width: 48,
                                            height: 14,
                                            border: `1px solid ${palette.borderStrong}`,
                                            borderRadius: 2,
                                        },
                                        children: [],
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
        ],
    };
}

/** Build the plain Takumi node tree for a 1200×630 Swiss-grid blueprint OGP card. */
export function buildOgpCard(content: OgpCardContent): ContainerNode {
    const { title, description, siteLabel, palette, sansFontFamily, monoFontFamily } = content;
    const titleMetrics = computeTitleMetrics(title);
    const trimmedSiteLabel = siteLabel.trim();

    const mainChildren: Node[] = [
        {
            type: "text",
            text: title,
            style: {
                fontFamily: sansFontFamily,
                fontSize: titleMetrics.fontSize,
                fontWeight: 700,
                lineHeight: titleMetrics.lineHeight,
                letterSpacing: titleMetrics.letterSpacing,
                color: palette.ink,
                lineClamp: 3,
                textOverflow: "ellipsis",
            },
        },
        {
            type: "container",
            style: {
                width: 40,
                height: 2,
                backgroundColor: palette.accent,
            },
            children: [],
        },
    ];

    if (description.trim().length > 0) {
        mainChildren.push({
            type: "text",
            text: description.trim(),
            style: {
                fontFamily: sansFontFamily,
                fontSize: 22,
                fontWeight: 400,
                lineHeight: 1.48,
                color: palette.inkMuted,
                lineClamp: 2,
                textOverflow: "ellipsis",
            },
        });
    }

    const logoSrc = `data:image/svg+xml;base64,${Buffer.from(buildPresenitLogoSvg(palette.hue), "utf8").toString("base64")}`;

    const frameChildren: Node[] = [
        // Subtle hairline top accent edge aligned with the brand mark
        {
            type: "container",
            style: {
                position: "absolute",
                top: -1,
                left: 40,
                width: 96,
                height: 2,
                backgroundColor: palette.accent,
            },
            children: [],
        },
        // Top bar
        {
            type: "container",
            style: {
                height: 56,
                flexShrink: 0,
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "flex-start",
                paddingLeft: 40,
                paddingRight: 40,
                borderBottom: `1px solid ${palette.border}`,
            },
            children: [
                {
                    type: "container",
                    style: {
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 12,
                    },
                    children: [
                        {
                            type: "image",
                            src: logoSrc,
                            width: 28,
                            height: 28,
                            style: {
                                width: 28,
                                height: 28,
                                flexShrink: 0,
                            },
                        },
                        {
                            type: "text",
                            text: "Presen'it!",
                            style: {
                                fontFamily: sansFontFamily,
                                fontSize: 16,
                                fontWeight: 600,
                                letterSpacing: -0.2,
                                color: palette.ink,
                            },
                        },
                    ],
                },
            ],
        },
        // Main content area (safe zone x: 88..1112, y: 104..530)
        {
            type: "container",
            style: {
                flex: 1,
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 44,
                paddingLeft: 40,
                paddingRight: 40,
                paddingTop: 28,
                paddingBottom: 28,
            },
            children: [
                {
                    type: "container",
                    style: {
                        flex: 1,
                        minWidth: 0,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        gap: 22,
                    },
                    children: mainChildren,
                },
                slideWireframe(palette),
            ],
        },
    ];

    if (trimmedSiteLabel.length > 0) {
        frameChildren.push({
            type: "container",
            style: {
                height: 52,
                flexShrink: 0,
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "flex-end",
                paddingLeft: 40,
                paddingRight: 40,
                borderTop: `1px solid ${palette.border}`,
            },
            children: [
                {
                    type: "text",
                    text: trimmedSiteLabel,
                    style: {
                        fontFamily: monoFontFamily,
                        fontSize: 13,
                        fontWeight: 500,
                        color: palette.inkMuted,
                    },
                },
            ],
        });
    }

    frameChildren.push(
        // Corner blueprint crosshair markers (+)
        cornerCrosshair({ top: -7, left: -7 }, palette.crosshair),
        cornerCrosshair({ top: -7, right: -7 }, palette.crosshair),
        cornerCrosshair({ bottom: -7, left: -7 }, palette.crosshair),
        cornerCrosshair({ bottom: -7, right: -7 }, palette.crosshair),
    );

    return {
        type: "container",
        style: {
            position: "relative",
            width: OGP_WIDTH,
            height: OGP_HEIGHT,
            display: "flex",
            padding: OGP_MARGIN,
            backgroundColor: palette.canvas,
            backgroundImage: `radial-gradient(${palette.gridDot} 1px, transparent 1px)`,
            backgroundSize: "24px 24px",
        },
        children: [
            // Inner bordered Swiss-grid frame (1104 x 534)
            {
                type: "container",
                style: {
                    position: "relative",
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    backgroundColor: palette.surface,
                    border: `1px solid ${palette.border}`,
                },
                children: frameChildren,
            },
        ],
    };
}
