# AyaExpTech Presen'it!

[![JSR](https://jsr.io/badges/@ayaexptech/presen-it?label=Latest%20version)](https://jsr.io/@ayaexptech/presen-it)

―― _Just write Markdown. Your slides are ready._

Markdownから簡単に整ったプレゼンスライドを作ることができるViteプラグインです。

- Markdownに(HTMLコメント形式の)Directiveを少し加えるだけで、改ページ・段組み・段階表示をすることができます
- ライブプレビュー、複数デッキの静的ビルド、発表者ビュー、ブラウザ印刷によるPDF保存に対応しています

> [!CAUTION]
> このツールは、そのほとんどがAIによって実装された、いわゆるVibe-Codingプロダクトです。  
> AIへの指示を行った私(綾坂こと)自身が使用しているためある程度品質については保証しますが、コードベースのほとんどをAIエージェントに委任しているプロダクトであることには留意してください。  
> なお、使用ツール・モデルは以下のとおりです。
>
> - Antigravity: Gemini Neon, Gemini Helium

## License

copyright (c) 2026- Ayasaka-Koto(AyaExpTech).  
Released under the [MIT License](LICENSE).

## Quick Start

Vite+をお使いの方は、[`vp create`](https://viteplus.dev/guide/create#template-sources)コマンドを用いてスターターテンプレート([`AXT-AyaKoto/axt-presen-it-template`](https://github.com/AXT-AyaKoto/axt-presen-it-template))を展開できます。

```sh
vp create github:AXT-AyaKoto/axt-presen-it-template
```

また、[`AXT-AyaKoto/agent-skills`](https://github.com/AXT-AyaKoto/agent-skills)にAgent Skills `create-slides-using-presen-it`が用意されています。  
必要に応じてどうぞ。

```sh
npx skills add AXT-AyaKoto/agent-skills --skill create-slides-using-presen-it
```

## インストール・セットアップ

Vite 8(以上)導入済みのプロジェクトに、`@ayaexptech/presen-it`を追加します。

```sh
pnpm add -D jsr:@ayaexptech/presen-it  # pnpmを使う場合
vp add -D jsr:@ayaexptech/presen-it    # Vite+を使う場合 (pnpm or yarn使用時限定)
```

そのうえで、`vite.config.ts`に`presenit`をプラグインとして使用するよう記述します。

```ts
// vite.config.ts
import { defineConfig } from "vite";
import presenit from "@ayaexptech/presen-it";

export default defineConfig({
    plugins: [presenit()],
});
```

詳しくは[`apps/package/README.md`](apps/package/README.md)を参照してください。

## for Developers

### モノレポ構成

| パス           | 説明                                                                                                                  |
| -------------- | --------------------------------------------------------------------------------------------------------------------- |
| `apps/package` | `@ayaexptech/presen-it`のViteプラグイン、Markdownパーサー、レンダラー、ビューアー、OGPジェネレーター（JSR公開対象）。 |
| `apps/preview` | サンプルデッキと一覧ページを備えたローカルプレビュー用ワークスペース。                                                |
| `apps/website` | GitHub Pagesにデプロイされるドキュメントのランディングページ（`./ogp.png`はパッケージのTakumiレンダラーで生成）。     |

### 開発（Vite+）

このリポジトリでは**Vite+**（`vp`）とNode.js`>=22.18.0`を使用します。

```sh
vp install
```

主なコマンド:

| コマンド                                          | 用途                                                       |
| ------------------------------------------------- | ---------------------------------------------------------- |
| `vp run dev:preview`                              | サンプルデッキのローカルプレビューサーバーを起動します。   |
| `vp run dev:website`                              | Webサイトの開発サーバーを起動します。                      |
| `vp check`                                        | ワークスペース全体のフォーマット・lint・型チェックを実行。 |
| `vp test run`                                     | ユニットテストを実行します。                               |
| `vp run build`                                    | `apps/package`、`apps/preview`、`apps/website`をビルド。   |
| `vp run --filter @ayaexptech/presen-it check:jsr` | JSRパッケージ公開のドライランを実行します。                |

`--filter`を指定すると、個別のアプリのみを対象にできます。

```sh
vp run --filter @ayaexptech/presen-it build
vp run --filter @ayaexptech/presen-it-website build
```

### リリース

GitHub Releaseを公開すると[`.github/workflows/release.yml`](.github/workflows/release.yml)が実行され、次のワークフローがトリガーされます。

1. **JSRへの公開**（[`publish-jsr.yml`](.github/workflows/publish-jsr.yml)）— リリースタグのバージョンで公開します。
2. **GitHub Pagesのデプロイ**（[`deploy-pages.yml`](.github/workflows/deploy-pages.yml)）— `apps/website`をデプロイします。
