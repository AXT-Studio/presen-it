import {
    createButton,
    createIconButton,
    el,
    icon,
    isPopoverOpen,
    setIcon,
    wireDialogLightDismiss,
} from "./dom.ts";

interface Settings {
    width: number;
    height: number;
    title?: string;
    pageTransition: { type: "none" | "fade" | "scroll"; duration: number };
    animation: { duration: number };
}

interface State {
    index: number;
    step: number;
    blackout: boolean;
    laser: boolean;
}

type LayoutPresetId = "balanced" | "notes" | "slide";

interface LayoutPreset {
    id: LayoutPresetId;
    label: string;
    ratio: string;
    columns: string;
}

const LAYOUT_PRESETS: readonly LayoutPreset[] = [
    { id: "balanced", label: "Balanced", ratio: "60 / 40", columns: "60fr 40fr" },
    { id: "notes", label: "Notes focus", ratio: "40 / 60", columns: "40fr 60fr" },
    { id: "slide", label: "Slide focus", ratio: "75 / 25", columns: "75fr 25fr" },
];

const LAYOUT_STORAGE_KEY = "presenit:presenter-layout";
const NOTES_SIZE_STORAGE_KEY = "presenit:notes-size";
const TOOLBAR_HINT_STORAGE_KEY = "presenit:toolbar-hint";
const NOTES_MIN_PX = 13;
const NOTES_MAX_PX = 31;
const NOTES_DEFAULT_PX = 17;
const NOTES_STEP_PX = 2;
const PEER_TIMEOUT_MS = 6500;
const PING_INTERVAL_MS = 2500;

const dataNode = document.querySelector("#presenit-data");
if (!dataNode?.textContent) {
    throw new Error("Missing #presenit-data payload.");
}
const data = JSON.parse(dataNode.textContent) as {
    config: Settings;
    notes: (string | null)[];
    route: string;
    title?: string;
};

const config = data.config;
const root = document.documentElement;
const stage = document.querySelector<HTMLElement>("#presenit-stage")!;
const deck = stage.querySelector<HTMLElement>(".presenit-deck")!;
const slides = Array.from(deck.querySelectorAll<HTMLElement>(".presenit-slide"));
const presenter = new URLSearchParams(location.search).has("presenter");
const storageKey = "presenit:" + location.pathname;
const digits = Math.max(2, String(Math.max(1, slides.length)).length);
const initial = Math.max(0, (Number.parseInt(location.hash.slice(1), 10) || 1) - 1);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const deckTitle = data.title?.trim() || config.title?.trim() || document.title || "Untitled deck";
const tabId =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

let state: State = {
    index: Math.min(initial, Math.max(0, slides.length - 1)),
    step: 0,
    blackout: false,
    laser: false,
};

function maxStep(index: number): number {
    return Number(slides[index]?.dataset.presenitMaxStep ?? 0);
}

function padNumber(value: number): string {
    return String(value).padStart(digits, "0");
}

function readStorage(storage: Storage, key: string): string | null {
    try {
        return storage.getItem(key);
    } catch {
        return null;
    }
}

function writeStorage(storage: Storage, key: string, value: string): void {
    try {
        storage.setItem(key, value);
    } catch {
        /* Storage is optional in restricted/private contexts. */
    }
}

const savedStateRaw = readStorage(sessionStorage, storageKey);
if (savedStateRaw) {
    try {
        const saved = JSON.parse(savedStateRaw) as { index?: unknown; step?: unknown } | null;
        if (saved && saved.index === state.index) {
            state.step = Math.max(0, Math.min(Number(saved.step) || 0, maxStep(state.index)));
        }
    } catch {
        /* Ignore malformed session state. */
    }
}

const channel =
    typeof BroadcastChannel === "function"
        ? new BroadcastChannel(
              "presenit:" + location.origin + location.pathname.replace(/index\.html$/, ""),
          )
        : null;

// ---------------------------------------------------------------------------
// Layout shell: audience stage fills 100dvh; presenter uses a 1px split-grid
// console with header, timer, live stage, next preview, notes, and footer.
// ---------------------------------------------------------------------------
const layout = el("div", "presenit-layout");
const main = el("div", "presenit-main");
stage.before(layout);
layout.append(main);
main.append(stage);

// Progress rule: hairline 2px bar along top edge (viewer) or under header (presenter).
const progressTrack = el("div", "presenit-progress");
progressTrack.setAttribute("aria-hidden", "true");
const progressBar = el("div", "presenit-progress-bar");
progressTrack.append(progressBar);
document.body.append(progressTrack);

// ---------------------------------------------------------------------------
// Presenter console header, timer cell, and right sidebar
// ---------------------------------------------------------------------------
const presenterHeader = el("header", "presenit-presenter-header");
presenterHeader.hidden = !presenter;
const presenterHeaderLeft = el("div", "presenit-presenter-identity");
const presenterTitle = el("h1", "presenit-ui-title", deckTitle);
presenterTitle.title = deckTitle;
const syncBadge = el("span", "presenit-sync-badge");
syncBadge.dataset.synced = "false";
const syncDot = el("span", "presenit-sync-dot");
syncDot.setAttribute("aria-hidden", "true");
const syncIcon = icon("unlink");
const syncText = el("span", "presenit-sync-text", "Standalone");
syncBadge.append(syncDot, syncIcon, syncText);
presenterHeaderLeft.append(presenterTitle, syncBadge);

const presenterHeaderRight = el("div", "presenit-presenter-controls");
const layoutButton = el("button", "presenit-control-button");
layoutButton.type = "button";
layoutButton.setAttribute("aria-label", "Layout");
layoutButton.setAttribute("aria-expanded", "false");
layoutButton.append(icon("layout"), el("span", "", "Layout"), icon("chevronDown"));
const layoutPanel = el("div", "presenit-popover presenit-layout-panel");
layoutPanel.id = "presenit-layout-menu";
layoutPanel.setAttribute("popover", "auto");
layoutPanel.setAttribute("role", "group");
layoutPanel.setAttribute("aria-label", "Layout presets");
layoutButton.setAttribute("popovertarget", layoutPanel.id);
presenterHeaderRight.append(layoutButton, layoutPanel);

const exitButton = el("button", "presenit-control-button");
exitButton.type = "button";
exitButton.setAttribute("aria-label", "Exit presenter view");
exitButton.append(icon("exit"), el("span", "", "Exit"));
exitButton.addEventListener("click", () => {
    if (window.opener && !window.opener.closed) {
        window.close();
        return;
    }
    const url = new URL(location.href);
    url.searchParams.delete("presenter");
    location.href = url.toString();
});
presenterHeaderRight.append(exitButton);
presenterHeader.append(presenterHeaderLeft, presenterHeaderRight);
if (presenter) {
    presenterHeader.append(progressTrack);
    layout.prepend(presenterHeader);
}

