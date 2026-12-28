import { useSignal } from "@preact/signals";
import { miniConfigSnippet, miniMarkdownSnippets } from "virtual:website/highlighted-code";
import { messages } from "../i18n.ts";
import { ChevronLeftIcon, ChevronRightIcon, NoteIcon } from "./Icons.tsx";

const TOTAL_SLIDES = 4;
const SLIDE_MAX_STEPS = [0, 2, 0, 0] as const;
const HUES = ["30", "150", "210"] as const;

type StageHue = (typeof HUES)[number];
type StageTheme = "light" | "dark";

function pad2(n: number): string {
    return String(n).padStart(2, "0");
}

export function MiniDeck() {
    const slideIndex = useSignal(0);
    const revealStep = useSignal(0);
    const stageHue = useSignal<StageHue>("210");
    const stageTheme = useSignal<StageTheme>("light");
    const noteOpen = useSignal(false);
    const announced = useSignal("");

    const t = messages.value.miniDeck;
    const idx = slideIndex.value;
    const step = revealStep.value;
    const maxStep = SLIDE_MAX_STEPS[idx] ?? 0;

    const announce = (nextIdx: number, nextStep: number): void => {
        const nextMax = SLIDE_MAX_STEPS[nextIdx] ?? 0;
        const deckMsgs = messages.value.miniDeck;
        announced.value =
            nextMax > 0
                ? deckMsgs.statusStep(nextIdx + 1, TOTAL_SLIDES, nextStep, nextMax)
                : deckMsgs.statusSlide(nextIdx + 1, TOTAL_SLIDES);
    };

    const goNext = (): void => {
        const curIdx = slideIndex.value;
        const curStep = revealStep.value;
        const curMax = SLIDE_MAX_STEPS[curIdx] ?? 0;
        if (curStep < curMax) {
            const nextStep = curStep + 1;
            revealStep.value = nextStep;
            announce(curIdx, nextStep);
            return;
        }
        const nextIdx = (curIdx + 1) % TOTAL_SLIDES;
        slideIndex.value = nextIdx;
        revealStep.value = 0;
        announce(nextIdx, 0);
    };

    const goPrev = (): void => {
        const curIdx = slideIndex.value;
        const curStep = revealStep.value;
        if (curStep > 0) {
            const nextStep = curStep - 1;
            revealStep.value = nextStep;
            announce(curIdx, nextStep);
            return;
        }
        const nextIdx = (curIdx - 1 + TOTAL_SLIDES) % TOTAL_SLIDES;
        const nextMax = SLIDE_MAX_STEPS[nextIdx] ?? 0;
        slideIndex.value = nextIdx;
        revealStep.value = nextMax;
        announce(nextIdx, nextMax);
    };

    const handleKeyDown = (event: KeyboardEvent): void => {
        const target = event.target;
        if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;

        switch (event.key) {
            case "ArrowRight":
            case "PageDown":
                event.preventDefault();
                goNext();
                break;
            case " ":
                if (target instanceof HTMLButtonElement) return;
                event.preventDefault();
                goNext();
                break;
            case "ArrowLeft":
            case "PageUp":
                event.preventDefault();
                goPrev();
                break;
            case "Home":
                event.preventDefault();
                slideIndex.value = 0;
                revealStep.value = 0;
                announce(0, 0);
                break;
            case "End": {
                event.preventDefault();
                const last = TOTAL_SLIDES - 1;
                const lastMax = SLIDE_MAX_STEPS[last] ?? 0;
                slideIndex.value = last;
                revealStep.value = lastMax;
                announce(last, lastMax);
                break;
            }
            case "n":
            case "N":
                if (slideIndex.value === 3) {
                    event.preventDefault();
                    noteOpen.value = !noteOpen.value;
                }
                break;
            default:
                break;
        }
    };

    const slideShare = 1 / TOTAL_SLIDES;
    const stepFraction = maxStep > 0 ? step / maxStep : 1;
    const pct = ((idx + stepFraction) / TOTAL_SLIDES) * 100;
    const progressPct =
        idx === 0 ? slideShare * 100 : Math.max(slideShare * 50, Math.min(100, pct));

    const hueLabelMap: Record<StageHue, string> = {
        "30": t.hueOrangeLabel,
        "150": t.hueEmeraldLabel,
        "210": t.hueBlueLabel,
    };

    return (
        <div class="stage-shell">
            <span class="crosshair crosshair-tl" aria-hidden="true" />
            <span class="crosshair crosshair-tr" aria-hidden="true" />
            <span class="crosshair crosshair-bl" aria-hidden="true" />
            <span class="crosshair crosshair-br" aria-hidden="true" />

            <div
                class="mini-deck"
                data-stage-theme={stageTheme.value}
                style={{ "--stage-hue": stageHue.value }}
                tabIndex={0}
                role="region"
                aria-label={t.regionLabel}
                onKeyDown={handleKeyDown}
            >
                <div class="mini-progress" aria-hidden="true">
                    <div class="mini-progress-bar" style={{ inlineSize: `${progressPct}%` }} />
                </div>

                <div class="mini-viewport">
                    {/* Slide 1: Title / Blueprint */}
                    <article
                        class={`mini-slide${idx === 0 ? " is-active" : ""}`}
                        hidden={idx !== 0}
                    >
                        <div class="mini-slide-bg-grid" aria-hidden="true" />
                        <div class="mini-slide-body is-center-y">
                            <p class="mini-eyebrow">Presen&apos;it!</p>
                            <h2 class="mini-h1">What is &quot;AyaExpTech Presen&apos;it!&quot;?</h2>
                            <p class="mini-lead">{t.slide1Lead}</p>
                        </div>
                        <footer class="mini-slide-foot" aria-hidden="true">
                            <span>Presen&apos;it!</span>
                            <span class="tabular">1 / {TOTAL_SLIDES}</span>
                        </footer>
                    </article>

                    {/* Slide 2: Reveal steps */}
                    <article
                        class={`mini-slide${idx === 1 ? " is-active" : ""}`}
                        hidden={idx !== 1}
                    >
                        <header class="mini-slide-head">
                            <h2>Progressive reveal steps</h2>
                        </header>
                        <div class="mini-slide-body">
                            <div class="mini-cols">
                                <div class="mini-col">
                                    <ul class="mini-reveal-list">
                                        <li>{t.slide2Bullets.step0}</li>
                                        <li class={step < 1 ? "is-concealed" : undefined}>
                                            {t.slide2Bullets.step1Prefix}
                                            <code>&lt;!-- presen-it! reveal --&gt;</code>
                                            {t.slide2Bullets.step1Suffix}
                                        </li>
                                        <li class={step < 2 ? "is-concealed" : undefined}>
                                            {t.slide2Bullets.step2Prefix}
                                            <code>at=N</code>
                                            {t.slide2Bullets.step2Suffix}
                                        </li>
                                    </ul>
                                </div>
                                <div class="mini-col mini-code-col">
                                    <div
                                        class="mini-pre-wrap"
                                        dangerouslySetInnerHTML={{
                                            __html: miniMarkdownSnippets[stageTheme.value][
                                                stageHue.value
                                            ],
                                        }}
                                    />
                                </div>
                            </div>
                            <p class="mini-step-hint">
                                {idx === 1 && step < SLIDE_MAX_STEPS[1]
                                    ? t.slide2HintNext(step + 1, SLIDE_MAX_STEPS[1])
                                    : t.slide2HintDone}
                            </p>
                        </div>
                        <footer class="mini-slide-foot" aria-hidden="true">
                            <span>Presen&apos;it!</span>
                            <span class="tabular">2 / {TOTAL_SLIDES}</span>
                        </footer>
                    </article>

                    {/* Slide 3: Aligned GFM table + syntax-highlighted snippet */}
                    <article
                        class={`mini-slide${idx === 2 ? " is-active" : ""}`}
                        hidden={idx !== 2}
                    >
                        <header class="mini-slide-head">
                            <h2>Aligned tables and Shiki code</h2>
                        </header>
                        <div class="mini-slide-body">
                            <div class="mini-cols">
                                <div class="mini-col">
                                    <table class="mini-table">
                                        <thead>
                                            <tr>
                                                <th class="align-left">
                                                    {t.slide3TableHeaders[0]}
                                                </th>
                                                <th class="align-right">
                                                    {t.slide3TableHeaders[1]}
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td class="align-left">{t.slide3Rows.slides}</td>
                                                <td class="align-right">Vite</td>
                                            </tr>
                                            <tr>
                                                <td class="align-left">{t.slide3Rows.diagrams}</td>
                                                <td class="align-right">Mermaid</td>
                                            </tr>
                                            <tr>
                                                <td class="align-left">{t.slide3Rows.ogp}</td>
                                                <td class="align-right">Takumi</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                                <div class="mini-col mini-code-col">
                                    <div
                                        class="mini-pre-wrap"
                                        dangerouslySetInnerHTML={{
                                            __html: miniConfigSnippet.html,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                        <footer class="mini-slide-foot" aria-hidden="true">
                            <span>Presen&apos;it!</span>
                            <span class="tabular">3 / {TOTAL_SLIDES}</span>
                        </footer>
                    </article>

                    {/* Slide 4: Mermaid + math + speaker note indicator */}
                    <article
                        class={`mini-slide${idx === 3 ? " is-active" : ""}`}
                        hidden={idx !== 3}
                    >
                        <header class="mini-slide-head">
                            <h2>Mermaid diagrams, TeX math, and notes</h2>
                        </header>
                        <div class="mini-slide-body">
                            <div class="mini-cols">
                                <div class="mini-col mini-diagram-box">
                                    <svg
                                        class="mini-mermaid-svg"
                                        viewBox="0 0 360 120"
                                        role="img"
                                        aria-label={t.slide4DiagramLabel}
                                    >
                                        <defs>
                                            <marker
                                                id="mini-arrow"
                                                viewBox="0 0 10 10"
                                                refX="8"
                                                refY="5"
                                                markerWidth="6"
                                                markerHeight="6"
                                                orient="auto-start-reverse"
                                            >
                                                <path
                                                    d="M0 1L10 5L0 9z"
                                                    fill="var(--stage-ink-muted)"
                                                />
                                            </marker>
                                        </defs>
                                        <line
                                            x1="92"
                                            y1="60"
                                            x2="128"
                                            y2="60"
                                            stroke="var(--stage-ink-muted)"
                                            stroke-width="1.5"
                                            marker-end="url(#mini-arrow)"
                                        />
                                        <line
                                            x1="224"
                                            y1="44"
                                            x2="262"
                                            y2="34"
                                            stroke="var(--stage-ink-muted)"
                                            stroke-width="1.5"
                                            marker-end="url(#mini-arrow)"
                                        />
                                        <line
                                            x1="224"
                                            y1="76"
                                            x2="262"
                                            y2="86"
                                            stroke="var(--stage-ink-muted)"
                                            stroke-width="1.5"
                                            marker-end="url(#mini-arrow)"
                                        />
                                        <rect
                                            x="8"
                                            y="40"
                                            width="84"
                                            height="40"
                                            rx="4"
                                            fill="var(--stage-accent-soft)"
                                            stroke="var(--stage-accent)"
                                            stroke-width="1.5"
                                        />
                                        <text
                                            x="50"
                                            y="64"
                                            text-anchor="middle"
                                            fill="var(--stage-ink)"
                                            font-size="12"
                                            font-family="var(--font-mono)"
                                        >
                                            index.md
                                        </text>
                                        <rect
                                            x="132"
                                            y="40"
                                            width="92"
                                            height="40"
                                            rx="4"
                                            fill="var(--stage-surface-alt)"
                                            stroke="var(--stage-border)"
                                            stroke-width="1.5"
                                        />
                                        <text
                                            x="178"
                                            y="64"
                                            text-anchor="middle"
                                            fill="var(--stage-ink)"
                                            font-size="12"
                                            font-family="var(--font-mono)"
                                        >
                                            vite build
                                        </text>
                                        <rect
                                            x="266"
                                            y="14"
                                            width="86"
                                            height="36"
                                            rx="4"
                                            fill="var(--stage-surface-alt)"
                                            stroke="var(--stage-border)"
                                            stroke-width="1.5"
                                        />
                                        <text
                                            x="309"
                                            y="36"
                                            text-anchor="middle"
                                            fill="var(--stage-ink)"
                                            font-size="11.5"
                                            font-family="var(--font-mono)"
                                        >
                                            index.html
                                        </text>
                                        <rect
                                            x="266"
                                            y="70"
                                            width="86"
                                            height="36"
                                            rx="4"
                                            fill="var(--stage-surface-alt)"
                                            stroke="var(--stage-border)"
                                            stroke-width="1.5"
                                        />
                                        <text
                                            x="309"
                                            y="92"
                                            text-anchor="middle"
                                            fill="var(--stage-ink)"
                                            font-size="11.5"
                                            font-family="var(--font-mono)"
                                        >
                                            ogp.png
                                        </text>
                                    </svg>
                                    <div class="mini-math" aria-label={t.slide4MathLabel}>
                                        <math display="inline">
                                            <mi>s</mi>
                                            <mo>=</mo>
                                            <mi>min</mi>
                                            <mo>(</mo>
                                            <mfrac>
                                                <msub>
                                                    <mi>W</mi>
                                                    <mi>v</mi>
                                                </msub>
                                                <msub>
                                                    <mi>W</mi>
                                                    <mi>d</mi>
                                                </msub>
                                            </mfrac>
                                            <mo>,</mo>
                                            <mfrac>
                                                <msub>
                                                    <mi>H</mi>
                                                    <mi>v</mi>
                                                </msub>
                                                <msub>
                                                    <mi>H</mi>
                                                    <mi>d</mi>
                                                </msub>
                                            </mfrac>
                                            <mo>)</mo>
                                        </math>
                                    </div>
                                </div>
                                <div class="mini-col mini-notes-preview">
                                    <button
                                        type="button"
                                        class="mini-note-badge"
                                        aria-expanded={noteOpen.value}
                                        aria-controls="mini-speaker-note"
                                        onClick={() => {
                                            noteOpen.value = !noteOpen.value;
                                        }}
                                    >
                                        <NoteIcon />
                                        <span>{t.speakerNoteButton}</span>
                                    </button>
                                    <div
                                        id="mini-speaker-note"
                                        class="mini-speaker-note"
                                        hidden={!noteOpen.value}
                                    >
                                        {t.speakerNoteBody}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <footer class="mini-slide-foot" aria-hidden="true">
                            <span>Presen&apos;it!</span>
                            <span class="tabular">4 / {TOTAL_SLIDES}</span>
                        </footer>
                    </article>
                </div>

                <div class="mini-controls" role="toolbar" aria-label={t.controlsLabel}>
                    <div class="mini-nav-group">
                        <button
                            type="button"
                            class="mini-ctrl-btn"
                            aria-label={t.prevSlide}
                            onClick={goPrev}
                        >
                            <ChevronLeftIcon />
                        </button>
                        <span class="mini-counter tabular">
                            {pad2(idx + 1)} / {pad2(TOTAL_SLIDES)}
                        </span>
                        <div class="mini-dots" aria-hidden="true">
                            {maxStep > 0
                                ? Array.from({ length: maxStep + 1 }, (_, s) => (
                                      <button
                                          key={`step-${s}`}
                                          type="button"
                                          class={`mini-dot${s <= step ? " is-active" : ""}`}
                                          aria-label={t.stepDotLabel(s, maxStep)}
                                          onClick={() => {
                                              revealStep.value = s;
                                              announce(idx, s);
                                          }}
                                      />
                                  ))
                                : Array.from({ length: TOTAL_SLIDES }, (_, i) => (
                                      <button
                                          key={`slide-${i}`}
                                          type="button"
                                          class={`mini-dot${i === idx ? " is-active" : ""}`}
                                          aria-label={t.slideDotLabel(i + 1)}
                                          onClick={() => {
                                              slideIndex.value = i;
                                              revealStep.value = 0;
                                              announce(i, 0);
                                          }}
                                      />
                                  ))}
                        </div>
                        <button
                            type="button"
                            class="mini-ctrl-btn"
                            aria-label={t.nextSlide}
                            onClick={goNext}
                        >
                            <ChevronRightIcon />
                        </button>
                    </div>

                    <div class="mini-theme-group" aria-label={t.themePreviewLabel}>
                        <div class="hue-swatches" role="group" aria-label={t.accentHueLabel}>
                            {HUES.map((h) => {
                                const selected = stageHue.value === h;
                                return (
                                    <button
                                        key={h}
                                        type="button"
                                        class={`hue-btn${selected ? " is-selected" : ""}`}
                                        aria-pressed={selected}
                                        aria-label={hueLabelMap[h]}
                                        onClick={() => {
                                            stageHue.value = h;
                                        }}
                                    >
                                        <span class={`swatch swatch-${h}`} aria-hidden="true" />
                                        <span>{h}</span>
                                    </button>
                                );
                            })}
                        </div>
                        <span class="mini-sep" aria-hidden="true" />
                        <div class="stage-mode-group" role="group" aria-label={t.surfaceLabel}>
                            <button
                                type="button"
                                class={`mode-btn${stageTheme.value === "light" ? " is-selected" : ""}`}
                                aria-pressed={stageTheme.value === "light"}
                                onClick={() => {
                                    stageTheme.value = "light";
                                }}
                            >
                                {t.modeLight}
                            </button>
                            <button
                                type="button"
                                class={`mode-btn${stageTheme.value === "dark" ? " is-selected" : ""}`}
                                aria-pressed={stageTheme.value === "dark"}
                                onClick={() => {
                                    stageTheme.value = "dark";
                                }}
                            >
                                {t.modeDark}
                            </button>
                        </div>
                    </div>
                </div>
                <p class="sr-only" role="status" aria-live="polite">
                    {announced.value}
                </p>
            </div>
        </div>
    );
}
