import type { ThemeName } from "./types.ts";

export type HexPalette = {
    bg: string;
    slideBg: string;
    slideBgTop: string;
    slideBgBottom: string;
    surface: string;
    text: string;
    textMuted: string;
    border: string;
    accent: string;
    accentHover: string;
    accentSoft: string;
    codeBg: string;
    blockquoteBg: string;
};

/** Normalize any hue angle to `[0, 360)`. */
export function normalizeHueAngle(hue: number): number {
    if (!Number.isFinite(hue)) {
        return 210;
    }
    return ((hue % 360) + 360) % 360;
}

function clamp01(value: number): number {
    return value < 0 ? 0 : value > 1 ? 1 : value;
}

function linearToSrgb(channel: number): number {
    const c = clamp01(channel);
    return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
}

function channelToHex(channel: number): string {
    return Math.round(clamp01(channel) * 255)
        .toString(16)
        .padStart(2, "0");
}

/**
 * Convert an OKLCH color (`l` in `[0, 1]`, `c >= 0`, `h` in degrees) to a
 * lowercase sRGB hex string (`#rrggbb`), clipping out-of-gamut channels.
 */
export function oklchToHex(l: number, c: number, h: number): string {
    const rad = (normalizeHueAngle(h) * Math.PI) / 180;
    const a = c * Math.cos(rad);
    const b = c * Math.sin(rad);

    // OKLab -> LMS (non-linear)
    const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = l - 0.0894841775 * a - 1.291485548 * b;

    // Cube to linear LMS
    const l3 = l_ * l_ * l_;
    const m3 = m_ * m_ * m_;
    const s3 = s_ * s_ * s_;

    // Linear LMS -> linear sRGB
    const rLin = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
    const gLin = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
    const bLin = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;

    const r = linearToSrgb(rLin);
    const g = linearToSrgb(gLin);
    const bl = linearToSrgb(bLin);

    return `#${channelToHex(r)}${channelToHex(g)}${channelToHex(bl)}`;
}

/**
 * Derive literal hex colors matching the slide palette defined in `render/theme.ts`.
 * Useful for renderers like Mermaid v13 that require concrete hex/RGB values.
 */
export function buildSlidePalette(theme: ThemeName, rawHue: number): HexPalette {
    const hue = normalizeHueAngle(rawHue);

    if (theme === "light") {
        return {
            bg: oklchToHex(0.97, 0.006, hue),
            slideBg: oklchToHex(0.99, 0.006, hue),
            slideBgTop: oklchToHex(1, 0.004, hue),
            slideBgBottom: oklchToHex(0.955, 0.022, hue),
            surface: oklchToHex(0.955, 0.01, hue),
            text: oklchToHex(0.24, 0.025, hue),
            textMuted: oklchToHex(0.5, 0.03, hue),
            border: oklchToHex(0.88, 0.012, hue),
            accent: oklchToHex(0.52, 0.17, hue),
            accentHover: oklchToHex(0.45, 0.19, hue),
            accentSoft: oklchToHex(0.94, 0.035, hue),
            codeBg: oklchToHex(0.945, 0.012, hue),
            blockquoteBg: oklchToHex(0.965, 0.015, hue),
        };
    }

    return {
        bg: oklchToHex(0.16, 0.008, hue),
        slideBg: oklchToHex(0.2, 0.012, hue),
        slideBgTop: oklchToHex(0.255, 0.02, hue),
        slideBgBottom: oklchToHex(0.16, 0.01, hue),
        surface: oklchToHex(0.25, 0.012, hue),
        text: oklchToHex(0.94, 0.008, hue),
        textMuted: oklchToHex(0.66, 0.012, hue),
        border: oklchToHex(0.34, 0.014, hue),
        accent: oklchToHex(0.74, 0.14, hue),
        accentHover: oklchToHex(0.8, 0.15, hue),
        accentSoft: oklchToHex(0.3, 0.055, hue),
        codeBg: oklchToHex(0.23, 0.01, hue),
        blockquoteBg: oklchToHex(0.22, 0.011, hue),
    };
}
