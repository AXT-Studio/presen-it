import { render } from "takumi-js";
import { buildOgpCard, OGP_HEIGHT, OGP_WIDTH } from "./card.ts";
import {
    normalizeHue,
    oklchToHex,
    resolveOgpPalette,
    type OgpPalette,
    type OgpTheme,
} from "./color.ts";
import { hasCjkText, loadOgpFonts } from "./fonts.ts";
import { buildPresenitLogoSvg } from "./logo.ts";

export interface OgpImageInput {
    title: string;
    description?: string;
    hue: number;
    theme: OgpTheme;
    fontFamily: { sans: string; mono: string };
    siteLabel?: string;
}

export interface OgpRenderOptions {
    cacheDir?: string;
    onWarn?: (message: string) => void;
}

export { normalizeHue, oklchToHex, resolveOgpPalette, type OgpPalette, type OgpTheme };
export { buildPresenitLogoSvg, OGP_HEIGHT, OGP_WIDTH };

function formatFontFamilyCss(stack: string[]): string {
    return stack.map((name) => (/\s/.test(name) ? `"${name}"` : name)).join(", ");
}

/**
 * Render a dedicated 1200×630 PNG OGP card using `takumi-js` (zero browser/Chrome dependency).
 * Returns `null` with a warning (instead of throwing) if required CJK fonts cannot be fetched
 * offline or if rendering fails.
 */
export async function generateOgpImage(
    input: OgpImageInput,
    options: OgpRenderOptions = {},
): Promise<Uint8Array | null> {
    const warn = options.onWarn ?? (() => {});
    const title = input.title.trim() || "Presen'it!";
    const description = (input.description ?? "").trim();
    const siteLabel = (input.siteLabel ?? "").trim();
    const palette = resolveOgpPalette(input.theme, input.hue);

    const sansText = `${title}${description}Presen'it!`;
    const monoText = siteLabel;

    const loaded = await loadOgpFonts({
        fontFamily: input.fontFamily,
        sansText,
        monoText,
        cacheDir: options.cacheDir,
        onWarn: warn,
    });

    if (hasCjkText(sansText) && !loaded.hasCjkFont) {
        warn(
            `[presen-it] Skipping OGP image for "${title}": no CJK font could be loaded (offline and not cached).`,
        );
        return null;
    }

    const card = buildOgpCard({
        title,
        description,
        siteLabel,
        palette,
        sansFontFamily: formatFontFamilyCss(loaded.sansStack),
        monoFontFamily: formatFontFamilyCss(loaded.monoStack),
    });

    try {
        const buffer = await render(card, {
            width: OGP_WIDTH,
            height: OGP_HEIGHT,
            format: "png",
            fonts: loaded.fonts,
            fontFamilies: loaded.sansStack,
        });
        return new Uint8Array(buffer);
    } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        warn(`[presen-it] Failed to render OGP image for "${title}": ${reason}`);
        return null;
    }
}
