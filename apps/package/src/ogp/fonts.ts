import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { FontLoader } from "takumi-js";
import { googleFonts } from "takumi-js/helpers";

const GENERIC_FONT_KEYWORDS = new Set([
    "system-ui",
    "sans-serif",
    "serif",
    "monospace",
    "ui-sans-serif",
    "ui-monospace",
    "ui-serif",
    "ui-rounded",
    "cursive",
    "fantasy",
    "emoji",
    "math",
    "fangsong",
    "inherit",
    "initial",
    "unset",
    "-apple-system",
    "blinkmacsystemfont",
]);

const CJK_FALLBACK_FAMILY = "Noto Sans JP";
const DEFAULT_SANS_FALLBACK = "Geist";
const DEFAULT_MONO_FALLBACK = "Geist Mono";

const KNOWN_CJK_FAMILIES = new Set([
    "noto sans jp",
    "noto serif jp",
    "m plus 1",
    "m plus 1p",
    "m plus 2",
    "m plus rounded 1c",
    "zen kaku gothic new",
    "zen maru gothic",
    "ibm plex sans jp",
    "biz udpgothic",
    "biz udgothic",
    "biz udpmincho",
    "shippori mincho",
    "sawarabi gothic",
    "kosugi maru",
    "klee one",
    "hiragino sans",
    "yu gothic",
]);

interface CachedHttpEntry {
    status: number;
    contentType: string;
    body: Uint8Array;
}

const memoryHttpCache = new Map<string, CachedHttpEntry>();

export function defaultFontCacheDir(): string {
    return path.join(process.cwd(), "node_modules", ".cache", "presen-it", "ogp-fonts");
}

