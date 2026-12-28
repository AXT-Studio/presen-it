import { OGP_HEIGHT, OGP_WIDTH } from "../ogp/index.ts";

/** File name of the generated OGP image, placed next to each deck's `index.html`. */
export const OG_IMAGE_FILE = "ogp.png";
/** Pixel width of the generated OGP card. */
export const OG_IMAGE_WIDTH = OGP_WIDTH;
/** Pixel height of the generated OGP card. */
export const OG_IMAGE_HEIGHT = OGP_HEIGHT;

const ABSOLUTE_URL = /^[a-z][a-z\d+.-]*:/i;

/** Throws unless `siteUrl` is an absolute http(s) URL. */
export function validateSiteUrl(siteUrl: string): void {
    let url: URL;
    try {
        url = new URL(siteUrl);
    } catch {
        throw new Error(
            `[presenit] siteUrl must be an absolute URL, got ${JSON.stringify(siteUrl)}`,
        );
    }
    if (url.protocol !== "http:" && url.protocol !== "https:")
        throw new Error(
            `[presenit] siteUrl must be an http(s) URL, got ${JSON.stringify(siteUrl)}`,
        );
}

/**
 * Absolute public URL of `file` (relative to the build output root, such as
 * `slides/example/ogp.png`), or `undefined` when neither `base` nor `siteUrl` gives an origin.
 * `siteUrl` is the origin for an absolute-path `base`, and the URL of the output root for
 * a relative `base` (`./` or empty).
 */
export function publicURL(
    base: string,
    siteUrl: string | undefined,
    file: string,
): string | undefined {
    if (ABSOLUTE_URL.test(base)) return new URL(file, base).href;
    if (!siteUrl) return undefined;
    if (base.startsWith("/")) return new URL(base + file, siteUrl).href;
    return new URL(file, siteUrl.endsWith("/") ? siteUrl : siteUrl + "/").href;
}

/** Extracts the hostname (with port if non-default) from an absolute URL, if valid. */
export function siteLabelFromUrl(url: string | undefined): string | undefined {
    if (!url) return undefined;
    try {
        return new URL(url).host || undefined;
    } catch {
        return undefined;
    }
}

const escapeAttribute = (value: string): string =>
    value.replace(
        /[&<>"']/g,
        (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
    );

export interface OgMetaInput {
    title: string;
    description: string;
    /** Absolute URL of the page, when known. */
    url?: string;
    /** The generated OGP card image, when present. */
    image?: { url: string; width: number; height: number };
}

/** The `<meta>` tags for search engines and link previews. */
export function ogMeta(input: OgMetaInput): string {
    const meta = (attribute: "name" | "property", key: string, content: string | number) =>
        `<meta ${attribute}="${key}" content="${escapeAttribute(String(content))}">`;
    const tags = [
        meta("property", "og:type", "website"),
        meta("property", "og:title", input.title),
    ];
    if (input.description)
        tags.push(
            meta("name", "description", input.description),
            meta("property", "og:description", input.description),
        );
    if (input.url) tags.push(meta("property", "og:url", input.url));
    if (input.image)
        tags.push(
            meta("property", "og:image", input.image.url),
            meta("property", "og:image:width", input.image.width),
            meta("property", "og:image:height", input.image.height),
            meta("property", "og:image:type", "image/png"),
            meta("property", "og:image:alt", input.title),
        );
    tags.push(meta("name", "twitter:card", input.image ? "summary_large_image" : "summary"));
    if (input.image) tags.push(meta("name", "twitter:image", input.image.url));
    return tags.join("");
}

/** Removes the image tags written by {@link ogMeta}, for a deck whose image was omitted. */
export function withoutOgImage(html: string): string {
    return html
        .replace(/<meta property="og:image(?::[a-z]+)?" content="[^"]*">/g, "")
        .replace(/<meta name="twitter:image" content="[^"]*">/g, "")
        .replace(
            '<meta name="twitter:card" content="summary_large_image">',
            '<meta name="twitter:card" content="summary">',
        );
}
