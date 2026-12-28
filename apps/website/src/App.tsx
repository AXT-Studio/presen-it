import {
    buildCmd,
    configSnippet,
    devCmd,
    installCmd,
    markdownSnippet,
    virtualSnippet,
} from "virtual:website/highlighted-code";
import { CopyButton } from "./components/CopyButton.tsx";
import { FeatureIcon, MoonIcon, SunIcon } from "./components/Icons.tsx";
import { MiniDeck } from "./components/MiniDeck.tsx";
import { locale, messages, setLocale } from "./i18n.ts";
import { effectiveScheme, toggleColorScheme } from "./theme.ts";

const FRONTMATTER_ROWS = [
    { key: "title", type: "string", def: '""' },
    { key: "description", type: "string", def: '""' },
    { key: "theme", type: '"light" | "dark"', def: '"light"' },
    { key: "hue", type: "number", def: "210" },
    { key: "width", type: "number", def: "1920" },
    { key: "height", type: "number", def: "1080" },
    { key: "fontSize", type: "number", def: "32" },
    { key: "fontFamily", type: "{ sans, mono }", def: "M PLUS 1 / Code" },
    { key: "pageTransition", type: "{ type, duration }", def: "fade, 0.2" },
    { key: "animation", type: "{ duration }", def: "0.3" },
    { key: "rawHTML", type: "boolean", def: "false" },
    { key: "break", type: '"soft" | "hard"', def: '"soft"' },
    { key: "footer", type: "string", def: '""' },
] as const;

const OPTION_ROWS = [
    { key: "includes", def: '["src/**/index.md"]' },
    { key: "root", def: '"src"' },
    { key: "excludes", def: "[]" },
    { key: "siteUrl", def: "undefined" },
    { key: "ogImage", def: "true" },
] as const;

