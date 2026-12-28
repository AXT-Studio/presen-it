# @ayaexptech/presen-it

[![JSR](https://jsr.io/badges/@ayaexptech/presen-it?label=Latest%20version)](https://jsr.io/@ayaexptech/presen-it)

**AyaExpTech Presen'it!**（`@ayaexptech/presen-it`）は、Markdownファイルからプレゼンテーション用スライドデッキを作成するViteプラグインです。HTMLコメント形式のディレクティブでスライドを記述し、ライブプレビュー、同期対応の発表者ビュー、ブラウザの印刷機能によるPDF出力、ChromeやPuppeteer不要での1200×630 OGPカード生成を行えます。

- **設定ゼロでの自動検出**: 条件に一致するMarkdownファイルが自動的に個別のスライドルートになります。
- **豊富な技術コンテンツ表現**: Shikiによるシンタックスハイライト、KaTeX数式、列整列付きGFMテーブル、GitHubアラート、公式Mermaid v13（`dagre`/`elk`レイアウト+`$$math$$`）。
- **ビューアーと発表者ビュー**: キーボード操作を重視したツールバー、スライド一覧グリッド、レーザーポインター、ブラックアウト、スピーカーノート、経過タイマー、タブ間同期に対応。
- **Chrome不要のOGPカード**: ビルド時に`takumi-js`を使って専用の1200×630 PNGカードを生成します。

Webサイト: [`https://axt-studio.github.io/presen-it/`](https://axt-studio.github.io/presen-it/)

## 動作要件

- Node.js`>=22.18.0`
- Vite`^8.0.0`

## クイックスタート（Vite+）

1. JSRからパッケージをインストールします。

```sh
vp add -D jsr:@ayaexptech/presen-it
```

> **pnpmやnpmを使う場合**: `pnpm add -D jsr:@ayaexptech/presen-it`や`npx jsr add -D @ayaexptech/presen-it`でもインストールできます。

2. `vite.config.ts`にプラグインを登録します。

```ts
import { defineConfig } from "vite";
import presenit from "@ayaexptech/presen-it";

export default defineConfig({
    plugins: [presenit()],
});
```

3. 最初のデッキを`src/slides/intro/index.md`に作成します。

```md
---
title: Intro Deck
description: Markdown slides built with Vite.
theme: dark
hue: 210
---

# Intro Deck

Write slides in plain Markdown.

<!-- presen-it! slide-break -->

## Key points

<!-- presen-it! reveal (at=1) -->

- Reveal steps stay readable in raw Markdown.

<!-- presen-it! reveal (at=2) -->

- Diagrams, math, and tables render at build time.

<!-- Keep speaker notes at the end of a slide. -->
```

4. 開発サーバーを起動するか、静的HTMLをビルドします。

```sh
vp dev
vp build
```

デフォルト設定では、`src/slides/intro/index.md`は`/slides/intro/`で配信されます。

## プラグインオプション（`PresenitOptions`）

`presenit(options)`に任意の設定オブジェクトを渡せます。

| オプション | 型         | デフォルト            | 説明                                                                                                                                           |
| ---------- | ---------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `includes` | `string[]` | `["src/**/index.md"]` | Markdownデッキファイルを選択するglobパターン（Viteの`root`からの相対パス）。                                                                   |
| `excludes` | `string[]` | `[]`                  | 除外するglobパターン。`node_modules`、`dist`、`.git`は常に除外されます。                                                                       |
| `root`     | `string`   | `"src"`               | デッキのURLルートを導出するための基準ディレクトリ（Viteの`root`からの相対パス）。Vite自身の`root`とは別の設定です。                            |
| `siteUrl`  | `string`   | —                     | 絶対パスの`og:url`および`og:image`タグを出力するための公開オリジン（`base: "./"`の場合は出力ルートのURL）。`base`が完全なURLの場合は不要です。 |
| `ogImage`  | `boolean`  | `true`                | 本番ビルド時に`takumi-js`を使って各デッキ用の1200×630 OGPカードPNG（`<route>/ogp.png`）を生成するかどうか。                                    |

## フロントマターオプション

デッキのMarkdownファイル先頭にYAMLフロントマターを記述します。未知のキーはビューアーからは無視され、`PresenitDeck.frontmatter`にそのまま保持されます。

| キー                      | 型                             | デフォルト                                   | 説明                                                                                          |
| ------------------------- | ------------------------------ | -------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `title`                   | `string`                       | `""`                                         | デッキの`<title>`およびOGPタイトル。空の場合は`AyaExpTech Presen'it! — <route>`が使われます。 |
| `description`             | `string`                       | `""`                                         | `<meta name="description">`、`og:description`、およびOGPカードのサブタイトルに使用されます。  |
| `theme`                   | `"light" \| "dark"`            | `"light"`                                    | スライドおよびビューアーUIのベーステーマ。                                                    |
| `hue`                     | `number`                       | `210`                                        | アクセントカラーの色相角度（度。360で剰余正規化されます）。                                   |
| `width`                   | `number`                       | `1920`                                       | スライドキャンバスの論理幅（ピクセル、`> 0`）。                                               |
| `height`                  | `number`                       | `1080`                                       | スライドキャンバスの論理高（ピクセル、`> 0`）。                                               |
| `fontSize`                | `number`                       | `32`                                         | スライドの基本フォントサイズ（ピクセル、`> 0`）。                                             |
| `fontFamily.sans`         | `string \| string[]`           | `'"M PLUS 1", system-ui, sans-serif'`        | スライドおよびOGPカード用のサンセリフ体フォントスタック。                                     |
| `fontFamily.mono`         | `string \| string[]`           | `'"M PLUS 1 Code", ui-monospace, monospace'` | コード、カウンター、OGPカード用の等幅フォントスタック。                                       |
| `pageTransition.type`     | `"none" \| "fade" \| "scroll"` | `"fade"`                                     | スライド切り替え時のトランジション種別。                                                      |
| `pageTransition.duration` | `number`                       | `0.2`                                        | スライド切り替えトランジションの時間（秒、`>= 0`）。                                          |
| `animation.duration`      | `number`                       | `0.3`                                        | 段階表示（フラグメント）のフェード時間（秒、`>= 0`）。                                        |
| `rawHTML`                 | `boolean`                      | `false`                                      | Markdownスライド内での生HTMLを許可するかどうか。                                              |
| `break`                   | `"soft" \| "hard"`             | `"soft"`                                     | `"soft"`は単一の改行を`<br>`に変換します。`"hard"`は標準のCommonMarkに従います。              |
| `footer`                  | `string`                       | `""`                                         | すべてのスライドの左下に表示するフッターテキスト。                                            |

## ディレクティブとスピーカーノート

ディレクティブは標準のHTMLコメントとして記述するため、どの環境でも有効なMarkdownとして扱えます。フェンス付きコードブロック内のディレクティブはそのまま残ります。

| 構文                                | 用途                                                                                                                        |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `<!-- presen-it! slide-break -->`   | 新しいスライドを開始します。任意の`center-x`・`center-y`真偽値引数を指定できます。先頭に置くと1枚目のスライドを設定します。 |
| `<!-- presen-it! column-break -->`  | 現在のスライドで新しいカラムを開始します（最大3カラム推奨、4カラム以上は警告）。`center-x`と`center-y`を指定できます。      |
| `<!-- presen-it! reveal (at=1) -->` | 非負の段階表示ステップ（`at=N`）を割り当てます。変更されるまで後続のブロックやカラムに引き継がれます。                      |
| `<!-- speaker note text -->`        | スライドの最後のカラム末尾にある非ディレクティブのHTMLコメントはスピーカーノートになります。                                |

真偽値や数値の引数は括弧内に`&`で連結して指定します。

```md
<!-- presen-it! slide-break (center-x=true&center-y=true) -->
```

本文や`column-break`より前にある先頭の`## 見出し`は、スライドヘッダーとして昇格されます。

## 豊富なコンテンツ表現

- **シンタックスハイライト**: フェンス付きコードブロックはShikiでハイライトされ、デッキの`theme`に合わせて`github-light`/`github-dark`が適用されます。
- **GitHubアラート**: `[!NOTE]`、`[!TIP]`、`[!IMPORTANT]`、`[!WARNING]`、`[!CAUTION]`で始まる引用ブロックは、セマンティックな`<aside>`コールアウトとしてレンダリングされます。
- **GFMテーブル**: 列整列付きテーブル（`:---`、`:---:`、`---:`）は配置を保持し、はみ出し時もレスポンシブに扱われます。
- **KaTeX数式**: インラインの`$...$`とディスプレイの`$$...$$`はKaTeX`0.18.1`でレンダリングされます（数式を含むデッキにはCSSが自動インライン化され、印刷/PDF出力時は二重描画を防ぐためMathMLが非表示になります）。
- **Mermaid v13**: フェンス付きの`mermaid`ブロックはビルド時に公式`mermaid` v13でレンダリングされ、スライドの`theme`と`hue`から導出した`base`テーマが適用されます。
    - Mermaidのフロントマターを使うと、デフォルトの`dagre`ではなく`@mermaid-js/layout-elk`の`elk`など別のレイアウトエンジンへ切り替えられます。
    - 図のラベル内のTeX数式（`$$...$$`）も`@mermaid-js/plugin-math`経由でサポートされています。

````md
```mermaid
---
config:
  layout: elk
---
flowchart LR
  A["Input $$x$$"] --> B["Transform $$f(x)$$"]
  B --> C[Output]
```
````

## 専用OGPカード（Chrome不要）

`ogImage`が`true`（デフォルト）の場合、本番ビルド時に[`takumi-js`](https://github.com/kane50613/takumi)を使って各デッキ専用の1200×630 PNGカードを生成します。Chrome、Chromium、Puppeteerへの依存はありません。

- 配色のベースは各デッキの`theme`と`hue`から直接導出されます。
- フォントはローカルに取得・キャッシュされ、タイトルや説明にCJK文字が含まれる場合は自動的に`Noto Sans JP`へフォールバックします。
- オフライン環境かつキャッシュ済みフォントがない状態でCJKグリフが必要になった場合、ビルド全体を失敗させず警告をログ出力して該当画像のみスキップします。

## デッキ一覧（`virtual:presenit/decks`）

`virtual:presenit/decks`または型付きサブパスの`@ayaexptech/presen-it/decks`からデッキメタデータをインポートすると、独自の一覧ページを作成できます。

```ts
import { decks } from "@ayaexptech/presen-it/decks";

for (const deck of decks) {
    console.log(deck.title, deck.url, deck.slideCount);
}
```

各エントリは`PresenitDeck`を実装します。

- `url`: Viteの`base`を含むビューアーURL（末尾は`/`）
- `route`: `base`を含まない一意のルートパス（例: `/slides/intro/`）
- `source`: Viteの`root`からのMarkdownファイルの相対パス
- `title`: 解決済みのビューアータイトル
- `description`: フロントマターの説明文（未設定時は`""`）
- `slideCount`: スライド枚数
- `theme`: `"light" | "dark"`
- `hue`: 正規化された色相（`0–359`）
- `width`、`height`: スライドキャンバスのサイズ（ピクセル）
- `frontmatter`: カスタムキーを含むJSON互換のYAMLマッピング生データ

## ビューアーのショートカットと発表者ビュー

任意のデッキのURL末尾に`?presenter`を付けて開く（または`P`キーを押す）と、現在のスライド、次のスライド/ステップのプレビュー、スピーカーノート、経過タイマーを備えた同期型の発表者ビューが開きます。両タブは`BroadcastChannel`経由で同期します。

| キー                                       | 操作                                             |
| ------------------------------------------ | ------------------------------------------------ |
| `ArrowRight`、`Space`、`Enter`、`PageDown` | 次の段階表示ステップまたはスライドへ進む         |
| `ArrowLeft`、`PageUp`                      | 前の段階表示ステップまたはスライドへ戻る         |
| `Home` / `End`                             | 先頭または末尾のスライドへ移動                   |
| `O`                                        | スライド一覧グリッドの表示切り替え               |
| `P`                                        | 発表者ビュー（`?presenter`）を開く               |
| `F`                                        | フルスクリーン表示の切り替え                     |
| `L`                                        | レーザーポインターの切り替え                     |
| `B`、`.`                                   | ブラックアウト画面の切り替え                     |
| `T`                                        | タイマーの一時停止/再開（発表者ビュー）          |
| `R`                                        | タイマーのリセット（発表者ビュー）               |
| `Esc`                                      | アクティブなダイアログ、ブラックアウト、枠を解除 |

設定したアスペクト比でPDFとして書き出すには、ブラウザの印刷ダイアログ（またはツールバーの**Save as PDF**操作）を使用してください。

## ライセンス

Copyright (c) 2026- Ayasaka-Koto (AyaExpTech). [MIT License](LICENSE)のもとで公開されています。
