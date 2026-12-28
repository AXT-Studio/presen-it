import { useSignal } from "@preact/signals";
import { useEffect, useRef } from "preact/hooks";
import { messages } from "../i18n.ts";
import { CheckIcon, CopyIcon } from "./Icons.tsx";

interface CopyButtonProps {
    text: string;
    label: string;
    size?: number;
}

type CopyState = "idle" | "copied" | "failed";

let lastCopyAnnouncement = "";

function legacyCopy(text: string): boolean {
    const previousFocus = document.activeElement;
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
    document.body.append(field);
    field.select();
    try {
        return document.execCommand("copy");
    } finally {
        field.remove();
        if (previousFocus instanceof HTMLElement) {
            previousFocus.focus({ preventScroll: true });
        }
    }
}

export function CopyButton({ text, label, size = 14 }: CopyButtonProps) {
    const state = useSignal<CopyState>("idle");
    const tipText = useSignal("");
    const timerRef = useRef<number | undefined>(undefined);

    useEffect(() => {
        return () => {
            if (timerRef.current !== undefined) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    const report = (ok: boolean): void => {
        if (timerRef.current !== undefined) {
            window.clearTimeout(timerRef.current);
        }

        const copyMsgs = messages.value.copy;
        let msg = ok ? copyMsgs.copied : copyMsgs.failed;
        if (msg === lastCopyAnnouncement) {
            msg += "\u00A0";
        }
        lastCopyAnnouncement = msg;

        state.value = ok ? "copied" : "failed";
        tipText.value = "";
        requestAnimationFrame(() => {
            tipText.value = msg;
        });

        timerRef.current = window.setTimeout(() => {
            state.value = "idle";
            tipText.value = "";
        }, 2000);
    };

    const handleClick = async (): Promise<void> => {
        const trimmed = text.trim();
        if (!trimmed) return;

        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(trimmed);
            } else if (!legacyCopy(trimmed)) {
                throw new Error("Copy failed");
            }
            report(true);
        } catch {
            report(legacyCopy(trimmed));
        }
    };

    return (
        <span class="copy">
            <button
                type="button"
                class="copy-button"
                aria-label={label}
                data-copied={state.value === "copied" ? "" : undefined}
                data-failed={state.value === "failed" ? "" : undefined}
                onClick={() => {
                    void handleClick();
                }}
            >
                <CopyIcon size={size} />
                <CheckIcon size={size} />
            </button>
            <span class="copy-tip" role="status">
                {tipText.value}
            </span>
        </span>
    );
}
