import { ICONS, type IconName } from "./icons.ts";

export interface ShortcutMeta {
    /** Value for `aria-keyshortcuts`. */
    aria: string;
    /** Key label rendered inside tooltips, menus, and shortcut sheets. */
    label: string;
}

export function el<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    className = "",
    text?: string,
): HTMLElementTagNameMap[K] {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

export function icon(name: IconName): SVGSVGElement {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "presenit-icon");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    // Static markup from ICONS only; never user content.
    svg.innerHTML = ICONS[name];
    return svg;
}

export function setIcon(target: HTMLElement, name: IconName): void {
    const existing = target.querySelector("svg.presenit-icon");
    if (existing) existing.replaceWith(icon(name));
    else target.prepend(icon(name));
}

export function createButton(
    label: string,
    action: () => void,
    parent: HTMLElement,
    shortcut?: ShortcutMeta,
): HTMLButtonElement {
    const node = el("button", "", label);
    node.type = "button";
    node.setAttribute("aria-label", label);
    if (shortcut) node.setAttribute("aria-keyshortcuts", shortcut.aria);
    node.addEventListener("click", () => {
        if (node.getAttribute("aria-disabled") !== "true") action();
    });
    parent.append(node);
    return node;
}

export function createIconButton(
    label: string,
    glyph: IconName,
    action: () => void,
    parent: HTMLElement,
    shortcut?: ShortcutMeta,
): HTMLButtonElement {
    const node = createButton(label, action, parent, shortcut);
    node.className = "presenit-icon-button";
    node.replaceChildren(icon(glyph));
    node.dataset.tip = label;
    if (shortcut) node.dataset.key = shortcut.label;
    return node;
}

/**
 * Light-dismiss fallback for browsers without native `<dialog closedby="any">`
 * (notably Safari). Tracks both pointerdown and pointerup outside the dialog
 * box so dragging a selection from inside to the backdrop never closes it.
 */
export function wireDialogLightDismiss(dialog: HTMLDialogElement): void {
    if ("closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (event: PointerEvent): boolean => {
        const rect = dialog.getBoundingClientRect();
        return (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
        );
    };

    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (event) => {
        pressedOutside = event.target === dialog && isOutside(event);
    });
    dialog.addEventListener("pointerup", (event) => {
        if (pressedOutside && event.target === dialog && isOutside(event)) {
            dialog.close();
        }
        pressedOutside = false;
    });
}

export function isPopoverOpen(node: HTMLElement): boolean {
    try {
        return node.matches(":popover-open");
    } catch {
        return node.classList.contains(":popover-open");
    }
}
