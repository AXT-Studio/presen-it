import { computed, effect, signal } from "@preact/signals";

export type Locale = "en" | "ja";

const LANG_STORAGE_KEY = "presenit-website-lang";

function readInitialLocale(): Locale {
    if (typeof window === "undefined") return "en";
    try {
        const stored = localStorage.getItem(LANG_STORAGE_KEY);
        if (stored === "en" || stored === "ja") {
            return stored;
        }
    } catch {
        // Storage blocked; fall back to browser language.
    }
    if (typeof navigator !== "undefined" && navigator.language.toLowerCase().startsWith("ja")) {
        return "ja";
    }
    return "en";
}

export const locale = signal<Locale>(readInitialLocale());

export function setLocale(next: Locale): void {
    locale.value = next;
    try {
        localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
        // Storage unavailable; keep choice in memory only.
    }
}

let syncInitialized = false;

export function initLocaleSync(): void {
    if (syncInitialized || typeof window === "undefined") return;
    syncInitialized = true;

    effect(() => {
        document.documentElement.lang = locale.value;
    });

    window.addEventListener("storage", (event) => {
        if (event.key !== LANG_STORAGE_KEY) return;
        if (event.newValue === "en" || event.newValue === "ja") {
            locale.value = event.newValue;
        }
    });
}

interface FeatureCopy {
    title: string;
    descriptionPrefix: string;
    code?: string;
    descriptionMiddle?: string;
    code2?: string;
    descriptionSuffix?: string;
    nowrapCode?: boolean;
}

export interface SiteMessages {
    skipToContent: string;
    header: {
        homeLabel: string;
        primaryNavLabel: string;
        quickstart: string;
        features: string;
        syntax: string;
        api: string;
        langLabel: string;
        switchToLight: string;
        switchToDark: string;
    };
    copy: {
        copied: string;
        failed: string;
        copyInstall: string;
        copyConfig: string;
        copyMarkdown: string;
        copyDev: string;
        copyBuild: string;
        copyVirtual: string;
    };
    hero: {
        subtitle: string;
        cta: string;
    };
    miniDeck: {
        regionLabel: string;
        slide1Lead: string;
        slide2Bullets: {
            step0: string;
            step1Prefix: string;
            step1Suffix: string;
            step2Prefix: string;
            step2Suffix: string;
        };
        slide2HintNext: (nextStep: number, maxStep: number) => string;
        slide2HintDone: string;
        slide3TableHeaders: [string, string];
        slide3Rows: {
            slides: string;
            diagrams: string;
            ogp: string;
        };
        slide4DiagramLabel: string;
        slide4MathLabel: string;
        speakerNoteButton: string;
        speakerNoteBody: string;
        controlsLabel: string;
        prevSlide: string;
        nextSlide: string;
        stepDotLabel: (step: number, maxStep: number) => string;
        slideDotLabel: (index: number) => string;
        themePreviewLabel: string;
        accentHueLabel: string;
        hueOrangeLabel: string;
        hueEmeraldLabel: string;
        hueBlueLabel: string;
        surfaceLabel: string;
        modeLight: string;
        modeDark: string;
        statusStep: (slide: number, total: number, step: number, maxStep: number) => string;
        statusSlide: (slide: number, total: number) => string;
    };
    features: {
        lead: string;
        items: FeatureCopy[];
    };
    quickstart: {
        lead: string;
        step1Title: string;
        step1Desc: string;
        step2Title: string;
        step2DescPrefix: string;
        step2DescMiddle: string;
        step2DescSuffix: string;
        step3Title: string;
        step3DescPrefix: string;
        step3DescSuffix: string;
    };
    syntax: {
        lead: string;
        frontmatterHeading: string;
        directivesHeading: string;
        frontmatterHeaders: [string, string, string, string];
        directivesHeaders: [string, string, string];
        frontmatterDescriptions: Record<string, string>;
        directiveLabels: {
            speakerNotes: string;
            githubAlerts: string;
            tableAlignment: string;
            mermaidDiagrams: string;
            katexMath: string;
        };
        directiveBehaviors: Record<string, string>;
    };
    api: {
        lead: string;
        optionsHeaders: [string, string, string];
        optionsDescriptions: Record<string, string>;
        virtualHeading: string;
        virtualIntro: [string, string, string, string];
        virtualFields: [string, string];
    };
    footer: {
        license: string;
        navLabel: string;
    };
}

