# AyaExpTech Presen'it!

[![JSR](https://jsr.io/badges/@ayaexptech/presen-it?label=Latest%20version)](https://jsr.io/@ayaexptech/presen-it)

Markdownでプレゼンテーション用スライドデッキを作成するためのViteプラグインです。段階表示（リビール）、マルチカラムレイアウト、GitHubアラート、整列付きGFMテーブル、KaTeX数式、公式Mermaid v13（`dagre`/`elk`+`$$math$$`）、同期対応の発表者ビュー、ブラウザからのPDF出力、そして`takumi-js`によるChrome不要のOGPカード生成を備えています。

- **Webサイト**: [`https://axt-studio.github.io/presen-it/`](https://axt-studio.github.io/presen-it/)
- **JSRパッケージ**: [`@ayaexptech/presen-it`](https://jsr.io/@ayaexptech/presen-it)
- **プラグイン利用ドキュメント**: [`apps/package/README.md`](apps/package/README.md)

## クイックスタート

[Vite+](https://viteplus.dev)を使い、Vite 8+プロジェクトにプラグインをインストールします。

```sh
vp add -D jsr:@ayaexptech/presen-it
```

`vite.config.ts`の設定、フロントマターのオプション、ディレクティブ、Mermaid v13の設定、`PresenitOptions`、`virtual:presenit/decks`、ビューアーのキーボードショートカットについては[`apps/package/README.md`](apps/package/README.md)を参照してください。

## モノレポ構成

| パス           | 説明                                                                                                                  |
| -------------- | --------------------------------------------------------------------------------------------------------------------- |
| `apps/package` | `@ayaexptech/presen-it`のViteプラグイン、Markdownパーサー、レンダラー、ビューアー、OGPジェネレーター（JSR公開対象）。 |
| `apps/preview` | サンプルデッキと一覧ページを備えたローカルプレビュー用ワークスペース。                                                |
| `apps/website` | GitHub Pagesにデプロイされるドキュメントのランディングページ（`./ogp.png`はパッケージのTakumiレンダラーで生成）。     |

## 開発（Vite+）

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

## リリース

GitHub Releaseを公開すると[`.github/workflows/release.yml`](.github/workflows/release.yml)が実行され、次のワークフローがトリガーされます。

1. **JSRへの公開**（[`publish-jsr.yml`](.github/workflows/publish-jsr.yml)）— リリースタグのバージョンで公開します。
2. **GitHub Pagesのデプロイ**（[`deploy-pages.yml`](.github/workflows/deploy-pages.yml)）— `apps/website`をデプロイします。

## ライセンス

Copyright (c) 2026- Ayasaka-Koto (AyaExpTech). [MIT License](LICENSE)のもとで公開されています。