// Layout preset state
let currentLayout: LayoutPresetId = "balanced";
const savedLayout = readStorage(localStorage, LAYOUT_STORAGE_KEY);
if (savedLayout === "balanced" || savedLayout === "notes" || savedLayout === "slide") {
    currentLayout = savedLayout;
}
const layoutPresetButtons = new Map<LayoutPresetId, HTMLButtonElement>();
function applyLayout(id: LayoutPresetId, persist = true, shouldResize = true): void {
    const preset = LAYOUT_PRESETS.find((item) => item.id === id) ?? LAYOUT_PRESETS[0]!;
    currentLayout = preset.id;
    root.style.setProperty("--presenit-split", preset.columns);
    layoutPresetButtons.forEach((btn, key) => {
        btn.setAttribute("aria-pressed", String(key === preset.id));
    });
    if (persist) writeStorage(localStorage, LAYOUT_STORAGE_KEY, preset.id);
    if (isPopoverOpen(layoutPanel) && typeof layoutPanel.hidePopover === "function") {
        layoutPanel.hidePopover();
    }
    if (shouldResize) resize();
}
for (const preset of LAYOUT_PRESETS) {
    const btn = createButton(preset.label, () => applyLayout(preset.id), layoutPanel);
    btn.className = "presenit-menu-item";
    btn.setAttribute("aria-pressed", String(preset.id === currentLayout));
    btn.replaceChildren(
        el("span", "presenit-menu-label", preset.label),
        el("span", "presenit-menu-meta", preset.ratio),
    );
    layoutPresetButtons.set(preset.id, btn);
}

// Timer cell (top-right in presenter grid)
const timerCell = el("section", "presenit-timer-cell");
timerCell.hidden = !presenter;
timerCell.setAttribute("aria-label", "Presentation timer");
const timerReadout = el("div", "presenit-timer-readout");
const timer = el("output", "presenit-timer", "00:00");
timer.setAttribute("aria-label", "Elapsed");
const wallClock = el("span", "presenit-wall-clock");
wallClock.setAttribute("aria-label", "Clock");
timerReadout.append(timer, wallClock);

const timerActions = el("div", "presenit-timer-actions");
let elapsed = 0;
let started = Date.now();
let running = true;

function formatWallClock(): string {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const ss = String(now.getSeconds()).padStart(2, "0");
    return `Clock ${hh}:${mm}:${ss}`;
}