export function App() {
    const t = messages.value;
    const isDark = effectiveScheme.value === "dark";
    const currentLocale = locale.value;

    return (
        <>
            <a class="skip-link" href="#main">
                {t.skipToContent}
            </a>

            <header class="site-header">
                <div class="rail header-inner">
                    <a class="brand" href="#top" aria-label={t.header.homeLabel}>
                        <img src="./favicon.svg" width="22" height="22" alt="" class="brand-logo" />
                        <span class="brand-name">Presen&apos;it!</span>
                        <span class="version-badge">v3</span>
                    </a>

                    <nav class="site-nav" aria-label={t.header.primaryNavLabel}>
                        <ul class="nav-list">
                            <li>
                                <a href="#quickstart">{t.header.quickstart}</a>
                            </li>
                            <li>
                                <a href="#features">{t.header.features}</a>
                            </li>
                            <li>
                                <a href="#syntax">{t.header.syntax}</a>
                            </li>
                            <li>
                                <a href="#api">{t.header.api}</a>
                            </li>
                        </ul>
                        <span class="nav-divider" aria-hidden="true" />
                        <ul class="nav-list nav-external">
                            <li>
                                <a
                                    href="https://jsr.io/@ayaexptech/presen-it"
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    JSR
                                </a>
                            </li>
                            <li>
                                <a
                                    href="https://github.com/AXT-Studio/presen-it"
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    GitHub
                                </a>
                            </li>
                        </ul>
                        <div class="lang-switch" role="group" aria-label={t.header.langLabel}>
                            <button
                                type="button"
                                class={`lang-btn${currentLocale === "en" ? " is-selected" : ""}`}
                                aria-pressed={currentLocale === "en"}
                                lang="en"
                                onClick={() => setLocale("en")}
                            >
                                EN
                            </button>
                            <button
                                type="button"
                                class={`lang-btn${currentLocale === "ja" ? " is-selected" : ""}`}
                                aria-pressed={currentLocale === "ja"}
                                lang="ja"
                                onClick={() => setLocale("ja")}
                            >
                                JA
                            </button>
                        </div>
                        <button
                            type="button"
                            class="icon-button theme-toggle"
                            aria-label={isDark ? t.header.switchToLight : t.header.switchToDark}
                            onClick={toggleColorScheme}
                        >
                            <SunIcon />
                            <MoonIcon />
                        </button>
                    </nav>
                </div>
            </header>

            <main id="main">
                <section id="top" class="band hero-band" aria-labelledby="hero-title">
                    <div class="rail hero-inner">
                        <div class="hero-copy">
                            <h1 id="hero-title">Just write Markdown. Your slides are ready.</h1>
                            <p class="hero-subtitle">{t.hero.subtitle}</p>
                            <div class="hero-actions">
                                <a class="btn btn-primary" href="#quickstart">
                                    {t.hero.cta}
                                </a>
                                <div class="install-bar">
                                    <span class="install-prompt" aria-hidden="true">
                                        $
                                    </span>
                                    <code id="hero-install-cmd">{installCmd.code}</code>
                                    <CopyButton
                                        text={installCmd.code}
                                        label={t.copy.copyInstall}
                                        size={15}
                                    />
                                </div>
                            </div>
                        </div>

                        <MiniDeck />
                    </div>
                </section>

                <section id="features" class="band" aria-labelledby="features-title">
                    <div class="rail section-head">
                        <h2 id="features-title">Features</h2>
                        <p class="section-lead">{t.features.lead}</p>
                    </div>
                    <div class="rail flush">
                        <ul class="feature-grid">
                            {t.features.items.map((item, index) => (
                                <li key={item.title} class="feature-cell">
                                    <FeatureIcon index={index} />
                                    <h3>{item.title}</h3>
                                    <p>
                                        {item.descriptionPrefix}
                                        {item.code ? (
                                            <code class={item.nowrapCode ? "nowrap" : undefined}>
                                                {item.code}
                                            </code>
                                        ) : null}
                                        {item.descriptionMiddle}
                                        {item.code2 ? <code>{item.code2}</code> : null}
                                        {item.descriptionSuffix}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                <section id="quickstart" class="band" aria-labelledby="quickstart-title">
                    <div class="rail section-head">
                        <h2 id="quickstart-title">Quickstart</h2>
                        <p class="section-lead">{t.quickstart.lead}</p>
                    </div>
                    <div class="rail flush">
                        <ol class="steps-grid">
                            <li class="step-cell">
                                <div class="step-head">
                                    <span class="step-num tabular">1</span>
                                    <h3>{t.quickstart.step1Title}</h3>
                                </div>
                                <p>{t.quickstart.step1Desc}</p>
                                <div class="code-block copyable">
                                    <div dangerouslySetInnerHTML={{ __html: installCmd.html }} />
                                    <CopyButton text={installCmd.code} label={t.copy.copyInstall} />
                                </div>
                            </li>

                            <li class="step-cell">
                                <div class="step-head">
                                    <span class="step-num tabular">2</span>
                                    <h3>{t.quickstart.step2Title}</h3>
                                </div>
                                <p>
                                    {t.quickstart.step2DescPrefix}
                                    {currentLocale === "ja" ? (
                                        <>
                                            <code>vite.config.ts</code>
                                            {t.quickstart.step2DescMiddle}
                                            <code>presenit()</code>
                                        </>
                                    ) : (
                                        <>
                                            <code>presenit()</code>
                                            {t.quickstart.step2DescMiddle}
                                            <code>vite.config.ts</code>
                                        </>
                                    )}
                                    {t.quickstart.step2DescSuffix}
                                </p>
                                <div class="code-block copyable">
                                    <div dangerouslySetInnerHTML={{ __html: configSnippet.html }} />
                                    <CopyButton
                                        text={configSnippet.code}
                                        label={t.copy.copyConfig}
                                    />
                                </div>
                            </li>

                            <li class="step-cell">
                                <div class="step-head">
                                    <span class="step-num tabular">3</span>
                                    <h3>{t.quickstart.step3Title}</h3>
                                </div>
                                <p>
                                    {t.quickstart.step3DescPrefix}
                                    <code>src/slides/intro/index.md</code>
                                    {t.quickstart.step3DescSuffix}
                                </p>
                                <div class="code-block copyable">
                                    <div
                                        dangerouslySetInnerHTML={{ __html: markdownSnippet.html }}
                                    />
                                    <CopyButton
                                        text={markdownSnippet.code}
                                        label={t.copy.copyMarkdown}
                                    />
                                </div>
                                <div class="code-row">
                                    <div class="code-block copyable">
                                        <div dangerouslySetInnerHTML={{ __html: devCmd.html }} />
                                        <CopyButton text={devCmd.code} label={t.copy.copyDev} />
                                    </div>
                                    <div class="code-block copyable">
                                        <div dangerouslySetInnerHTML={{ __html: buildCmd.html }} />
                                        <CopyButton text={buildCmd.code} label={t.copy.copyBuild} />
                                    </div>
                                </div>
                            </li>
                        </ol>
                    </div>
                </section>

                <section id="syntax" class="band" aria-labelledby="syntax-title">
                    <div class="rail section-head">
                        <h2 id="syntax-title">Frontmatter &amp; directives</h2>
                        <p class="section-lead">{t.syntax.lead}</p>
                    </div>

                    <div class="rail sub-section">
                        <h3 id="frontmatter-caption">{t.syntax.frontmatterHeading}</h3>
                        <div
                            tabIndex={0}
                            role="region"
                            aria-labelledby="frontmatter-caption"
                            class="table-wrapper"
                        >
                            <table class="ref-table ref-table-frontmatter">
                                <thead>
                                    <tr>
                                        <th scope="col">{t.syntax.frontmatterHeaders[0]}</th>
                                        <th scope="col">{t.syntax.frontmatterHeaders[1]}</th>
                                        <th scope="col">{t.syntax.frontmatterHeaders[2]}</th>
                                        <th scope="col">{t.syntax.frontmatterHeaders[3]}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {FRONTMATTER_ROWS.map((row) => (
                                        <tr key={row.key}>
                                            <th scope="row">
                                                <code>{row.key}</code>
                                            </th>
                                            <td>
                                                <code>{row.type}</code>
                                            </td>
                                            <td>
                                                <code>{row.def}</code>
                                            </td>
                                            <td>{t.syntax.frontmatterDescriptions[row.key]}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div class="rail sub-section">
                        <h3 id="directives-caption">{t.syntax.directivesHeading}</h3>
                        <div
                            tabIndex={0}
                            role="region"
                            aria-labelledby="directives-caption"
                            class="table-wrapper"
                        >
                            <table class="ref-table ref-table-directives">
                                <thead>
                                    <tr>
                                        <th scope="col">{t.syntax.directivesHeaders[0]}</th>
                                        <th scope="col">{t.syntax.directivesHeaders[1]}</th>
                                        <th scope="col">{t.syntax.directivesHeaders[2]}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <th scope="row">
                                            <code>slide-break</code>
                                        </th>
                                        <td>
                                            <code>
                                                &lt;!-- presen-it! slide-break
                                                (center-x=true&amp;center-y=false) --&gt;
                                            </code>
                                        </td>
                                        <td>{t.syntax.directiveBehaviors["slide-break"]}</td>
                                    </tr>
                                    <tr>
                                        <th scope="row">
                                            <code>column-break</code>
                                        </th>
                                        <td>
                                            <code>&lt;!-- presen-it! column-break --&gt;</code>
                                        </td>
                                        <td>{t.syntax.directiveBehaviors["column-break"]}</td>
                                    </tr>
                                    <tr>
                                        <th scope="row">
                                            <code>reveal</code>
                                        </th>
                                        <td>
                                            <code>&lt;!-- presen-it! reveal (at=1) --&gt;</code>
                                        </td>
                                        <td>{t.syntax.directiveBehaviors.reveal}</td>
                                    </tr>
                                    <tr>
                                        <th scope="row">{t.syntax.directiveLabels.speakerNotes}</th>
                                        <td>
                                            <code>&lt;!-- Talking point --&gt;</code>
                                        </td>
                                        <td>{t.syntax.directiveBehaviors.speakerNotes}</td>
                                    </tr>
                                    <tr>
                                        <th scope="row">{t.syntax.directiveLabels.githubAlerts}</th>
                                        <td>
                                            <code>&gt; [!NOTE]</code> / <code>[!TIP]</code>
                                        </td>
                                        <td>{t.syntax.directiveBehaviors.githubAlerts}</td>
                                    </tr>
                                    <tr>
                                        <th scope="row">
                                            {t.syntax.directiveLabels.tableAlignment}
                                        </th>
                                        <td>
                                            <code>|:---|:---:|---:|</code>
                                        </td>
                                        <td>{t.syntax.directiveBehaviors.tableAlignment}</td>
                                    </tr>
                                    <tr>
                                        <th scope="row">
                                            {t.syntax.directiveLabels.mermaidDiagrams}
                                        </th>
                                        <td>
                                            <code>```mermaid</code> + <code>layout: elk</code>
                                        </td>
                                        <td>{t.syntax.directiveBehaviors.mermaidDiagrams}</td>
                                    </tr>
                                    <tr>
                                        <th scope="row">{t.syntax.directiveLabels.katexMath}</th>
                                        <td>
                                            <code>$x^2$</code> / <code>$$...$$</code>
                                        </td>
                                        <td>{t.syntax.directiveBehaviors.katexMath}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                <section id="api" class="band" aria-labelledby="api-title">
                    <div class="rail section-head">
                        <h2 id="api-title">Plugin API</h2>
                        <p class="section-lead">{t.api.lead}</p>
                    </div>

                    <div class="rail api-grid">
                        <div class="api-pane">
                            <h3 id="options-caption">
                                <code>PresenitOptions</code>
                            </h3>
                            <div
                                tabIndex={0}
                                role="region"
                                aria-labelledby="options-caption"
                                class="table-wrapper"
                            >
                                <table class="ref-table ref-table-options">
                                    <thead>
                                        <tr>
                                            <th scope="col">{t.api.optionsHeaders[0]}</th>
                                            <th scope="col">{t.api.optionsHeaders[1]}</th>
                                            <th scope="col">{t.api.optionsHeaders[2]}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {OPTION_ROWS.map((row) => (
                                            <tr key={row.key}>
                                                <th scope="row">
                                                    <code>{row.key}</code>
                                                </th>
                                                <td>
                                                    <code>{row.def}</code>
                                                </td>
                                                <td>{t.api.optionsDescriptions[row.key]}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div class="api-pane">
                            <h3>{t.api.virtualHeading}</h3>
                            <p class="api-note">
                                {t.api.virtualIntro[0]}
                                <code>decks</code>
                                {t.api.virtualIntro[1]}
                                <code>@ayaexptech/presen-it/decks</code>
                                {t.api.virtualIntro[2]}
                                <code>virtual:presenit/decks</code>
                                {t.api.virtualIntro[3]}
                            </p>
                            <div class="code-block copyable">
                                <div dangerouslySetInnerHTML={{ __html: virtualSnippet.html }} />
                                <CopyButton text={virtualSnippet.code} label={t.copy.copyVirtual} />
                            </div>
                            <p class="api-fields">
                                {t.api.virtualFields[0]}
                                <code>PresenitDeck</code>
                                {t.api.virtualFields[1]}
                            </p>
                        </div>
                    </div>
                </section>
            </main>

            <footer class="site-footer">
                <div class="rail footer-inner">
                    <div class="footer-meta">
                        <span>AyaExpTech Presen&apos;it!</span>
                        <span>{t.footer.license}</span>
                        <a href="https://github.com/AXT-Studio" target="_blank" rel="noreferrer">
                            AXT-Studio
                        </a>
                    </div>
                    <nav class="footer-links" aria-label={t.footer.navLabel}>
                        <a
                            href="https://jsr.io/@ayaexptech/presen-it"
                            target="_blank"
                            rel="noreferrer"
                        >
                            JSR
                        </a>
                        <a
                            href="https://github.com/AXT-Studio/presen-it"
                            target="_blank"
                            rel="noreferrer"
                        >
                            GitHub
                        </a>
                    </nav>
                </div>
            </footer>
        </>
    );
}
