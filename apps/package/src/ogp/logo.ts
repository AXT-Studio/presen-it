import { normalizeHue, oklchToHex } from "./color.ts";

/**
 * Build the official AyaExpTech Presen'it! SVG logo with `oklch(...)` gradient stops
 * converted to literal sRGB `#rrggbb` presentation attributes for consistent rendering
 * in SVG rasterizers such as Takumi.
 */
export function buildPresenitLogoSvg(hue: number, chroma = 1): string {
    const h = normalizeHue(hue);
    const c = Number.isFinite(chroma) && chroma >= 0 ? chroma : 1;

    const gradStart = oklchToHex(0.78, 0.147 * c, h);
    const gradMid = oklchToHex(0.7, 0.168 * c, h);
    const gradEnd = oklchToHex(0.62, 0.16 * c, h);
    const capStart = oklchToHex(0.771, 0.149 * c, h);
    const capEnd = oklchToHex(0.715, 0.164 * c, h);

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200" width="200" height="200">
    <defs>
        <mask id="cutout">
            <rect x="-100" y="-100" width="200" height="200" fill="white" />
            <g id="mask-icon" fill="black">
                <rect x="-48.5" y="-34" width="97" height="10" rx="5" />
                <path fill-rule="evenodd" d="M -39 -26 H 39 V 13.5 Q 39 20 32.5 20 H -32.5 Q -39 20 -39 13.5 Z M -11.24 -17.58 Q -13.02 -18.50 -13.02 -16.50 L -13.02 11.50 Q -13.02 13.50 -11.24 12.58 L 16.20 -1.58 Q 17.98 -2.50 16.20 -3.42 Z" />
                <path d="M -11 20 L -22 35 M 11 20 L 22 35" fill="none" stroke="black" stroke-width="10" stroke-linecap="round" />
            </g>
        </mask>
        <clipPath id="center-clip">
            <path d="M-65.5 -52.18 Q-64.11 -52.99 -62.5 -52.99 L22.58 -52.99 Q24.19 -52.99 25.58 -52.18 L76.55 -22.76 Q77.94 -21.95 77.94 -20.35 L77.94 43.39 Q77.94 45 76.55 45.8 L65.5 52.18 Q64.11 52.99 62.5 52.99 L-22.58 52.99 Q-24.19 52.99 -25.58 52.18 L-76.55 22.76 Q-77.94 21.95 -77.94 20.35 L-77.94 -43.39 Q-77.94 -45 -76.55 -45.8 Z" />
        </clipPath>
        <linearGradient id="grad-top" gradientUnits="userSpaceOnUse" x1="-53.46" y1="13.14" x2="53.46" y2="-13.14">
            <stop offset="0%" stop-color="${gradStart}" />
            <stop offset="59%" stop-color="${gradMid}" />
            <stop offset="100%" stop-color="${gradEnd}" />
        </linearGradient>
        <linearGradient id="grad-right" gradientUnits="userSpaceOnUse" x1="-13.14" y1="-53.46" x2="13.14" y2="53.46">
            <stop offset="0%" stop-color="${gradStart}" />
            <stop offset="59%" stop-color="${gradMid}" />
            <stop offset="100%" stop-color="${gradEnd}" />
        </linearGradient>
        <linearGradient id="grad-cap-top" gradientUnits="userSpaceOnUse" x1="-54.36" y1="-58.61" x2="77.94" y2="-28.45">
            <stop offset="0%" stop-color="${capStart}" />
            <stop offset="100%" stop-color="${capEnd}" />
        </linearGradient>
    </defs>
    <g mask="url(#cutout)">
        <path d="M-65.5 -52.18 Q-64.11 -52.99 -62.5 -52.99 L22.58 -52.99 Q24.19 -52.99 25.58 -52.18 L76.55 -22.76 Q77.94 -21.95 77.94 -20.35 L77.94 43.39 Q77.94 45 76.55 45.8 L65.5 52.18 Q64.11 52.99 62.5 52.99 L-22.58 52.99 Q-24.19 52.99 -25.58 52.18 L-76.55 22.76 Q-77.94 21.95 -77.94 20.35 L-77.94 -43.39 Q-77.94 -45 -76.55 -45.8 Z" fill="${gradMid}" />
        <g id="half">
            <path id="cap-top" d="M-1.39 -89.2 Q0 -90 1.39 -89.2 L76.55 -45.8 Q77.94 -45 77.94 -43.39 L77.94 -30.05 Q77.94 -28.45 76.55 -29.25 L27.09 -57.81 Q25.7 -58.61 24.09 -58.61 L-52.76 -58.61 Q-54.36 -58.61 -52.97 -59.42 Z" fill="url(#grad-cap-top)" />
            <g clip-path="url(#center-clip)">
                <path id="x-top" d="M-64.11 -52.99 L24.19 -52.99 L1.03 -2.25 Z" fill="url(#grad-top)" />
                <path id="x-right" d="M24.19 -52.99 L77.94 -21.95 L77.94 45 L64.11 52.99 L-1.03 2.25 Z" fill="url(#grad-right)" />
            </g>
        </g>
        <use href="#half" transform="rotate(180)" />
    </g>
</svg>`;
}
