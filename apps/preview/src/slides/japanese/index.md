---
title: Presen'it! v3日本語デモ
description: M PLUS 1とUbuntuを使ったライトテーマのデモ。<ruby>表示、表の揃え、日本語ラベルと数式を含むMermaid図を確認できます。
theme: light
hue: 281.44
fontFamily:
    sans: ["Ubuntu", "M PLUS 1", "sans-serif"]
    mono: ["M PLUS 1 Code", "ui-monospace", "monospace"]
pageTransition:
    type: scroll
    duration: 0.25
rawHTML: true
footer: Presen'it! v3日本語デモ
---

<!-- presen-it! slide-break (center-x=true&center-y=true) -->

# Presen'it! v3<ruby>日本語<rt>にほんご</rt></ruby>デモ

ライトテーマ・`hue: 281.44`・スクロール遷移の<ruby>検証<rt>けんしょう</rt></ruby>デッキ

<!-- 最初のスライドではフォント、ルビ表示、ライトテーマのコントラストを確認します。 -->

<!-- presen-it! slide-break -->

## フォントと<ruby>表現<rt>ひょうげん</rt></ruby>の確認

`rawHTML: true`を有効にすると、日本語の<ruby>発表資料<rt>はっぴょうしりょう</rt></ruby>で`<ruby>`タグをそのまま利用できます。

- 見出しと本文: `Ubuntu`, `M PLUS 1`, `sans-serif`
- 等幅フォント: `M PLUS 1 Code`, `ui-monospace`, `monospace`
- ページ遷移: `scroll`（`0.25s`）

> [!NOTE]
> スピーカーノートは`P`キーで開く発表者コンソールから確認できます。

<!-- presen-it! slide-break -->

## 項目別の比較表

| 既定     | 左揃え           | 中央揃え | 右揃え |
| -------- | :--------------- | :------: | -----: |
| 変換処理 | マークダウン解析 |  構造化  |  12 ms |
| 図表描画 | Mermaid v13      |   SVG    |  48 ms |
| 数式処理 | KaTeX / TeX      |   パス   |  16 ms |
| OGP生成  | Takumi           |   PNG    | 180 ms |

<!-- 列の揃え（既定・左・中央・右）が日本語と英数字の混在でも崩れないことを確認します。 -->

<!-- presen-it! slide-break -->

## 日本語ラベルと数式のMermaid図

```mermaid
flowchart LR
    A["入力Markdown"] --> B["変換処理"]
    B --> C["エネルギー $$E = mc^2$$"]
    C --> D["出力HTML / PNG"]
```

<!-- Mermaid v13のTeX数式プラグインと日本語ラベルの組み合わせを確認します。 -->

<!-- presen-it! slide-break (center-x=true&center-y=true) -->

## ご清聴ありがとうございました

[英語ショーケース](../showcase/index.md)と[アーキテクチャ資料](../architecture/index.md)もあわせて確認できます。

<!-- 発表を締めくくり、質問を受け付けます。 -->
