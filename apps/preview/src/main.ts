import { decks, type PresenitDeck } from "@ayaexptech/presen-it/decks";

type ViewMode = "grid" | "list";
type ThemePreference = "light" | "dark";

const VIEW_STORAGE_KEY = "presenit-preview-view";
const THEME_STORAGE_KEY = "presenit-preview-theme";

const SUN_ICON = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1"/></svg>`;
const MOON_ICON = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M13.2 9.8A5.5 5.5 0 0 1 6.2 2.8a5.5 5.5 0 1 0 7 7Z"/></svg>`;

function formatSlideCount(count: number): string {
    return `${count} ${count === 1 ? "slide" : "slides"}`;
}

function formatTheme(theme: PresenitDeck["theme"]): string {
    return theme === "dark" ? "Dark" : "Light";
}

function readStorage(key: string): string | null {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function writeStorage(key: string, value: string): void {
    try {
        localStorage.setItem(key, value);
    } catch {
        // Ignore storage errors in restricted contexts.
    }
}

function effectiveTheme(): ThemePreference {
    const explicit = document.documentElement.dataset.theme;
    if (explicit === "light" || explicit === "dark") return explicit;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyThemeButton(): void {
    const icon = document.querySelector<HTMLElement>("#theme-icon");
    const label = document.querySelector<HTMLElement>("#theme-label");
    const toggle = document.querySelector<HTMLButtonElement>("#theme-toggle");
    if (!icon || !label || !toggle) return;

    const current = effectiveTheme();
    const next = current === "dark" ? "light" : "dark";
    icon.innerHTML = current === "dark" ? SUN_ICON : MOON_ICON;
    label.textContent = current === "dark" ? "Light" : "Dark";
    toggle.setAttribute("aria-label", `Switch to ${next} theme`);
    toggle.title = `Switch to ${next} theme`;
}

function createFallbackThumbnail(deck: PresenitDeck): HTMLElement {
    const fallback = document.createElement("div");
    fallback.className = "thumb-fallback";

    const title = document.createElement("span");
    title.className = "thumb-fallback-title";
    title.textContent = deck.title;

    const meta = document.createElement("div");
    meta.className = "thumb-fallback-meta";

    const left = document.createElement("span");
    left.textContent = formatSlideCount(deck.slideCount);

    const right = document.createElement("span");
    right.textContent = formatTheme(deck.theme);

    meta.append(left, right);
    fallback.append(title, meta);
    return fallback;
}

function createActionLink(href: string, label: string, primary = false): HTMLAnchorElement {
    const link = document.createElement("a");
    link.href = href;
    link.className = primary ? "action-link primary" : "action-link";
    link.textContent = label;
    return link;
}

function createCard(deck: PresenitDeck): HTMLLIElement {
    const card = document.createElement("li");
    card.className = "deck-card";
    card.dataset.theme = deck.theme;
    card.style.setProperty("--deck-hue", String(deck.hue));

    const thumbLink = document.createElement("a");
    thumbLink.className = "thumb-link";
    thumbLink.href = deck.url;
    thumbLink.setAttribute("aria-label", `Open ${deck.title}`);

    const img = document.createElement("img");
    img.className = "thumb-img";
    img.src = `${deck.url}ogp.png`;
    img.alt = `${deck.title} Open Graph preview`;
    img.width = 1200;
    img.height = 630;
    img.loading = "lazy";
    img.addEventListener(
        "error",
        () => {
            thumbLink.replaceChildren(createFallbackThumbnail(deck));
        },
        { once: true },
    );
    thumbLink.append(img);

    const body = document.createElement("div");
    body.className = "card-body";

    const heading = document.createElement("h3");
    heading.className = "card-title";
    const titleLink = document.createElement("a");
    titleLink.href = deck.url;
    titleLink.textContent = deck.title;
    heading.append(titleLink);

    const desc = document.createElement("p");
    desc.className = "card-desc";
    desc.textContent = deck.description || deck.source;

    const metaRow = document.createElement("div");
    metaRow.className = "meta-row";

    const slidesChip = document.createElement("span");
    slidesChip.className = "meta-chip";
    slidesChip.textContent = formatSlideCount(deck.slideCount);

    const themeChip = document.createElement("span");
    themeChip.className = "meta-chip";
    themeChip.textContent = formatTheme(deck.theme);

    metaRow.append(slidesChip, themeChip);
    body.append(heading, desc, metaRow);

    const actions = document.createElement("div");
    actions.className = "card-actions";
    actions.append(
        createActionLink(deck.url, "Open deck", true),
        createActionLink(`${deck.url}?presenter`, "Presenter view"),
    );

    card.append(thumbLink, body, actions);
    return card;
}

function renderGrid(container: HTMLElement): void {
    const list = document.createElement("ul");
    list.className = "deck-grid";
    list.append(...decks.map((deck) => createCard(deck)));
    container.replaceChildren(list);
}

function renderList(container: HTMLElement): void {
    const wrap = document.createElement("div");
    wrap.className = "table-wrap";
    wrap.tabIndex = 0;
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-labelledby", "decks-heading");

    const table = document.createElement("table");
    table.className = "deck-table";

    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    for (const label of ["Title", "Slides", "Theme", "Actions"]) {
        const th = document.createElement("th");
        th.scope = "col";
        th.textContent = label;
        headRow.append(th);
    }
    thead.append(headRow);

    const tbody = document.createElement("tbody");
    for (const deck of decks) {
        const row = document.createElement("tr");
        row.style.setProperty("--deck-hue", String(deck.hue));

        const titleCell = document.createElement("th");
        titleCell.scope = "row";
        const titleLink = document.createElement("a");
        titleLink.href = deck.url;
        titleLink.className = "table-title-link";
        titleLink.textContent = deck.title;
        titleCell.append(titleLink);
        if (deck.description) {
            const desc = document.createElement("span");
            desc.className = "table-desc";
            desc.textContent = deck.description;
            titleCell.append(desc);
        }

        const slidesCell = document.createElement("td");
        slidesCell.className = "table-num";
        slidesCell.dataset.label = "Slides";
        slidesCell.textContent = String(deck.slideCount);

        const themeCell = document.createElement("td");
        themeCell.dataset.label = "Theme";
        themeCell.className = "table-theme";
        themeCell.textContent = formatTheme(deck.theme);

        const actionsCell = document.createElement("td");
        actionsCell.dataset.label = "Actions";
        const actionsWrap = document.createElement("div");
        actionsWrap.className = "table-actions";
        actionsWrap.append(
            createActionLink(deck.url, "Open deck", true),
            createActionLink(`${deck.url}?presenter`, "Presenter view"),
        );
        actionsCell.append(actionsWrap);

        row.append(titleCell, slidesCell, themeCell, actionsCell);
        tbody.append(row);
    }

    table.append(thead, tbody);
    wrap.append(table);
    container.replaceChildren(wrap);
}

function init(): void {
    const region = document.querySelector<HTMLElement>("#deck-region");
    const countBadge = document.querySelector<HTMLElement>("#deck-count");
    const gridBtn = document.querySelector<HTMLButtonElement>("#view-grid");
    const listBtn = document.querySelector<HTMLButtonElement>("#view-list");
    const themeBtn = document.querySelector<HTMLButtonElement>("#theme-toggle");
    if (!region || !countBadge || !gridBtn || !listBtn || !themeBtn) return;

    countBadge.textContent = `${decks.length} ${decks.length === 1 ? "deck" : "decks"}`;

    let viewMode: ViewMode = readStorage(VIEW_STORAGE_KEY) === "list" ? "list" : "grid";

    const render = (): void => {
        gridBtn.setAttribute("aria-pressed", String(viewMode === "grid"));
        listBtn.setAttribute("aria-pressed", String(viewMode === "list"));

        if (decks.length === 0) {
            const empty = document.createElement("p");
            empty.className = "empty-state";
            empty.textContent = "No decks found under src/slides.";
            region.replaceChildren(empty);
            return;
        }

        if (viewMode === "list") {
            renderList(region);
        } else {
            renderGrid(region);
        }
    };

    gridBtn.addEventListener("click", () => {
        if (viewMode === "grid") return;
        viewMode = "grid";
        writeStorage(VIEW_STORAGE_KEY, viewMode);
        render();
    });

    listBtn.addEventListener("click", () => {
        if (viewMode === "list") return;
        viewMode = "list";
        writeStorage(VIEW_STORAGE_KEY, viewMode);
        render();
    });

    themeBtn.addEventListener("click", () => {
        const next: ThemePreference = effectiveTheme() === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        writeStorage(THEME_STORAGE_KEY, next);
        applyThemeButton();
    });

    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
        if (!document.documentElement.dataset.theme) applyThemeButton();
    });

    applyThemeButton();
    render();
}

init();
