export type OgpTheme = "light" | "dark";

export interface OgpPalette {
    hue: number;
    theme: OgpTheme;
    canvas: string;
    surface: string;
    surfaceAlt: string;
    border: string;
    borderStrong: string;
    crosshair: string;
    gridDot: string;
    ink: string;
    inkMuted: string;
    accent: string;
    accentSoft: string;
    accentBorder: string;
}

/** Normalize any hue angle into `[0, 360)`. Non-finite values fall back to `210`. */
export function normalizeHue(hue: number): number {
    if (!Number.isFinite(hue)) {
        return 210;
    }
    return ((hue % 360) + 360) % 360;
}

function clamp01(value: number): number {
    if (value <= 0) return 0;
    if (value >= 1) return 1;
    return value;
}

function linearToSrgb(channel: number): number {
    const c = clamp01(channel);
    return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
}

function toHexByte(value: number): string {
    return Math.round(clamp01(value) * 255)
        .toString(16)
        .padStart(2, "0");
}

/** Convert OKLCH (`l` in `[0,1]`, `c >= 0`, `hDeg` in degrees) to an sRGB `#rrggbb` hex string. */
export function oklchToHex(l: number, c: number, hDeg: number): string {
    const hRad = (normalizeHue(hDeg) * Math.PI) / 180;
    const a = c * Math.cos(hRad);
    const b = c * Math.sin(hRad);

    const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = l - 0.0894841775 * a - 1.291485548 * b;

    const l3 = l_ * l_ * l_;
    const m3 = m_ * m_ * m_;
    const s3 = s_ * s_ * s_;

    const rLin = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
    const gLin = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
    const bLin = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;

    const r = linearToSrgb(rLin);
    const g = linearToSrgb(gLin);
    const bOut = linearToSrgb(bLin);

    return `#${toHexByte(r)}${toHexByte(g)}${toHexByte(bOut)}`;
}

function hexWithAlpha(hex: string, alpha: number): string {
    return `${hex}${toHexByte(alpha)}`;
}

/** Resolve the Swiss-grid blueprint palette for a given `theme` and `hue`. */
export function resolveOgpPalette(theme: OgpTheme, hue: number): OgpPalette {
    const h = normalizeHue(hue);

    if (theme === "dark") {
        const accent = oklchToHex(0.76, 0.13, h);
        return {
            hue: h,
            theme,
            canvas: "#0a0a0a",
            surface: "#111111",
            surfaceAlt: "#191919",
            border: "#27272a",
            borderStrong: "#3f3f46",
            crosshair: "#52525b",
            gridDot: "rgba(255, 255, 255, 0.055)",
            ink: "#f4f4f5",
            inkMuted: "#a1a1aa",
            accent,
            accentSoft: hexWithAlpha(accent, 0.1),
            accentBorder: hexWithAlpha(accent, 0.34),
        };
    }

    const accent = oklchToHex(0.5, 0.16, h);
    return {
        hue: h,
        theme,
        canvas: "#fafafa",
        surface: "#ffffff",
        surfaceAlt: "#f2f2f2",
        border: "#e4e4e7",
        borderStrong: "#d4d4d8",
        crosshair: "#a1a1aa",
        gridDot: "rgba(24, 24, 27, 0.065)",
        ink: "#18181b",
        inkMuted: "#52525b",
        accent,
        accentSoft: hexWithAlpha(accent, 0.08),
        accentBorder: hexWithAlpha(accent, 0.32),
    };
}
