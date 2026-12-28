/**
 * Inline geometric SVG icon paths (24x24 viewBox, stroke-based).
 * Drawn specifically for the viewer chrome so zero icon packages are bundled.
 */
export const ICONS = {
    previous: '<path d="M15 18l-6-6 6-6"/>',
    next: '<path d="M9 18l6-6-6-6"/>',
    overview:
        '<rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/>',
    laser: '<circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
    expand: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
    shrink: '<path d="M9 4v5H4M15 4v5h5M20 15h-5v5M4 15h5v5"/>',
    more: '<circle cx="12" cy="5.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="18.5" r="1.4" fill="currentColor" stroke="none"/>',
    presenter:
        '<rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M8 20.5h8M12 17v3.5M14 4v13M6.5 8.5h4.5M6.5 11.5h3"/>',
    blackout:
        '<rect x="3" y="4" width="18" height="13" rx="1.5" fill="currentColor"/><path d="M8 20.5h8M12 17v3.5"/>',
    print: '<path d="M6.5 9V3.5h11V9"/><path d="M6.5 17H4.5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h15a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2"/><rect x="6.5" y="14" width="11" height="6.5" rx="0.5"/>',
    keyboard:
        '<rect x="2.5" y="5.5" width="19" height="13" rx="1.5"/><path d="M6 9.5h1M10 9.5h1M14 9.5h1M17.5 9.5h.5M6 12.5h1M10 12.5h1M14 12.5h1M17.5 12.5h.5M7.5 15.5h9"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    pause: '<rect x="6.5" y="5" width="3.5" height="14" rx="0.75" fill="currentColor" stroke="none"/><rect x="14" y="5" width="3.5" height="14" rx="0.75" fill="currentColor" stroke="none"/>',
    play: '<path d="M7.5 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8a.8.8 0 0 0-1.2.7z" fill="currentColor" stroke="none"/>',
    reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 3.5v4h4"/>',
    layout: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M13 4v16M13 11.5h8"/>',
    exit: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l-5-5 5-5M5 12h11"/>',
    chevronDown: '<path d="M7 10l5 5 5-5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    unlink: '<path d="M18.84 12.25l1.72-1.71a4.5 4.5 0 0 0-6.36-6.36l-1.71 1.71M5.16 11.75l-1.72 1.71a4.5 4.5 0 0 0 6.36 6.36l1.71-1.71M8 2v2M2 8h2M20 16h2M16 20v2"/>',
} as const;

export type IconName = keyof typeof ICONS;