const TRANSLATIONS: Record<Locale, SiteMessages> = {
    en: {
        skipToContent: "Skip to content",
        header: {
            homeLabel: "AyaExpTech Presen'it! home",
            primaryNavLabel: "Primary",
            quickstart: "Quickstart",
            features: "Features",
            syntax: "Syntax",
            api: "API",
            langLabel: "Language",
            switchToLight: "Switch to light theme",
            switchToDark: "Switch to dark theme",
        },
        copy: {
            copied: "Copied",
            failed: "Copy failed",
            copyInstall: "Copy install command",
            copyConfig: "Copy vite.config.ts snippet",
            copyMarkdown: "Copy example Markdown deck",
            copyDev: "Copy vp dev command",
            copyBuild: "Copy vp build command",
            copyVirtual: "Copy virtual module example",
        },
        hero: {
            subtitle: "Build slides with Markdown and Vite. Diagrams and math included.",
            cta: "Get started",
        },
        miniDeck: {
            regionLabel:
                "Interactive Presen'it! slide preview. Use Left and Right arrow keys to navigate.",
            slide1Lead:
                "One Markdown file. Static HTML, presenter console, Mermaid diagrams, and automated OGP cards.",
            slide2Bullets: {
                step0: "Write standard Markdown blocks.",
                step1Prefix: "Insert ",
                step1Suffix: " where a pause belongs.",
                step2Prefix: "Step across columns with deterministic ",
                step2Suffix: " ordering.",
            },
            slide2HintNext: (nextStep, maxStep) =>
                `Press Next or Space to reveal step ${nextStep} of ${maxStep}.`,
            slide2HintDone: "All reveal steps visible. Press Next for slide 3.",
            slide3TableHeaders: ["Output", "Engine"],
            slide3Rows: {
                slides: "Slides",
                diagrams: "Diagrams",
                ogp: "OGP PNG",
            },
            slide4DiagramLabel:
                "Build pipeline flowchart from Markdown through Vite to static HTML and OGP PNG",
            slide4MathLabel: "Scale formula",
            speakerNoteButton: "Speaker note attached",
            speakerNoteBody:
                "Highlight how diagrams and TeX math adapt automatically when switching between light and dark themes.",
            controlsLabel: "Preview controls",
            prevSlide: "Previous slide",
            nextSlide: "Next slide or reveal step",
            stepDotLabel: (step, maxStep) => `Step ${step} of ${maxStep}`,
            slideDotLabel: (index) => `Go to slide ${index}`,
            themePreviewLabel: "Slide theme preview",
            accentHueLabel: "Accent hue",
            hueOrangeLabel: "Orange hue 30",
            hueEmeraldLabel: "Emerald hue 150",
            hueBlueLabel: "Blue hue 210",
            surfaceLabel: "Slide surface",
            modeLight: "Light",
            modeDark: "Dark",
            statusStep: (slide, total, step, maxStep) =>
                `Slide ${slide} of ${total}, step ${step} of ${maxStep}`,
            statusSlide: (slide, total) => `Slide ${slide} of ${total}`,
        },
        features: {
            lead: "Everything needed to author, present, and publish slide decks inside a standard Vite project.",
            items: [
                {
                    title: "Vite plugin",
                    descriptionPrefix: "Single plugin import; discovers ",
                    code: ".md",
                    descriptionSuffix: " decks and builds static HTML.",
                },
                {
                    title: "Reveal steps",
                    descriptionPrefix: "Progressive disclosure across columns with ",
                    code: "<!-- presen-it! reveal -->",
                    descriptionSuffix: ".",
                    nowrapCode: true,
                },
                {
                    title: "Presenter view",
                    descriptionPrefix:
                        "Split console with next preview, speaker notes, timer, and tab sync.",
                },
                {
                    title: "Mermaid & TeX math",
                    descriptionPrefix: "Build-time Mermaid diagrams with ",
                    code: "dagre",
                    descriptionMiddle: "/",
                    code2: "elk",
                    descriptionSuffix: " layouts and TeX equations.",
                },
                {
                    title: "Dedicated OGP cards",
                    descriptionPrefix:
                        "Automatic 1200×630 PNG social preview cards without headless Chrome.",
                },
                {
                    title: "Print & static build",
                    descriptionPrefix: "Exact slide-size ",
                    code: "@page",
                    descriptionSuffix: " PDF export and zero-runtime static deployment.",
                },
            ],
        },
        quickstart: {
            lead: "Add the package from JSR, register the Vite plugin, and run the dev server.",
            step1Title: "Add package",
            step1Desc: "Install from JSR into your Vite 8 or Vite+ project.",
            step2Title: "Register plugin",
            step2DescPrefix: "Enable ",
            step2DescMiddle: " in ",
            step2DescSuffix: ".",
            step3Title: "Write and preview",
            step3DescPrefix: "Create ",
            step3DescSuffix: ", then start the server or build.",
        },
        syntax: {
            lead: "Configure deck layout in YAML frontmatter and control slides with HTML comment directives.",
            frontmatterHeading: "Frontmatter options",
            directivesHeading: "Directives & rich syntax",
            frontmatterHeaders: ["Key", "Type", "Default", "Description"],
            directivesHeaders: ["Feature", "Syntax", "Behavior"],
            frontmatterDescriptions: {
                title: "HTML <title> and og:title. Falls back to AyaExpTech Presen'it! — <route>.",
                description: 'Sets meta[name="description"] and og:description when non-empty.',
                theme: "Base color scheme for slides, chrome, and OGP cards.",
                hue: "OKLCH accent hue, normalized modulo 360.",
                width: "Slide canvas width in pixels (positive number).",
                height: "Slide canvas height in pixels (positive number).",
                fontSize: "Base slide body font size in pixels.",
                fontFamily: "CSS font-family string or name array for sans and monospace text.",
                pageTransition:
                    'Transition mode ("none", "fade", "scroll") and duration in seconds.',
                animation: "Reveal fragment fade duration in seconds.",
                rawHTML: "Allows raw inline HTML tags inside Markdown content.",
                break: '"soft" turns single line breaks into <br>; "hard" uses CommonMark rules.',
                footer: "Text rendered in the bottom-left corner of every slide.",
            },
            directiveLabels: {
                speakerNotes: "Speaker notes",
                githubAlerts: "GitHub alerts",
                tableAlignment: "Table alignment",
                mermaidDiagrams: "Mermaid diagrams",
                katexMath: "KaTeX math",
            },
            directiveBehaviors: {
                "slide-break":
                    "Starts a new slide. Optional center-x (default false) and center-y (default true).",
                "column-break":
                    "Starts an equal-width column to the right. Supports the same alignment overrides.",
                reveal: "Hides following elements until step N. Sticky across columns from left to right.",
                speakerNotes:
                    "A trailing HTML comment at the end of a slide becomes presenter notes and is stripped from output.",
                githubAlerts:
                    "Renders styled callout blocks for NOTE, TIP, IMPORTANT, WARNING, and CAUTION.",
                tableAlignment:
                    "Full GFM table support with left, center, and right column alignment.",
                mermaidDiagrams:
                    "Build-time SVG diagrams with dagre or elk layout and TeX math labels.",
                katexMath:
                    "Inline and display TeX equations rendered at build time with bundled KaTeX styles.",
            },
        },
        api: {
            lead: "Pass options to presenit() and import discovered deck metadata anywhere in your app.",
            optionsHeaders: ["Option", "Default", "Description"],
            optionsDescriptions: {
                includes: "Glob patterns for Markdown decks relative to Vite root.",
                root: "Base directory used to derive output route URLs.",
                excludes: "Extra exclude globs (node_modules, dist, .git always excluded).",
                siteUrl: "Public URL used to make og:url and og:image absolute.",
                ogImage: "Generates a 1200×630 OGP card PNG per deck using Takumi.",
            },
            virtualHeading: "Virtual module",
            virtualIntro: [
                "Import ",
                " from ",
                " for full TypeScript types, or directly from ",
                ".",
            ],
            virtualFields: [
                "Each ",
                " includes url, route, source, title, description, slideCount, theme, hue, width, height, and frontmatter.",
            ],
        },
        footer: {
            license: "MIT License",
            navLabel: "Footer",
        },
    },
    ja: {
        skipToContent: "本文へスキップ",
        header: {
            homeLabel: "AyaExpTech Presen'it!ホーム",
            primaryNavLabel: "メインナビゲーション",
            quickstart: "Quickstart",
            features: "Features",
            syntax: "Syntax",
            api: "API",
            langLabel: "表示言語",
            switchToLight: "ライトテーマに切り替え",
            switchToDark: "ダークテーマに切り替え",
        },
        copy: {
            copied: "コピー済み",
            failed: "コピー失敗",
            copyInstall: "インストールコマンドをコピー",
            copyConfig: "vite.config.tsをコピー",
            copyMarkdown: "Markdownサンプルをコピー",
            copyDev: "vp devコマンドをコピー",
            copyBuild: "vp buildコマンドをコピー",
            copyVirtual: "仮想モジュールのコードをコピー",
        },
        hero: {
            subtitle: "Markdown + Viteでスライドを作成。図表・数式も対応。",
            cta: "はじめる",
        },
        miniDeck: {
            regionLabel:
                "Presen'it!スライドのインタラクティブプレビュー。左右矢印キーで移動できます。",
            slide1Lead:
                "Markdownファイルひとつから、静的HTML・発表者コンソール・Mermaid図・OGPカードをまとめて生成します。",
            slide2Bullets: {
                step0: "ふつうのMarkdownブロックをそのまま記述。",
                step1Prefix: "間を取りたい位置に",
                step1Suffix: "を挿入。",
                step2Prefix: "複数カラムをまたいでも",
                step2Suffix: "で順番を固定できます。",
            },
            slide2HintNext: (nextStep, maxStep) =>
                `NextまたはSpaceキーでステップ${nextStep} / ${maxStep}を表示します。`,
            slide2HintDone: "すべてのステップを表示しました。Nextでスライド3へ進みます。",
            slide3TableHeaders: ["出力", "エンジン"],
            slide3Rows: {
                slides: "スライド",
                diagrams: "図・グラフ",
                ogp: "OGP PNG",
            },
            slide4DiagramLabel: "MarkdownからViteを経て静的HTMLとOGP PNGを出力する流れ",
            slide4MathLabel: "拡大縮小の計算式",
            speakerNoteButton: "スピーカーノートあり",
            speakerNoteBody:
                "ライト・ダークテーマを切り替えても、図や数式の配色が自動で調和する点をデモで紹介します。",
            controlsLabel: "プレビュー操作",
            prevSlide: "前のスライド",
            nextSlide: "次のスライドまたはステップ",
            stepDotLabel: (step, maxStep) => `ステップ${step} / ${maxStep}`,
            slideDotLabel: (index) => `スライド${index}へ移動`,
            themePreviewLabel: "スライドテーマのプレビュー",
            accentHueLabel: "アクセント色相",
            hueOrangeLabel: "オレンジ（色相30）",
            hueEmeraldLabel: "エメラルド（色相150）",
            hueBlueLabel: "ブルー（色相210）",
            surfaceLabel: "スライド背景",
            modeLight: "Light",
            modeDark: "Dark",
            statusStep: (slide, total, step, maxStep) =>
                `スライド${slide} / ${total}、ステップ${step} / ${maxStep}`,
            statusSlide: (slide, total) => `スライド${slide} / ${total}`,
        },
        features: {
            lead: "Viteプロジェクトに導入するだけで、スライドの作成・発表・公開に必要な機能がすべてそろいます。",
            items: [
                {
                    title: "Viteプラグイン",
                    descriptionPrefix: "プラグインをひとつ登録するだけで",
                    code: ".md",
                    descriptionSuffix: "を自動検出し、静的HTMLをビルドします。",
                },
                {
                    title: "段階表示（Reveal）",
                    descriptionPrefix: "",
                    code: "<!-- presen-it! reveal -->",
                    descriptionSuffix: "でカラムをまたいだステップ表示ができます。",
                    nowrapCode: true,
                },
                {
                    title: "発表者ビュー",
                    descriptionPrefix:
                        "次のスライド、スピーカーノート、タイマー、タブ間同期を備えた分割コンソール。",
                },
                {
                    title: "Mermaid図 & TeX数式",
                    descriptionPrefix: "ビルド時に",
                    code: "dagre",
                    descriptionMiddle: "/",
                    code2: "elk",
                    descriptionSuffix: "レイアウトの図とTeX数式をレンダリングします。",
                },
                {
                    title: "専用OGPカード",
                    descriptionPrefix:
                        "ヘッドレスChromeなしで1200×630 PNGのSNSプレビュー画像を自動生成します。",
                },
                {
                    title: "印刷 & 静的配信",
                    descriptionPrefix: "スライドサイズに合わせた",
                    code: "@page",
                    descriptionSuffix: "PDF出力と、ランタイム不要の静的デプロイに対応。",
                },
            ],
        },
        quickstart: {
            lead: "JSRからパッケージを追加してプラグインを登録し、開発サーバーを起動するだけです。",
            step1Title: "パッケージを追加",
            step1Desc: "Vite 8 / Vite+プロジェクトにJSRからインストールします。",
            step2Title: "プラグインを登録",
            step2DescPrefix: "",
            step2DescMiddle: "で",
            step2DescSuffix: "を有効にします。",
            step3Title: "書いてプレビュー",
            step3DescPrefix: "",
            step3DescSuffix: "を作成して、起動またはビルドします。",
        },
        syntax: {
            lead: "YAML frontmatterで全体のレイアウトを設定し、HTMLコメントのディレクティブでスライド構成を制御します。",
            frontmatterHeading: "Frontmatterオプション",
            directivesHeading: "ディレクティブ & 拡張記法",
            frontmatterHeaders: ["キー", "型", "既定値", "説明"],
            directivesHeaders: ["機能", "記法", "動作"],
            frontmatterDescriptions: {
                title: "HTMLの<title>とog:titleに使用します。未指定時はAyaExpTech Presen'it! — <route>になります。",
                description:
                    '空でない場合、meta[name="description"]とog:descriptionに出力されます。',
                theme: "スライド本体とOGPカードの基本配色です。",
                hue: "OKLCHアクセントカラーの色相（0〜359に正規化）。",
                width: "スライドキャンバスの幅（px、正の数）。",
                height: "スライドキャンバスの高さ（px、正の数）。",
                fontSize: "本文フォントの基本サイズ（px）。",
                fontFamily: "サンセリフ体・等幅体のCSS font-family（文字列または配列）。",
                pageTransition: 'ページ切り替え（"none" / "fade" / "scroll"）と再生時間（秒）。',
                animation: "段階表示（reveal）のフェード時間（秒）。",
                rawHTML: "Markdown内で生のインラインHTMLタグを許可します。",
                break: '"soft"は単一改行を<br>に変換し、"hard"はCommonMark準拠で扱います。',
                footer: "全スライドの左下に表示するテキストです。",
            },
            directiveLabels: {
                speakerNotes: "スピーカーノート",
                githubAlerts: "GitHubアラート",
                tableAlignment: "表の配置指定",
                mermaidDiagrams: "Mermaid図",
                katexMath: "KaTeX数式",
            },
            directiveBehaviors: {
                "slide-break":
                    "新しいスライドを開始します。center-x（既定false）とcenter-y（既定true）を指定できます。",
                "column-break":
                    "右側に等幅の新しいカラムを開始します。同じ配置オプションが使えます。",
                reveal: "後続の要素をステップNまで非表示にします。指定は左から右のカラムにも引き継がれます。",
                speakerNotes:
                    "スライド末尾のHTMLコメントを発表者ノートとして抽出し、表示画面からは取り除きます。",
                githubAlerts:
                    "NOTE / TIP / IMPORTANT / WARNING / CAUTIONのコールアウトブロックを描画します。",
                tableAlignment: "左揃え・中央揃え・右揃えを含むGFMテーブル記法に対応しています。",
                mermaidDiagrams: "ビルド時にdagre / elkレイアウトのSVG図と数式ラベルを生成します。",
                katexMath: "インラインおよびディスプレイのTeX数式をビルド時にレンダリングします。",
            },
        },
        api: {
            lead: "presenit()にオプションを渡したり、検出されたデッキ情報をアプリ内からインポートできます。",
            optionsHeaders: ["オプション", "既定値", "説明"],
            optionsDescriptions: {
                includes: "Vite root相対のMarkdownデッキ探索globパターン。",
                root: "出力ルートURLを算出するための基準ディレクトリ。",
                excludes: "追加の除外glob（node_modules・dist・.gitは常に除外）。",
                siteUrl: "og:urlとog:imageを絶対URLにするための公開URL。",
                ogImage: "Takumiを使い、デッキごとに1200×630のOGP PNGを生成します。",
            },
            virtualHeading: "仮想モジュール",
            virtualIntro: [
                "完全な型定義付きで",
                "を",
                "からインポートできます。直接",
                "を使うこともできます。",
            ],
            virtualFields: [
                "各",
                "にはurl、route、source、title、description、slideCount、theme、hue、width、height、frontmatterが含まれます。",
            ],
        },
        footer: {
            license: "MIT License",
            navLabel: "フッター",
        },
    },
};

export const messages = computed<SiteMessages>(() => TRANSLATIONS[locale.value]);
