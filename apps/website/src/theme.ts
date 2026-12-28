import { signal } from "@preact/signals";

export type Scheme = "light" | "dark";

const STORAGE_KEY = "color-scheme";

function getMeta(): HTMLMetaElement | null {
    return typeof document === "undefined"
        ? null
        : document.querySelector('meta[name="color-scheme"]');
}

function getSystemScheme(): Scheme {
    if (typeof window === "undefined") return "light";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function readStoredScheme(): Scheme | null {
    try {
        const value = localStorage.getItem(STORAGE_KEY);
        return value === "light" || value === "dark" ? value : null;
    } catch {
        return null;
    }
}

function applyScheme(stored: Scheme | null): void {
    const meta = getMeta();
    if (meta) {
        meta.content = stored ?? "light dark";
    }
}

const storedScheme = signal<Scheme | null>(readStoredScheme());
export const effectiveScheme = signal<Scheme>(storedScheme.value ?? getSystemScheme());

let initialized = false;

export function initThemeSync(): void {
    if (initialized || typeof window === "undefined") return;
    initialized = true;

    applyScheme(storedScheme.value);

    window.addEventListener("storage", (event) => {
        if (event.key !== STORAGE_KEY) return;
        const next = readStoredScheme();
        storedScheme.value = next;
        effectiveScheme.value = next ?? getSystemScheme();
        applyScheme(next);
    });

    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
        effectiveScheme.value = storedScheme.value ?? getSystemScheme();
    });
}

export function toggleColorScheme(): void {
    const system = getSystemScheme();
    const current = storedScheme.value ?? system;
    const target: Scheme = current === "dark" ? "light" : "dark";
    const nextStored: Scheme | null = target === system ? null : target;

    try {
        if (nextStored === null) {
            localStorage.removeItem(STORAGE_KEY);
        } else {
            localStorage.setItem(STORAGE_KEY, nextStored);
        }
    } catch {
        // Storage unavailable; apply in memory only.
    }

    storedScheme.value = nextStored;
    effectiveScheme.value = target;
    applyScheme(nextStored);
}
