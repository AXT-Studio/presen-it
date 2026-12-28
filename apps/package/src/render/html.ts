import type { Element, Nodes as HastNode } from "hast";
import { toHtml } from "hast-util-to-html";
import type { Root, RootContent } from "mdast";
import { toHast } from "mdast-util-to-hast";
import type { Column, Deck, DeckConfig, Diagnostic, Slide } from "../types.ts";
import { transformAlertBlockquotes } from "./alert.ts";
import { enrichRichContent, KATEX_CSS_URL, type RichRenderOptions } from "./rich.ts";

export type RenderedSlide = {
    html: string;
    notes: string | null;
    maxStep: number;
};

export type RenderResult = {
    slides: RenderedSlide[];
    css: string;
    config: DeckConfig;
    hasMath: boolean;
};

const VALID_TABLE_ALIGNS = new Set(["left", "center", "right"]);

function escapeHtml(text: string): string {
    return text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

function sanitizeNodes(nodes: RootContent[], rawHTML: boolean): RootContent[] {
    return nodes.flatMap((node): RootContent[] => {
        if (node.type === "html") {
            if (node.value.trim().startsWith("<!--")) return [];
            if (
                rawHTML ||
                (node.data as { presenitGenerated?: boolean } | undefined)?.presenitGenerated
            ) {
                return [node];
            }
            return [{ type: "text", value: node.value } as unknown as RootContent];
        }
        if (
            "url" in node &&
            typeof node.url === "string" &&
            /^(?:javascript|vbscript|data):/i.test(
                Array.from(node.url)
                    .filter((char) => char.charCodeAt(0) > 32)
                    .join(""),
            )
        ) {
            node = { ...node, url: "" };
        }
        if ("children" in node && Array.isArray(node.children)) {
            return [
                {
                    ...node,
                    children: sanitizeNodes(node.children as RootContent[], rawHTML),
                } as RootContent,
            ];
        }
        return [node];
    });
}

function applyTableCellAlignment(node: HastNode): void {
    if (node.type === "element") {
        const el = node as Element;
        if (el.tagName === "th" || el.tagName === "td") {
            const rawAlign = el.properties?.align;
            if (typeof rawAlign === "string") {
                const align = rawAlign.toLowerCase();
                if (VALID_TABLE_ALIGNS.has(align)) {
                    const existingStyle =
                        typeof el.properties.style === "string" ? el.properties.style.trim() : "";
                    const nextStyle = existingStyle
                        ? `${existingStyle.replace(/;+$/, "")}; text-align: ${align}`
                        : `text-align: ${align}`;
                    el.properties.style = nextStyle;
                    delete el.properties.align;
                }
            }
        }
    }
    if ("children" in node && Array.isArray(node.children)) {
        for (const child of node.children) {
            applyTableCellAlignment(child);
        }
    }
}

async function mdastToHtml(
    nodes: RootContent[],
    rawHTML: boolean,
    theme: DeckConfig["theme"],
    mathState: { hasMath: boolean },
    richOptions: RichRenderOptions,
): Promise<string> {
    if (nodes.length === 0) {
        return "";
    }

    const sanitized = sanitizeNodes(nodes, rawHTML);
    const enriched = await enrichRichContent(sanitized, theme, richOptions);
    if (enriched.hasMath) {
        mathState.hasMath = true;
    }

    const root: Root = { type: "root", children: transformAlertBlockquotes(enriched.nodes) };
    const allowDangerousHtml = rawHTML || enriched.hasEnrichedHtml || enriched.hasMath;
    const hast = toHast(root, {
        allowDangerousHtml,
    });
    if (!hast || hast.type !== "root") {
        return "";
    }

    applyTableCellAlignment(hast);

    return toHtml(hast, {
        allowDangerousHtml,
    });
}

async function renderColumn(
    column: Column,
    rawHTML: boolean,
    theme: DeckConfig["theme"],
    mathState: { hasMath: boolean },
    richOptions: RichRenderOptions,
): Promise<string> {
    const classes = ["presenit-column"];
    if (column.align.centerX) {
        classes.push("presenit-column--center-x");
    }
    if (column.align.centerY) {
        classes.push("presenit-column--center-y");
    }

    const content = await mdastToHtml(column.children, rawHTML, theme, mathState, richOptions);
    return `<div class="${classes.join(" ")}">${content}</div>`;
}

async function renderHeader(
    slide: Slide,
    rawHTML: boolean,
    theme: DeckConfig["theme"],
    mathState: { hasMath: boolean },
    richOptions: RichRenderOptions,
): Promise<string> {
    if (!slide.header) {
        return "";
    }
    const html = await mdastToHtml([slide.header], rawHTML, theme, mathState, richOptions);
    return `<header class="presenit-slide-header">${html}</header>`;
}

export async function renderSlideHtml(
    slide: Slide,
    index: number,
    total: number,
    rawHTML: boolean,
    theme: DeckConfig["theme"],
    footer: string,
    mathState: { hasMath: boolean },
    richOptions: RichRenderOptions = {},
): Promise<string> {
    const header = await renderHeader(slide, rawHTML, theme, mathState, richOptions);
    const columns = (
        await Promise.all(
            slide.columns.map((column) =>
                renderColumn(column, rawHTML, theme, mathState, richOptions),
            ),
        )
    ).join("");
    const number = `<div class="presenit-slide-number">${index + 1} / ${total}</div>`;
    const footerHtml = footer
        ? `<div class="presenit-slide-footer">${escapeHtml(footer)}</div>`
        : "";

    return [
        `<section class="presenit-slide" data-slide-index="${index}" data-presenit-max-step="${slide.maxStep}" aria-label="Slide ${index + 1} of ${total}">`,
        header,
        `<div class="presenit-slide-body">${columns}</div>`,
        footerHtml,
        number,
        `</section>`,
    ].join("");
}

export function renderDeckHtml(
    deck: Deck,
    css: string,
    slidesHtml: string,
    hasMath: boolean,
): string {
    const katexLink = hasMath
        ? `<link rel="stylesheet" href="${KATEX_CSS_URL}" crossorigin="anonymous">`
        : "";

    return [
        `<div class="presenit-deck" data-theme="${escapeHtml(deck.config.theme)}" style="--presenit-slide-width:${deck.config.width}px;--presenit-slide-height:${deck.config.height}px;">`,
        katexLink,
        `<style>${css}</style>`,
        slidesHtml,
        `</div>`,
    ].join("\n");
}

export async function renderDeckSlides(
    deck: Deck,
    options: { diagnostics?: Diagnostic[] } = {},
): Promise<{
    slides: RenderedSlide[];
    hasMath: boolean;
}> {
    const mathState = { hasMath: false };
    const mermaidCounter = { count: 0 };
    const richOptions: RichRenderOptions = {
        hue: deck.config.hue,
        fontFamily: deck.config.fontFamily.sans,
        fontSize: deck.config.fontSize,
        diagnostics: options.diagnostics ?? deck.diagnostics,
        mermaidCounter,
    };

    const slides = await Promise.all(
        deck.slides.map(async (slide, index) => ({
            html: await renderSlideHtml(
                slide,
                index,
                deck.slides.length,
                deck.config.rawHTML,
                deck.config.theme,
                deck.config.footer,
                mathState,
                richOptions,
            ),
            notes: slide.notes,
            maxStep: slide.maxStep,
        })),
    );

    return { slides, hasMath: mathState.hasMath };
}