function renderTimer(): void {
    const seconds = Math.floor((elapsed + (running ? Date.now() - started : 0)) / 1000);
    const hours = Math.floor(seconds / 3600);
    const mmss = `${String(Math.floor(seconds / 60) % 60).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    timer.textContent = hours > 0 ? `${hours}:${mmss}` : mmss;
    timer.classList.toggle("is-paused", !running);
    wallClock.textContent = formatWallClock();
}

const pauseButton = el("button", "presenit-control-button presenit-timer-btn");
pauseButton.type = "button";
pauseButton.setAttribute("aria-label", "Pause");
pauseButton.setAttribute("aria-keyshortcuts", "T");
pauseButton.dataset.tip = "Pause";
pauseButton.dataset.key = "T";
pauseButton.append(icon("pause"), el("span", "", "Pause"));
pauseButton.addEventListener("click", () => {
    if (running) elapsed += Date.now() - started;
    else started = Date.now();
    running = !running;
    const label = running ? "Pause" : "Resume";
    pauseButton.setAttribute("aria-label", label);
    pauseButton.dataset.tip = label;
    setIcon(pauseButton, running ? "pause" : "play");
    const span = pauseButton.querySelector("span");
    if (span) span.textContent = label;
    renderTimer();
});

const resetButton = createIconButton(
    "Reset",
    "reset",
    () => {
        elapsed = 0;
        started = Date.now();
        renderTimer();
    },
    timerActions,
    { aria: "R", label: "R" },
);
resetButton.classList.add("presenit-timer-icon-btn");
timerActions.prepend(pauseButton);
timerCell.append(timerReadout, timerActions);
if (presenter) layout.append(timerCell);

// Presenter right sidebar: Next preview (top) + Speaker notes (bottom)
const sidebar = el("aside", "presenit-presenter");
sidebar.hidden = !presenter;
sidebar.setAttribute("aria-label", "Presenter view");
layout.append(sidebar);

const nextSection = el("section", "presenit-next-section");
const nextHeader = el("div", "presenit-pane-header");
const nextLabel = el("h2", "presenit-label", "Next");
const nextMeta = el("span", "presenit-pane-meta");
nextHeader.append(nextLabel, nextMeta);
const nextPreview = el("div", "presenit-preview");
nextPreview.setAttribute("aria-label", "Next slide or reveal preview");
nextSection.append(nextHeader, nextPreview);
sidebar.append(nextSection);

const notesSection = el("section", "presenit-notes-section");
const notesHeader = el("div", "presenit-pane-header");
notesHeader.append(el("h2", "presenit-label", "Speaker notes"));
const notesControls = el("div", "presenit-notes-controls");
let notesSize = NOTES_DEFAULT_PX;
const savedNotesSize = Number(readStorage(localStorage, NOTES_SIZE_STORAGE_KEY));
if (
    Number.isFinite(savedNotesSize) &&
    savedNotesSize >= NOTES_MIN_PX &&
    savedNotesSize <= NOTES_MAX_PX
) {
    notesSize = Math.round(savedNotesSize);
}
const notesSizeDisplay = el("span", "presenit-notes-size", `${notesSize}px`);
const notesDecBtn = createButton(
    "Decrease text",
    () => setNotesSize(notesSize - NOTES_STEP_PX),
    notesControls,
);
notesDecBtn.className = "presenit-size-btn";
notesDecBtn.textContent = "A-";
notesDecBtn.dataset.tip = "Decrease text";
notesControls.append(notesSizeDisplay);
const notesIncBtn = createButton(
    "Increase text",
    () => setNotesSize(notesSize + NOTES_STEP_PX),
    notesControls,
);
notesIncBtn.className = "presenit-size-btn";
notesIncBtn.textContent = "A+";
notesIncBtn.dataset.tip = "Increase text";
notesHeader.append(notesControls);

const notesBody = el("div", "presenit-notes-body");
const notes = el("p", "presenit-notes");
notesBody.append(notes);
notesSection.append(notesHeader, notesBody);
sidebar.append(notesSection);

function setNotesSize(size: number): void {
    notesSize = Math.max(NOTES_MIN_PX, Math.min(NOTES_MAX_PX, size));
    notes.style.fontSize = `${notesSize}px`;
    notesSizeDisplay.textContent = `${notesSize}px`;
    notesDecBtn.setAttribute("aria-disabled", String(notesSize <= NOTES_MIN_PX));
    notesIncBtn.setAttribute("aria-disabled", String(notesSize >= NOTES_MAX_PX));
    writeStorage(localStorage, NOTES_SIZE_STORAGE_KEY, String(notesSize));
}
setNotesSize(notesSize);

// ---------------------------------------------------------------------------
// Toolbar: bottom-center floating in audience view, bottom-docked in presenter
// ---------------------------------------------------------------------------
const footerDock = el("footer", "presenit-presenter-footer");
footerDock.hidden = !presenter;

const toolbar = el("div", "presenit-toolbar");
toolbar.setAttribute("role", "toolbar");
toolbar.setAttribute("focusgroup", "toolbar wrap");
toolbar.setAttribute("aria-label", "Slide controls");
toolbar.setAttribute("aria-controls", "presenit-stage");

const navGroup = el("div", "presenit-toolbar-group");
navGroup.setAttribute("role", "group");
navGroup.setAttribute("aria-label", "Navigation");
toolbar.append(navGroup);

const previous = createIconButton("Previous slide", "previous", () => move(-1), navGroup, {
    aria: "ArrowLeft PageUp",
    label: "←",
});

const position = el("div", "presenit-position");
position.setAttribute("aria-live", "polite");
position.setAttribute("aria-atomic", "true");
position.append(el("span", "presenit-sr", "Slide "));
const counter = el("span", "presenit-counter");
position.append(counter);
const steps = el("span", "presenit-steps");
position.append(steps);
navGroup.append(position);

const forward = createIconButton("Next slide", "next", () => move(1), navGroup, {
    aria: "ArrowRight Space PageDown",
    label: "→",
});

const separator = el("span", "presenit-separator");
separator.setAttribute("role", "separator");
separator.setAttribute("aria-orientation", "vertical");
toolbar.append(separator);

const toolsGroup = el("div", "presenit-toolbar-group");
toolsGroup.setAttribute("role", "group");
toolsGroup.setAttribute("aria-label", "Tools");
toolbar.append(toolsGroup);

createIconButton("Overview", "overview", () => openOverview(), toolsGroup, {
    aria: "O",
    label: "O",
});

const blackoutBarButton = createIconButton(
    "Black screen",
    "blackout",
    () => toggleBlackout(),
    toolsGroup,
    { aria: "B .", label: "B" },
);
blackoutBarButton.setAttribute("aria-pressed", "false");
blackoutBarButton.hidden = !presenter;

const laserButton = createIconButton(
    "Laser pointer",
    "laser",
    () => {
        state.laser = !state.laser;
        hideLaser();
        update();
    },
    toolsGroup,
    { aria: "L", label: "L" },
);
laserButton.setAttribute("aria-pressed", "false");

const fullscreenButton = createIconButton(
    "Fullscreen",
    "expand",
    () => {
        void toggleFullscreen();
    },
    toolsGroup,
    { aria: "F", label: "F" },
);
fullscreenButton.setAttribute("aria-pressed", "false");

createIconButton("Shortcuts", "keyboard", () => openShortcuts(), toolsGroup, {
    aria: "Shift+/",
    label: "?",
});

const menuButton = createIconButton("More actions", "more", () => undefined, toolsGroup);
menuButton.setAttribute("aria-expanded", "false");

const menuPanel = el("div", "presenit-popover presenit-menu");
menuPanel.id = "presenit-menu";
menuPanel.setAttribute("popover", "auto");
menuPanel.setAttribute("role", "group");
menuPanel.setAttribute("aria-label", "More actions");
// Placed right after trigger so Tab moves straight into the opened popover.
toolsGroup.append(menuPanel);
menuButton.setAttribute("popovertarget", menuPanel.id);

function menuItem(
    label: string,
    glyph: Parameters<typeof icon>[0],
    action: () => void,
    shortcut?: { aria: string; label: string },
): HTMLButtonElement {
    const node = createButton(label, action, menuPanel, shortcut);
    node.className = "presenit-menu-item";
    node.replaceChildren(icon(glyph), el("span", "presenit-menu-label", label));
    if (shortcut) node.append(el("kbd", "", shortcut.label));
    return node;
}

const presenterItem = menuItem("Open presenter view", "presenter", () => openPresenter(), {
    aria: "P",
    label: "P",
});
presenterItem.hidden = presenter;

const blackoutMenuItem = menuItem(
    "Black screen",
    "blackout",
    () => {
        closeMenu();
        toggleBlackout();
    },
    { aria: "B .", label: "B" },
);
blackoutMenuItem.setAttribute("aria-pressed", "false");

const printButton = menuItem("Print or save PDF", "print", () => {
    void triggerPrint();
});
printButton.setAttribute("aria-description", "Opens the browser print dialog to save a PDF.");

menuItem(
    "Keyboard shortcuts",
    "keyboard",
    () => {
        closeMenu();
        openShortcuts();
    },
    { aria: "Shift+/", label: "?" },
);

if (presenter) {
    footerDock.append(toolbar);
    layout.append(footerDock);
} else {
    main.append(toolbar);
}

// Roving tabindex fallback for browsers without native `focusgroup`
function visibleToolbarButtons(): HTMLButtonElement[] {
    return Array.from(toolbar.querySelectorAll<HTMLButtonElement>("button")).filter(
        (btn) => !btn.hidden && !menuPanel.contains(btn),
    );
}
if (!("focusGroup" in HTMLElement.prototype)) {
    const initButtons = visibleToolbarButtons();
    initButtons.forEach((btn, i) => {
        btn.tabIndex = i === 0 ? 0 : -1;
    });
    toolbar.addEventListener("focusin", (event) => {
        const target = event.target as HTMLElement | null;
        if (!(target instanceof HTMLButtonElement)) return;
        const buttons = visibleToolbarButtons();
        if (!buttons.includes(target)) return;
        buttons.forEach((btn) => {
            btn.tabIndex = btn === target ? 0 : -1;
        });
    });
    toolbar.addEventListener("keydown", (event) => {
        const target = event.target as HTMLElement | null;
        if (!(target instanceof HTMLButtonElement) || menuPanel.contains(target)) return;
        const buttons = visibleToolbarButtons();
        const current = buttons.indexOf(target);
        if (current < 0) return;
        const rtl = getComputedStyle(toolbar).direction === "rtl";
        let nextIndex = -1;
        if (event.key === "ArrowRight") {
            nextIndex = (current + (rtl ? -1 : 1) + buttons.length) % buttons.length;
        } else if (event.key === "ArrowLeft") {
            nextIndex = (current + (rtl ? 1 : -1) + buttons.length) % buttons.length;
        } else if (event.key === "Home") {
            nextIndex = 0;
        } else if (event.key === "End") {
            nextIndex = buttons.length - 1;
        }
        if (nextIndex >= 0) {
            event.preventDefault();
            event.stopPropagation();
            buttons[nextIndex]?.focus();
        }
    });
}

// ---------------------------------------------------------------------------
// Overview dialog (<dialog closedby="any">)
// ---------------------------------------------------------------------------
const overview = el("dialog", "presenit-dialog presenit-overview");
overview.setAttribute("closedby", "any");
overview.setAttribute("aria-labelledby", "presenit-overview-title");
const overviewHeader = el("header", "presenit-dialog-header");
const overviewHeadingWrap = el("div", "presenit-dialog-title-wrap");
const overviewHeading = el("h2", "", "Slide overview");
overviewHeading.id = "presenit-overview-title";
const overviewCount = el(
    "span",
    "presenit-dialog-count",
    `${slides.length} ${slides.length === 1 ? "slide" : "slides"}`,
);
overviewHeadingWrap.append(overviewHeading, overviewCount);
const overviewHeaderRight = el("div", "presenit-dialog-actions");
let overviewFilter: HTMLInputElement | null = null;
if (slides.length > 12) {
    overviewFilter = el("input", "presenit-overview-search");
    overviewFilter.type = "search";
    overviewFilter.placeholder = "Filter slides...";
    overviewFilter.setAttribute("aria-label", "Filter slides");
    overviewHeaderRight.append(overviewFilter);
}
const closeOverview = createIconButton(
    "Close",
    "close",
    () => overview.close(),
    overviewHeaderRight,
);
delete closeOverview.dataset.tip;
overviewHeader.append(overviewHeadingWrap, overviewHeaderRight);
const grid = el("div", "presenit-grid");
const overviewEmpty = el("p", "presenit-grid-empty", "No slides match your filter.");
overviewEmpty.hidden = true;
overview.append(overviewHeader, grid, overviewEmpty);
document.body.append(overview);
wireDialogLightDismiss(overview);

// ---------------------------------------------------------------------------
// Keyboard shortcuts dialog (<dialog closedby="any">)
// ---------------------------------------------------------------------------
const shortcutsDialog = el("dialog", "presenit-dialog presenit-shortcuts");
shortcutsDialog.setAttribute("closedby", "any");
shortcutsDialog.setAttribute("aria-labelledby", "presenit-shortcuts-title");
const shortcutsHeader = el("header", "presenit-dialog-header");
const shortcutsHeading = el("h2", "", "Keyboard shortcuts");
shortcutsHeading.id = "presenit-shortcuts-title";
const closeShortcuts = createIconButton(
    "Close",
    "close",
    () => shortcutsDialog.close(),
    shortcutsHeader,
);
delete closeShortcuts.dataset.tip;
shortcutsHeader.prepend(shortcutsHeading);

const shortcutsBody = el("div", "presenit-shortcuts-body");
const SHORTCUT_GROUPS: { title: string; items: { label: string; keys: string[] }[] }[] = [
    {
        title: "Navigation",
        items: [
            { label: "Next slide or reveal", keys: ["→", "Space", "PageDown"] },
            { label: "Previous slide or reveal", keys: ["←", "PageUp"] },
            { label: "First slide", keys: ["Home"] },
            { label: "Last slide", keys: ["End"] },
            { label: "Slide overview", keys: ["O"] },
        ],
    },
    {
        title: "Presentation",
        items: [
            { label: "Open presenter view", keys: ["P"] },
            { label: "Toggle laser pointer", keys: ["L"] },
            { label: "Toggle fullscreen", keys: ["F"] },
            { label: "Toggle black screen", keys: ["B", "."] },
            { label: "Keyboard shortcuts", keys: ["?"] },
            { label: "Exit blackout or dialog", keys: ["Esc"] },
        ],
    },
    {
        title: "Presenter view",
        items: [
            { label: "Pause or resume timer", keys: ["T"] },
            { label: "Reset timer", keys: ["R"] },
        ],
    },
];

for (const group of SHORTCUT_GROUPS) {
    const section = el("section", "presenit-shortcuts-group");
    section.append(el("h3", "presenit-label", group.title));
    const list = el("dl", "presenit-shortcuts-list");
    for (const item of group.items) {
        const row = el("div", "presenit-shortcuts-row");
        const dt = el("dt", "", item.label);
        const dd = el("dd");
        for (const k of item.keys) dd.append(el("kbd", "", k));
        row.append(dt, dd);
        list.append(row);
    }
    section.append(list);
    shortcutsBody.append(section);
}
shortcutsDialog.append(shortcutsHeader, shortcutsBody);
document.body.append(shortcutsDialog);
wireDialogLightDismiss(shortcutsDialog);

// ---------------------------------------------------------------------------
// Overlays: status toast, blackout veil, laser dot, tooltip
// ---------------------------------------------------------------------------
const status = el("p", "presenit-status");
status.setAttribute("role", "status");
document.body.append(status);

const blackout = el("div", "presenit-blackout");
blackout.setAttribute("aria-label", "Black screen");
blackout.hidden = true;
const blackoutHint = el(
    "p",
    "presenit-blackout-hint",
    "Black screen active. Press B or Esc to return.",
);
blackout.append(blackoutHint);
document.body.append(blackout);

const dot = el("div", "presenit-laser");
dot.hidden = true;
dot.setAttribute("aria-hidden", "true");
document.body.append(dot);

const tooltip = el("div", "presenit-tooltip");
tooltip.setAttribute("popover", "manual");
tooltip.setAttribute("aria-hidden", "true");
document.body.append(tooltip);

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------
let statusTimer = 0;
function announce(message: string): void {
    status.textContent = message;
    clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => {
        status.textContent = "";
    }, 6000);
}

let blackoutHintTimer = 0;
function showBlackoutHint(): void {
    blackoutHint.classList.remove("is-faded");
    clearTimeout(blackoutHintTimer);
    blackoutHintTimer = window.setTimeout(() => {
        blackoutHint.classList.add("is-faded");
    }, 3500);
}

function toggleBlackout(): void {
    state.blackout = !state.blackout;
    update();
    if (state.blackout && !presenter) showBlackoutHint();
}

function openPresenter(): void {
    if (presenter) return;
    closeMenu();
    const url = new URL(location.href);
    url.searchParams.set("presenter", "");
    window.open(url, "presenit-presenter-" + data.route);
}

async function triggerPrint(): Promise<void> {
    closeMenu();
    announce('Choose "Save as PDF" in the print dialog.');
    await document.fonts.ready;
    await Promise.all(
        Array.from(deck.querySelectorAll("img")).map((img) => img.decode().catch(() => undefined)),
    );
    window.print();
}

async function toggleFullscreen(): Promise<void> {
    try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await root.requestFullscreen();
    } catch {
        announce("Fullscreen is unavailable. Use your browser menu instead.");
    }
}

document.addEventListener("fullscreenchange", () => {
    const active = document.fullscreenElement !== null;
    fullscreenButton.setAttribute("aria-pressed", String(active));
    setIcon(fullscreenButton, active ? "shrink" : "expand");
});

function menuOpen(): boolean {
    return isPopoverOpen(menuPanel);
}

function closeMenu(): void {
    if (menuOpen() && typeof menuPanel.hidePopover === "function") menuPanel.hidePopover();
}

function openOverview(): void {
    if (overview.open) return;
    if (shortcutsDialog.open) shortcutsDialog.close();
    closeMenu();
    hideTip();
    if (overviewFilter) {
        overviewFilter.value = "";
        applyOverviewFilter("");
    }
    overview.showModal();
    resize();
    const current = grid.children[state.index] as HTMLElement | undefined;
    current?.focus();
    current?.scrollIntoView({ block: "nearest" });
}

function openShortcuts(): void {
    if (shortcutsDialog.open) return;
    if (overview.open) overview.close();
    closeMenu();
    hideTip();
    shortcutsDialog.showModal();
}

function hideLaser(): void {
    dot.hidden = true;
}

// ---------------------------------------------------------------------------
// Slides, Reveal, transitions, and scaling
// ---------------------------------------------------------------------------
function fragments(slide: HTMLElement, step: number): void {
    slide.querySelectorAll<HTMLElement>("[data-presenit-at]").forEach((node) => {
        const hidden = Number(node.dataset.presenitAt) > step;
        node.classList.toggle("is-concealed", hidden);
        node.inert = hidden;
        if (hidden) node.setAttribute("aria-hidden", "true");
        else node.removeAttribute("aria-hidden");
    });
}

function clone(index: number, step: number): HTMLElement {
    const node = slides[index]!.cloneNode(true) as HTMLElement;
    node.removeAttribute("hidden");
    node.classList.remove("is-current", "is-leaving");
    node.inert = true;
    node.querySelectorAll("[id]").forEach((child) => child.removeAttribute("id"));
    fragments(node, step);
    return node;
}

function fit(container: HTMLElement, child: HTMLElement): void {
    if (!container.clientWidth || !container.clientHeight) return;
    const scale = Math.max(
        0.01,
        Math.min(container.clientWidth / config.width, container.clientHeight / config.height),
    );
    child.style.setProperty("--presenit-scale", String(scale));
    child.style.setProperty("--presenit-scaled-width", `${config.width * scale}px`);
    child.style.setProperty("--presenit-scaled-height", `${config.height * scale}px`);
}

function resize(): void {
    if (!root.classList.contains("presenit-ready")) return;
    fit(stage, deck);
    const previewSlide = nextPreview.firstElementChild as HTMLElement | null;
    if (previewSlide?.classList.contains("presenit-slide")) fit(nextPreview, previewSlide);
    grid.querySelectorAll<HTMLElement>(".presenit-thumb").forEach((frame) => {
        const child = frame.firstElementChild as HTMLElement | null;
        if (child) fit(frame, child);
    });
}

// Page transitions cross-fade over the outgoing slide, keeping its reveal state.
let transition: { animation: Animation; leaving: HTMLElement } | null = null;
function settleTransition(): void {
    if (!transition) return;
    const { animation, leaving } = transition;
    transition = null;
    leaving.classList.remove("is-leaving");
    animation.cancel();
}

function playTransition(leaving: HTMLElement, entering: HTMLElement, direction: number): void {
    const { type, duration } = config.pageTransition;
    if (
        type === "none" ||
        !(duration > 0) ||
        reducedMotion.matches ||
        typeof entering.animate !== "function"
    ) {
        return;
    }
    leaving.classList.add("is-leaving");
    const offset = deck.clientWidth * 0.04 * direction;
    const animation = entering.animate(
        type === "scroll"
            ? [
                  { opacity: 0, translate: `${offset}px 0` },
                  { opacity: 1, translate: "0 0" },
              ]
            : [{ opacity: 0 }, { opacity: 1 }],
        {
            duration: duration * 1000,
            easing: type === "scroll" ? "cubic-bezier(0.2, 0.7, 0.2, 1)" : "ease-in-out",
        },
    );
    const current = { animation, leaving };
    transition = current;
    animation.addEventListener("finish", () => {
        if (transition === current) settleTransition();
    });
}

let shown = state.index;

function renderSteps(): void {
    const max = maxStep(state.index);
    steps.dataset.step = String(state.step);
    steps.dataset.max = String(max);
    steps.replaceChildren(el("span", "presenit-sr", max ? `, reveal ${state.step} of ${max}` : ""));
    if (max >= 9) {
        const text = el("span", "presenit-steps-text", `${state.step}/${max}`);
        text.setAttribute("aria-hidden", "true");
        steps.append(text);
        return;
    }
    for (let view = 0; view <= max; view++) {
        const pip = el("i", view <= state.step ? "is-on" : "");
        pip.setAttribute("aria-hidden", "true");
        steps.append(pip);
    }
}

function update(broadcast = true, animate = true): void {
    if (slides.length === 0) return;
    const from = shown;
    shown = state.index;
    if (from !== state.index) settleTransition();
    slides.forEach((slide, index) => {
        const current = index === state.index;
        slide.classList.toggle("is-current", current);
        slide.inert = !current;
        if (!current) slide.setAttribute("aria-hidden", "true");
        else slide.removeAttribute("aria-hidden");
        // Outgoing slide retains its reveal state during cross-fade.
        if (current) fragments(slide, state.step);
    });
    if (from !== state.index && animate) {
        playTransition(slides[from]!, slides[state.index]!, Math.sign(state.index - from));
    }

    counter.textContent = `${padNumber(state.index + 1)} / ${padNumber(slides.length)}`;
    renderSteps();

    const progress = slides.length > 1 ? (state.index + 1) / slides.length : 1;
    progressBar.style.setProperty("--presenit-progress", String(progress));

    const atStart = state.index === 0 && state.step === 0;
    const atEnd = state.index === slides.length - 1 && state.step === maxStep(state.index);
    previous.setAttribute("aria-disabled", String(atStart));
    forward.setAttribute("aria-disabled", String(atEnd));

    const currentNotes = data.notes[state.index]?.trim() ?? "";
    notes.textContent = currentNotes || "No notes for this slide.";
    notes.classList.toggle("is-empty", !currentNotes);

    if (presenter) {
        if (atEnd) {
            nextLabel.textContent = "End of deck";
            nextMeta.textContent = "";
            nextPreview.replaceChildren(el("p", "presenit-preview-end", "End of deck"));
        } else {
            const hasMoreReveal = state.step < maxStep(state.index);
            const nextIndex = hasMoreReveal ? state.index : state.index + 1;
            const nextStep = hasMoreReveal ? state.step + 1 : 0;
            nextLabel.textContent = hasMoreReveal ? "Next reveal" : "Next";
            nextMeta.textContent = hasMoreReveal
                ? `Step ${nextStep}/${maxStep(state.index)}`
                : `Slide ${padNumber(nextIndex + 1)}`;
            nextPreview.replaceChildren(clone(nextIndex, nextStep));
        }
    }

    Array.from(grid.children).forEach((item, index) => {
        const badge = item.querySelector<HTMLElement>(".presenit-current-badge");
        if (index === state.index) {
            item.setAttribute("aria-current", "true");
            if (badge) badge.hidden = false;
        } else {
            item.removeAttribute("aria-current");
            if (badge) badge.hidden = true;
        }
    });

    laserButton.setAttribute("aria-pressed", String(state.laser));
    blackoutBarButton.setAttribute("aria-pressed", String(state.blackout));
    blackoutMenuItem.setAttribute("aria-pressed", String(state.blackout));
    const blackedOut = !presenter && state.blackout;
    blackout.hidden = !blackedOut;
    root.classList.toggle("is-blackout", blackedOut);
    root.classList.toggle("is-laser", state.laser);
    toolbar.inert = blackedOut;
    if (blackedOut) {
        hideTip();
        showToolbar(false);
        showBlackoutHint();
    }
    if (!state.laser) hideLaser();

    history.replaceState(null, "", "#" + (state.index + 1));
    writeStorage(
        sessionStorage,
        storageKey,
        JSON.stringify({ index: state.index, step: state.step }),
    );
    resize();
    if (broadcast) channel?.postMessage({ type: "state", state, from: tabId });
}

function navigate(index: number, step = 0): void {
    state.index = Math.max(0, Math.min(index, slides.length - 1));
    state.step = Math.max(0, Math.min(step, maxStep(state.index)));
    update();
}

function move(direction: number): void {
    if (direction > 0) {
        if (state.step < maxStep(state.index)) {
            state.step++;
            update();
        } else if (state.index < slides.length - 1) {
            navigate(state.index + 1);
        }
    } else if (state.step > 0) {
        state.step--;
        update();
    } else if (state.index > 0) {
        navigate(state.index - 1, maxStep(state.index - 1));
    }
}

// Build overview thumbnail grid
const slideSearchText: string[] = [];
slides.forEach((slide, index) => {
    const title = slide.querySelector("h1,h2")?.textContent?.trim() ?? "";
    slideSearchText.push(`${index + 1} ${title} ${slide.textContent ?? ""}`.toLowerCase());
    const item = createButton(
        `Slide ${index + 1}${title ? `: ${title}` : ""}`,
        () => {
            navigate(index);
            overview.close();
        },
        grid,
    );
    item.className = "presenit-thumb-card";
    const thumb = el("div", "presenit-thumb");
    thumb.append(clone(index, maxStep(index)));

    const meta = el("div", "presenit-thumb-meta");
    const numBadge = el("span", "presenit-thumb-number", padNumber(index + 1));
    numBadge.setAttribute("aria-hidden", "true");
    const caption = el("span", "presenit-thumb-label", title || "Untitled slide");
    const currentBadge = el("span", "presenit-current-badge", "Current");
    currentBadge.hidden = index !== state.index;
    meta.append(numBadge, caption, currentBadge);

    item.replaceChildren(thumb, meta);
});

function applyOverviewFilter(query: string): void {
    const needle = query.trim().toLowerCase();
    let visible = 0;
    Array.from(grid.children).forEach((child, index) => {
        const match = !needle || (slideSearchText[index]?.includes(needle) ?? false);
        (child as HTMLElement).hidden = !match;
        if (match) visible++;
    });
    overviewEmpty.hidden = visible > 0;
    resize();
}

overviewFilter?.addEventListener("input", () => {
    applyOverviewFilter(overviewFilter!.value);
});
overviewFilter?.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && overviewFilter!.value) {
        event.preventDefault();
        event.stopPropagation();
        overviewFilter!.value = "";
        applyOverviewFilter("");
    }
});

// Arrow-key navigation inside overview grid (computes columns from layout)
grid.addEventListener("keydown", (event) => {
    const target = event.target as HTMLElement | null;
    if (!(target instanceof HTMLButtonElement)) return;
    const items = Array.from(grid.querySelectorAll<HTMLButtonElement>("button")).filter(
        (btn) => !btn.hidden,
    );
    const current = items.indexOf(target);
    if (current < 0) return;

    let nextIndex = -1;
    if (event.key === "ArrowRight") nextIndex = Math.min(items.length - 1, current + 1);
    else if (event.key === "ArrowLeft") nextIndex = Math.max(0, current - 1);
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = items.length - 1;
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        const currentRect = target.getBoundingClientRect();
        const centerX = currentRect.left + currentRect.width / 2;
        const delta = event.key === "ArrowDown" ? 1 : -1;
        let bestIdx = -1;
        let bestRowDist = Infinity;
        let bestXDist = Infinity;
        items.forEach((btn, i) => {
            const rect = btn.getBoundingClientRect();
            const rowDist = (rect.top - currentRect.top) * delta;
            if (rowDist <= 10) return;
            const xDist = Math.abs(rect.left + rect.width / 2 - centerX);
            if (
                rowDist < bestRowDist - 10 ||
                (Math.abs(rowDist - bestRowDist) <= 10 && xDist < bestXDist)
            ) {
                bestRowDist = rowDist;
                bestXDist = xDist;
                bestIdx = i;
            }
        });
        nextIndex = bestIdx;
    }

    if (nextIndex >= 0) {
        event.preventDefault();
        items[nextIndex]?.focus();
        items[nextIndex]?.scrollIntoView({ block: "nearest" });
    }
});

overview.addEventListener("toggle", resize);
const observer = new ResizeObserver(resize);
observer.observe(stage);
observer.observe(nextPreview);
observer.observe(grid);

// ---------------------------------------------------------------------------
// Toolbar visibility (audience mode): bottom-center auto-hiding ergonomics
// ---------------------------------------------------------------------------
let nearToolbar = false;
let toolbarTimer = 0;
let idleTimer = 0;

function showToolbar(visible: boolean): void {
    root.classList.toggle("presenit-toolbar-shown", visible);
}

function hideToolbarSoon(delay = 1500): void {
    clearTimeout(toolbarTimer);
    toolbarTimer = window.setTimeout(() => {
        if (!nearToolbar && !menuOpen()) showToolbar(false);
    }, delay);
}

function peekToolbar(duration: number): void {
    if (presenter || state.blackout) return;
    showToolbar(true);
    hideToolbarSoon(duration);
}

function hotZone(): number {
    return Math.max(96, innerHeight * 0.14);
}

function wake(): void {
    root.classList.remove("presenit-idle");
    clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
        if (!nearToolbar && !menuOpen() && !overview.open && !shortcutsDialog.open) {
            root.classList.add("presenit-idle");
        }
    }, 2500);
}

window.addEventListener(
    "pointermove",
    (event) => {
        if (event.pointerType === "touch") return;
        wake();
        if (presenter || state.blackout || overview.open || shortcutsDialog.open) return;
        const near =
            toolbar.contains(event.target as Node) || event.clientY >= innerHeight - hotZone();
        if (near === nearToolbar) return;
        nearToolbar = near;
        if (near) {
            clearTimeout(toolbarTimer);
            showToolbar(true);
        } else {
            hideToolbarSoon();
        }
    },
    { passive: true },
);

window.addEventListener("mouseout", (event) => {
    if (event.relatedTarget) return;
    nearToolbar = false;
    hideToolbarSoon(600);
});

// Popover positioning fallback (only runs when CSS Anchor Positioning is missing)
function positionPopoverFallback(
    trigger: HTMLElement,
    panel: HTMLElement,
    preferAbove: boolean,
): void {
    if (CSS.supports("position-area", "block-end")) return;
    const t = trigger.getBoundingClientRect();
    const m = panel.getBoundingClientRect();
    const left = Math.max(8, Math.min(t.right - m.width, innerWidth - m.width - 8));
    let top: number;
    if (preferAbove) {
        top = t.top - m.height - 8;
        if (top < 8) top = Math.min(innerHeight - m.height - 8, t.bottom + 8);
    } else {
        top = t.bottom + 8;
        if (top + m.height > innerHeight - 8) top = Math.max(8, t.top - m.height - 8);
    }
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
}

menuPanel.addEventListener("beforetoggle", (event) => {
    if ((event as ToggleEvent).newState !== "open") return;
    hideTip();
});
menuPanel.addEventListener("toggle", (event) => {
    const open = (event as ToggleEvent).newState === "open";
    menuButton.setAttribute("aria-expanded", String(open));
    if (open) {
        positionPopoverFallback(menuButton, menuPanel, true);
        clearTimeout(toolbarTimer);
        showToolbar(true);
    } else {
        hideToolbarSoon();
    }
});

layoutPanel.addEventListener("toggle", (event) => {
    const open = (event as ToggleEvent).newState === "open";
    layoutButton.setAttribute("aria-expanded", String(open));
    if (open) {
        hideTip();
        positionPopoverFallback(layoutButton, layoutPanel, false);
    }
});

// Touch: tap toggles toolbar; horizontal swipe moves between slides.
let touchStart: { id: number; x: number; y: number } | null = null;
stage.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    touchStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
});
stage.addEventListener("pointercancel", () => {
    touchStart = null;
});
stage.addEventListener("pointerup", (event) => {
    if (!touchStart || touchStart.id !== event.pointerId) return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = null;
    if (!state.laser && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        move(dx < 0 ? 1 : -1);
        return;
    }
    if (Math.hypot(dx, dy) > 10 || (event.target as Element).closest("a,button")) return;
    if (root.classList.contains("presenit-toolbar-shown")) showToolbar(false);
    else peekToolbar(4000);
});

blackout.addEventListener("click", () => {
    state.blackout = false;
    update();
});

// ---------------------------------------------------------------------------
// Tooltips (lightweight hover/focus top-layer hint, zero polyfill bloat)
// ---------------------------------------------------------------------------
let tipTimer = 0;
let tipTarget: HTMLElement | null = null;

function hideTip(): void {
    clearTimeout(tipTimer);
    tipTarget = null;
    if (isPopoverOpen(tooltip) && typeof tooltip.hidePopover === "function") {
        tooltip.hidePopover();
    }
}

function showTip(target: HTMLElement, delay: number): void {
    clearTimeout(tipTimer);
    tipTimer = window.setTimeout(() => {
        if (!target.isConnected || (menuOpen() && toolbar.contains(target))) return;
        tipTarget = target;
        tooltip.replaceChildren(target.dataset.tip ?? "");
        if (target.dataset.key) tooltip.append(el("kbd", "", target.dataset.key));
        if (!isPopoverOpen(tooltip) && typeof tooltip.showPopover === "function") {
            tooltip.showPopover();
        }
        const anchor = target.getBoundingClientRect();
        const box = tooltip.getBoundingClientRect();
        const left = Math.max(
            8,
            Math.min(anchor.left + anchor.width / 2 - box.width / 2, innerWidth - box.width - 8),
        );
        const above = anchor.top - box.height - 8;
        tooltip.style.left = `${left}px`;
        tooltip.style.top = `${above >= 8 ? above : anchor.bottom + 8}px`;
    }, delay);
}

const hoverCapable = matchMedia("(hover: hover)");
document.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch" || !hoverCapable.matches) return;
    const target = (event.target as Element).closest<HTMLElement>("[data-tip]");
    if (!target || target === tipTarget) return;
    showTip(target, tipTarget ? 0 : 400);
});
document.addEventListener("pointerout", (event) => {
    const target = (event.target as Element).closest<HTMLElement>("[data-tip]");
    if (target && !target.contains(event.relatedTarget as Node)) hideTip();
});
document.addEventListener("focusin", (event) => {
    const target = (event.target as Element).closest<HTMLElement>("[data-tip]");
    if (target?.matches(":focus-visible")) showTip(target, 250);
});
document.addEventListener("focusout", hideTip);
document.addEventListener("pointerdown", hideTip);

// ---------------------------------------------------------------------------
// Laser, BroadcastChannel sync (with ping/pong heartbeat), and keyboard
// ---------------------------------------------------------------------------
let lastLaser = 0;
stage.addEventListener("pointermove", (event) => {
    if (!state.laser || slides.length === 0 || performance.now() - lastLaser < 20) return;
    lastLaser = performance.now();
    const rect = slides[state.index]!.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const pos = x >= 0 && x <= 1 && y >= 0 && y <= 1 ? { x, y } : null;
    showLaser(pos);
    channel?.postMessage({ type: "laser", position: pos, from: tabId });
});
stage.addEventListener("pointerleave", () => {
    hideLaser();
    channel?.postMessage({ type: "laser", position: null, from: tabId });
});

function showLaser(pos: { x: number; y: number } | null): void {
    if (!pos || !state.laser || slides.length === 0) {
        hideLaser();
        return;
    }
    const rect = slides[state.index]!.getBoundingClientRect();
    dot.hidden = false;
    dot.style.left = `${rect.left + pos.x * rect.width}px`;
    dot.style.top = `${rect.top + pos.y * rect.height}px`;
}

// Peer heartbeat tracking for live Synced / Standalone badge
const peers = new Map<string, number>();
let lastRenderedSynced: boolean | null = null;
let synced = false;

function recordPeer(from: unknown): void {
    const key = typeof from === "string" && from ? from : "__peer__";
    peers.set(key, Date.now());
    renderSyncStatus();
}

function renderSyncStatus(): void {
    const now = Date.now();
    for (const [id, seenAt] of peers) {
        if (now - seenAt > PEER_TIMEOUT_MS) peers.delete(id);
    }
    const isSynced = peers.size > 0;
    if (isSynced === lastRenderedSynced) return;
    lastRenderedSynced = isSynced;
    syncBadge.dataset.synced = String(isSynced);
    syncText.textContent = isSynced ? "Synced" : "Standalone";
    setIcon(syncBadge, isSynced ? "check" : "unlink");
}

channel?.addEventListener("message", (event) => {
    const message = event.data as {
        type?: string;
        from?: string;
        state?: State;
        position?: { x: number; y: number } | null;
    } | null;
    if (!message || typeof message !== "object") return;

    if (message.type === "hello") {
        recordPeer(message.from);
        if (!presenter) channel.postMessage({ type: "state", state, from: tabId });
        else channel.postMessage({ type: "pong", from: tabId });
        return;
    }
    if (message.type === "ping") {
        recordPeer(message.from);
        channel.postMessage({ type: "pong", from: tabId });
        return;
    }
    if (message.type === "pong") {
        recordPeer(message.from);
        return;
    }
    if (message.type === "bye") {
        if (typeof message.from === "string") peers.delete(message.from);
        renderSyncStatus();
        if (presenter && peers.size === 0) {
            channel.postMessage({ type: "ping", from: tabId });
        }
        return;
    }
    if (message.type === "state") {
        recordPeer(message.from);
        const incoming = message.state;
        if (
            !incoming ||
            !Number.isInteger(incoming.index) ||
            incoming.index < 0 ||
            incoming.index >= slides.length ||
            !Number.isInteger(incoming.step) ||
            incoming.step < 0 ||
            incoming.step > maxStep(incoming.index)
        ) {
            return;
        }
        state = {
            index: incoming.index,
            step: incoming.step,
            blackout: incoming.blackout === true,
            laser: incoming.laser === true,
        };
        update(false, !presenter || synced);
        synced = true;
        return;
    }
    if (message.type === "laser") {
        const p = message.position;
        if (
            p === null ||
            (p !== undefined &&
                Number.isFinite(p.x) &&
                Number.isFinite(p.y) &&
                p.x >= 0 &&
                p.x <= 1 &&
                p.y >= 0 &&
                p.y <= 1)
        ) {
            showLaser(p);
        }
    }
});

window.addEventListener("hashchange", () => {
    navigate((Number.parseInt(location.hash.slice(1), 10) || 1) - 1);
});

window.addEventListener("keydown", (event) => {
    const target = event.target as HTMLElement | null;
    if (
        target?.closest('input,textarea,select,[contenteditable="true"]') ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
    ) {
        return;
    }
    if (event.key === "Escape") {
        hideTip();
        if (overview.open || shortcutsDialog.open) return;
        if (state.blackout) {
            state.blackout = false;
            update();
            return;
        }
        const active = document.activeElement as HTMLElement | null;
        if (!presenter && !menuOpen() && active && toolbar.contains(active)) {
            active.blur();
            nearToolbar = false;
            showToolbar(false);
        }
        return;
    }
    if (overview.open || shortcutsDialog.open) return;

    // Allow toolbar roving focus to handle horizontal arrow & Home/End keys
    if (
        target &&
        toolbar.contains(target) &&
        !menuPanel.contains(target) &&
        (event.key === "ArrowLeft" ||
            event.key === "ArrowRight" ||
            event.key === "Home" ||
            event.key === "End")
    ) {
        return;
    }
    if (target?.closest("button,a,summary") && (event.key === " " || event.key === "Enter")) {
        return;
    }

    if (event.key === "?") {
        event.preventDefault();
        openShortcuts();
        return;
    }

    const key = event.key.toLowerCase();
    const actions: Record<string, () => void> = {
        arrowright: () => move(1),
        " ": () => move(1),
        enter: () => move(1),
        arrowleft: () => move(-1),
        pagedown: () => move(1),
        pageup: () => move(-1),
        home: () => navigate(0),
        end: () => navigate(slides.length - 1),
        o: () => openOverview(),
        p: () => openPresenter(),
        f: () => {
            void toggleFullscreen();
        },
        l: () => laserButton.click(),
        b: () => toggleBlackout(),
        ".": () => toggleBlackout(),
        t: () => {
            if (presenter) pauseButton.click();
        },
        r: () => {
            if (presenter) resetButton.click();
        },
    };
    const action = actions[key];
    if (action) {
        event.preventDefault();
        action();
    }
});

const timerInterval = window.setInterval(() => {
    renderTimer();
    renderSyncStatus();
}, 250);

const pingInterval = presenter
    ? window.setInterval(() => {
          channel?.postMessage({ type: "ping", from: tabId });
      }, PING_INTERVAL_MS)
    : 0;

window.addEventListener("pagehide", () => {
    channel?.postMessage({ type: "bye", from: tabId });
    channel?.close();
    observer.disconnect();
    clearInterval(timerInterval);
    if (pingInterval) clearInterval(pingInterval);
});

// ---------------------------------------------------------------------------
// Bootstrap
// ---------------------------------------------------------------------------
root.classList.toggle("is-presenter", presenter);
root.style.setProperty("--presenit-aspect", `${config.width} / ${config.height}`);
root.style.setProperty("--presenit-total-digits", String(digits));
root.style.setProperty("--presenit-fragment-duration", config.animation.duration + "s");
root.style.setProperty("--presenit-anim-duration", config.animation.duration + "s");
root.classList.add("presenit-ready");
if (presenter) applyLayout(currentLayout, false, false);

renderTimer();
renderSyncStatus();
update(false);
channel?.postMessage({ type: "hello", from: tabId });
channel?.postMessage({ type: "ping", from: tabId });

// Once-per-tab subtle toolbar discovery peek in audience mode
if (!presenter) {
    const seen = readStorage(sessionStorage, TOOLBAR_HINT_STORAGE_KEY) === "1";
    writeStorage(sessionStorage, TOOLBAR_HINT_STORAGE_KEY, "1");
    if (!seen) peekToolbar(2500);
}

// Print / PDF: un-inert all slides and reveal all fragments cleanly
window.addEventListener("beforeprint", () => {
    closeMenu();
    if (isPopoverOpen(layoutPanel) && typeof layoutPanel.hidePopover === "function") {
        layoutPanel.hidePopover();
    }
    hideTip();
    slides.forEach((slide) => {
        slide.inert = false;
        slide.querySelectorAll<HTMLElement>("[inert]").forEach((node) => {
            node.inert = false;
        });
    });
});
window.addEventListener("afterprint", () => update(false));