/** Parse a CSS `font-family` stack into named families, excluding generic keywords. */
export function parseFontFamilies(stack: string): string[] {
    const result: string[] = [];
    const seen = new Set<string>();

    for (const rawPart of stack.split(",")) {
        const cleaned = rawPart.trim().replace(/^["']|["']$/g, "");
        if (!cleaned) continue;
        const lower = cleaned.toLowerCase();
        if (GENERIC_FONT_KEYWORDS.has(lower) || seen.has(lower)) continue;
        seen.add(lower);
        result.push(cleaned);
    }

    return result;
}

/** Return true if `text` contains any non-ASCII code point. */
export function hasNonAscii(text: string): boolean {
    for (const ch of text) {
        const cp = ch.codePointAt(0);
        if (cp !== undefined && cp > 0x7f) {
            return true;
        }
    }
    return false;
}

/**
 * Return true if `text` contains CJK, Japanese Kana, Hangul, or full-width characters.
 * Latin punctuation such as em-dash (`—`, U+2014) or multiplication sign (`×`, U+00D7)
 * is intentionally excluded so English decks do not trigger unnecessary CJK font requirements.
 */
export function hasCjkText(text: string): boolean {
    for (const ch of text) {
        const cp = ch.codePointAt(0);
        if (cp === undefined) continue;
        if (
            (cp >= 0x1100 && cp <= 0x11ff) || // Hangul Jamo
            (cp >= 0x2e80 && cp <= 0x9fff) || // CJK radicals, symbols, Kana, unified ideographs
            (cp >= 0xac00 && cp <= 0xd7af) || // Hangul Syllables
            (cp >= 0xf900 && cp <= 0xfaff) || // CJK Compatibility Ideographs
            (cp >= 0xff00 && cp <= 0xffef) || // Halfwidth & Fullwidth Forms
            (cp >= 0x20000 && cp <= 0x2fa1f) // CJK Extensions B–F & Compatibility Supplement
        ) {
            return true;
        }
    }
    return false;
}

function isKnownCjkFamily(name: string): boolean {
    return KNOWN_CJK_FAMILIES.has(name.toLowerCase());
}

function cacheKeyForUrl(url: string): string {
    return createHash("sha256").update(url).digest("hex");
}

async function readDiskCache(cacheDir: string, key: string): Promise<CachedHttpEntry | null> {
    try {
        const metaRaw = await readFile(path.join(cacheDir, `${key}.json`), "utf8");
        const meta = JSON.parse(metaRaw) as { status: number; contentType: string };
        const body = new Uint8Array(await readFile(path.join(cacheDir, `${key}.bin`)));
        return { status: meta.status, contentType: meta.contentType, body };
    } catch {
        return null;
    }
}

async function writeDiskCache(
    cacheDir: string,
    key: string,
    entry: CachedHttpEntry,
): Promise<void> {
    try {
        await mkdir(cacheDir, { recursive: true });
        await writeFile(path.join(cacheDir, `${key}.bin`), entry.body);
        await writeFile(
            path.join(cacheDir, `${key}.json`),
            JSON.stringify({ status: entry.status, contentType: entry.contentType }),
            "utf8",
        );
    } catch {
        // Disk cache is best-effort (e.g. read-only CI filesystem).
    }
}

function createCachedFetch(cacheDir: string): typeof globalThis.fetch {
    const cachedFetch: typeof globalThis.fetch = async (input, init) => {
        const url =
            typeof input === "string" ? input : input instanceof URL ? input.href : input.url;

        const key = cacheKeyForUrl(url);
        const memHit = memoryHttpCache.get(key);
        if (memHit) {
            return new Response(new Uint8Array(memHit.body), {
                status: memHit.status,
                headers: { "content-type": memHit.contentType },
            });
        }

        const diskHit = await readDiskCache(cacheDir, key);
        if (diskHit) {
            memoryHttpCache.set(key, diskHit);
            return new Response(new Uint8Array(diskHit.body), {
                status: diskHit.status,
                headers: { "content-type": diskHit.contentType },
            });
        }

        const response = await globalThis.fetch(input, init);
        if (response.ok) {
            const body = new Uint8Array(await response.arrayBuffer());
            const contentType = response.headers.get("content-type") ?? "application/octet-stream";
            const entry: CachedHttpEntry = { status: response.status, contentType, body };
            memoryHttpCache.set(key, entry);
            await writeDiskCache(cacheDir, key, entry);
            return new Response(new Uint8Array(body), {
                status: response.status,
                headers: { "content-type": contentType },
            });
        }

        return response;
    };

    return cachedFetch;
}

function uniqueChars(text: string): string {
    return [...new Set(text)].join("");
}

function asciiOnly(text: string): string {
    let out = "";
    for (const ch of text) {
        const cp = ch.codePointAt(0);
        if (cp !== undefined && cp <= 0x7f) {
            out += ch;
        }
    }
    return out;
}

async function resolveFontLoaders(loaders: FontLoader[]): Promise<FontLoader[]> {
    const resolved: FontLoader[] = [];
    for (const loader of loaders) {
        if (typeof loader === "object" && loader !== null && "data" in loader) {
            if (typeof loader.data === "function") {
                const bytes = await loader.data();
                resolved.push({
                    ...loader,
                    data: bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes),
                });
                continue;
            }
        }
        resolved.push(loader);
    }
    return resolved;
}

async function fetchSingleGoogleFont(
    name: string,
    weightCandidates: number[][],
    text: string,
    fetchImpl: typeof globalThis.fetch,
): Promise<FontLoader[]> {
    const textCandidates = [text];
    if (hasNonAscii(text)) {
        const ascii = asciiOnly(text);
        if (ascii.length > 0 && ascii !== text) {
            textCandidates.push(ascii);
        }
    }

    let lastError: unknown;

    for (const subsetText of textCandidates) {
        for (const weights of weightCandidates) {
            try {
                const loaders = await googleFonts({
                    families: [{ name, weight: weights }],
                    text: subsetText,
                    fetch: fetchImpl,
                });
                if (loaders.length > 0) {
                    // Eagerly resolve binary downloads so HTTP 4xx/5xx from fonts.gstatic.com
                    // is isolated to this font family and never aborts Takumi render().
                    return await resolveFontLoaders(loaders);
                }
            } catch (error) {
                lastError = error;
                const message = error instanceof Error ? error.message : String(error);
                // Retry with fewer weights or ASCII subset only on HTTP 400.
                if (!message.includes("HTTP 400")) {
                    throw lastError;
                }
            }
        }
    }

    throw lastError instanceof Error ? lastError : new Error(`Failed to load font "${name}"`);
}

export interface LoadOgpFontsInput {
    fontFamily: { sans: string; mono: string };
    sansText: string;
    monoText: string;
    cacheDir?: string;
    onWarn?: (message: string) => void;
}

export interface LoadedOgpFonts {
    fonts: FontLoader[];
    sansStack: string[];
    monoStack: string[];
    hasCjkFont: boolean;
}

/**
 * Load Google Fonts for the OGP card with in-memory + persistent disk caching.
 * Each family is fetched independently so a local-only or missing font never crashes the build.
 */
export async function loadOgpFonts(input: LoadOgpFontsInput): Promise<LoadedOgpFonts> {
    const cacheDir = input.cacheDir ?? defaultFontCacheDir();
    const cachedFetch = createCachedFetch(cacheDir);
    const warn = input.onWarn ?? (() => {});

    const requestedSans = parseFontFamilies(input.fontFamily.sans);
    const requestedMono = parseFontFamilies(input.fontFamily.mono);

    const needsCjk = hasCjkText(input.sansText) || hasCjkText(input.monoText);

    const sansCandidates = [...requestedSans];
    if (
        needsCjk &&
        !sansCandidates.some((f) => f.toLowerCase() === CJK_FALLBACK_FAMILY.toLowerCase())
    ) {
        sansCandidates.push(CJK_FALLBACK_FAMILY);
    }
    if (!sansCandidates.some((f) => f.toLowerCase() === DEFAULT_SANS_FALLBACK.toLowerCase())) {
        sansCandidates.push(DEFAULT_SANS_FALLBACK);
    }

    const monoCandidates = [...requestedMono];
    if (!monoCandidates.some((f) => f.toLowerCase() === DEFAULT_MONO_FALLBACK.toLowerCase())) {
        monoCandidates.push(DEFAULT_MONO_FALLBACK);
    }

    const sansSubset = uniqueChars(input.sansText);
    const monoSubset = uniqueChars(input.monoText);

    const loadedFonts: FontLoader[] = [];
    const loadedSans: string[] = [];
    const loadedMono: string[] = [];
    const loadedNamesLower = new Set<string>();

    const sansWeightCandidates = [[400, 600, 700], [400, 700], [400]];
    const monoWeightCandidates = [[400, 500, 600], [400, 600], [400]];

    for (const family of sansCandidates) {
        try {
            const loaders = await fetchSingleGoogleFont(
                family,
                sansWeightCandidates,
                sansSubset,
                cachedFetch,
            );
            loadedFonts.push(...loaders);
            loadedSans.push(family);
            loadedNamesLower.add(family.toLowerCase());
        } catch (error) {
            const reason = error instanceof Error ? error.message : String(error);
            warn(`[presen-it] OGP font "${family}" unavailable, falling back (${reason})`);
        }
    }

    if (monoSubset.length > 0) {
        for (const family of monoCandidates) {
            if (loadedNamesLower.has(family.toLowerCase())) {
                loadedMono.push(family);
                continue;
            }
            try {
                const loaders = await fetchSingleGoogleFont(
                    family,
                    monoWeightCandidates,
                    monoSubset,
                    cachedFetch,
                );
                loadedFonts.push(...loaders);
                loadedMono.push(family);
                loadedNamesLower.add(family.toLowerCase());
            } catch (error) {
                const reason = error instanceof Error ? error.message : String(error);
                warn(`[presen-it] OGP mono font "${family}" unavailable, falling back (${reason})`);
            }
        }
    }

    // Ensure Takumi's built-in Geist fallback stays at the tail of the stacks.
    if (!loadedSans.some((f) => f.toLowerCase() === DEFAULT_SANS_FALLBACK.toLowerCase())) {
        loadedSans.push(DEFAULT_SANS_FALLBACK);
    }
    if (!loadedMono.some((f) => f.toLowerCase() === DEFAULT_MONO_FALLBACK.toLowerCase())) {
        loadedMono.push(DEFAULT_MONO_FALLBACK);
    }

    const hasCjkFont = [...loadedNamesLower].some((name) => isKnownCjkFamily(name));

    return {
        fonts: loadedFonts,
        sansStack: loadedSans,
        monoStack: loadedMono,
        hasCjkFont,
    };
}
