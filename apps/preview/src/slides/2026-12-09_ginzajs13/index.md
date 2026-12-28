---
title: 拡張機能でユーザーが書いたプログラムを実行したい！
description: ブラウザ拡張機能という制約の中でユーザーが入力したコードを実行する方法と試行錯誤
date: 2026-12-09
event: "Ginza.js#13"
footer: "拡張機能でユーザーが書いたプログラムを実行したい！ ― Ayasaka-Koto (AyaExpTech) @Ginza.js#13"
theme: dark
hue: 281.44
width: 1920
height: 1080
fontSize: 32
fontFamily:
    sans: [Ubuntu, "M PLUS 1", sans-serif]
    mono: ["M PLUS 1 Code", monospace]
break: soft
pageTransition:
    type: scroll
    duration: 0.25
animation:
    duration: 0.125
rawHTML: true
---

<!-- presen-it! slide-break (center-x=true) -->

<style>
    * {text-autospace: normal;}
</style>

# 拡張機能でユーザーが書いたプログラムを実行したい！

2026-12-09 ― Ayasaka-Koto (AyaExpTech) @Ginza.js#13

<!-- presen-it! slide-break -->

## 自己紹介

Handle Name: <span style="font-size:1.5em"><ruby>綾坂<rp>(</rp><rt>あやさか</rt><rp>)</rp></ruby>こと</span>

- ZEN大学 (知能情報社会学部) 2年生
- [Open Web Advocacy](https://open-web-advocacy.org/ja/) Member
- [AtCoder](https://atcoder.jp/users/AXT_AyaKoto) (Algorithm部門) Rate <b style="color: #00C0C0">1270</b>
- hololive(Vtuber) が好き
- 音ゲーマー (ホロドリ, Phigrosなど)
- メイン言語はTypeScript

詳しくはこれを見てください → https://axtech.dev/

<!-- presen-it! column-break (center-x=true) -->

![](https://axtech.dev/icons/Ayasaka-Koto/real.webp)

<!-- presen-it! slide-break -->

## 題材

「AyaExpTech Alcove」という拡張機能を作りました
<span style="opacity:.85;font-size:.85em">`/ˈeɪekstek ˈælkoʊv/`のように発音</span>

- Chrome・Firefox両対応
- 競技プログラミングサイトにコードエディタを埋め込む
- 書いたコードはその場でテスト実行できる <!-- presen-it! reveal (at=1) -->**←これ**<!-- presen-it! reveal -->

<span style="opacity:.85;font-size:.85em">対応言語はTypeScript, JavaScript, Python, Lua, Ruby, Brainfuck, Text</span>

https://github.com/AXT-Studio/Alcove

<!-- presen-it! column-break (center-x=true) -->

![](./assets/axt-alcove-screenshot.webp)

<!-- presen-it! slide-break -->

## ブラウザ内でユーザーが書いたコードを実行する ←やばそう

- 実行するだけなら外部の環境に頼ることもできる
    - [Paiza.io API](https://api.paiza.io/docs/swagger/#!/runners/)
    - [Wandbox](https://wandbox.org/)
    - 実際[AtCoder Easy Test v2](https://greasyfork.org/ja/scripts/433152-atcoder-easy-test-v2)はPython以外そうしているらしい？ <!-- presen-it! reveal (at=1) -->
- 外部実行にはデメリットもある
    - 依存するサービスに負荷がかかったり落ちたりしたときに使えなくなる
    - レスポンスを待つ必要があり、遅い <!-- presen-it! reveal (at=2) -->
- 内部で実行したい……が、できるのか？
    - やってみよう！(やってみた！)というのが今日のお話
    - ネタバレ: できたけどかなり大変だった

<!-- presen-it! slide-break -->

<!-- presen-it! column-break -->

## どうやって実行する？

<!-- presen-it! slide-break -->

## 一旦`eval()`

JavaScriptに限れば話は簡単で……

```js
const code = "console.log('Hello, World!');";
eval(code); // Log Output: Hello, World!
```

<!-- presen-it! slide-break -->

## いいわけないだろ

> [!WARNING]
> 警告: この関数に渡された引数は動的に構文解析され、JavaScriptとして実行されます。
> このAPIは[インジェクションシンク](https://developer.mozilla.org/ja/docs/Web/API/Trusted_Types_API#概念と使い方)と呼ばれ、[クロスサイトスクリプティング (XSS)](https://developer.mozilla.org/ja/docs/Web/Security/Attacks/XSS)攻撃の攻撃経路となる可能性があります。
> <span style="opacity:.85;font-size:.85em">(https://developer.mozilla.org/ja/docs/Web/JavaScript/Reference/Global_Objects/eval より)</span>

- [`eval()`のMDN Web Docs](https://developer.mozilla.org/ja/docs/Web/JavaScript/Reference/Global_Objects/eval)にも上のように書かれてる <!-- presen-it! reveal (at=1) -->
- そもそも拡張機能(Manifest V3)のContent Security Policyで`eval()`の使用が禁じられてる <!-- presen-it! reveal (at=2) -->
- 他の言語のコードも動かしたい
    - 私のメイン言語であるTypeScriptとか……
    - 少なくともAtCoderではC++に次いで利用者人口が多いPythonとか……

<!-- presen-it! reveal (at=3) -->

→ `eval()`は要件を満たせない！

<!-- presen-it! slide-break -->

## QuickJS……？

困ってインターネットをさまよってたら[こんな記事](https://ergofriend.hatenablog.com/entry/2024/10/17/005830)を見つけた

<!-- presen-it! reveal (at=1) -->

> - Manifest V3 が必須となった Chrome の拡張機能で eval() するには sandbox を使う必要がある
> - sandbox がない Firefox では V2 に戻せば unsafe-eval が使えるけど...
> - Chrome と Firefox で別の実装を抱えることになるし、セキュリティ格差が生じるのは困る ><
> - そうだ、**QuickJS(WASM)** でサクセスしよう！！！
>
> <span style="opacity:.85;font-size:.85em">(https://ergofriend.hatenablog.com/entry/2024/10/17/005830 より、強調は引用者による)</span>

どうやら「QuickJS」というものをWebAssemblyビルドしたものを使ってJavaScriptコードを実行できるらしい……？

<!-- presen-it! slide-break -->

## QuickJSとは？

> QuickJS is a **small and embeddable Javascript engine**. It supports the ES2025 specification.
>
> <span style="opacity:.85;font-size:.85em">(https://bellard.org/quickjs/ より、強調は引用者による)</span>

小さくて埋め込み用途とかを想定しているJavaScriptエンジンらしい

~~私はここで初めてV8, SpiderMonkey, JavaScriptCore以外のエンジンの存在を知りました~~

<!-- presen-it! slide-break -->

## QuickJSのEmscriptenビルド

[`quickjs-emscripten`](https://www.npmjs.com/package/quickjs-emscripten)というnpm packageがある

- Emscriptenは“C・C++コードをwasm向けにコンパイルするコンパイラ”(という理解でいいと思う)
- `quickjs-emscripten`は「QuickJSエンジンをEmscriptenでwasmコンパイルしてAPIを用意したもの」

……しかし、`quickjs-emscripten`は標準入出力を扱うAPIを持っていない！

<!-- presen-it! slide-break -->

## 標準入出力を扱いたい

競技プログラミングの問題は「標準入力から文字列を受け取り、標準出力に回答を出力する」形式がほとんど

- QuickJSインスタンス内に強引なshimを入れる……？
    - 出力はコンテキスト内に適当な`string[]`を用意して`console.log()`をその配列に投げるようにすればワンチャン…… <!-- presen-it! reveal (at=1) -->
    - 入力が「入力受け取りコードを置換」での対応になり、ちょっと不安
    - 出力もコンテキスト汚染をしてはいるのであまり好ましくはないか

そもそも、入出力の受け渡し自体に独自の仕組みを作ってそれをメンテするのは個人が片手間で維持するには少し重い

<!-- presen-it! slide-break -->

## AIに相談してみる

- 私「ぐえー　なんかうまい方法ないかな〜　AI、いい感じの方法ない？」 <!-- presen-it! reveal (at=1) -->
- AI「QuickJS-NGは公式でWASIビルドを提供していて、これを使うといいんじゃないですかね」 <!-- presen-it! reveal (at=2) -->
- 私「なんですかそれは」

<!-- presen-it! slide-break -->

## QuickJS-NGとは？

> This project is a **fork of the [original QuickJS project](https://bellard.org/quickjs)** by Fabrice Bellard and Charlie Gordon, **after it went dormant, with the intent of reigniting its development**.
>
> <span style="opacity:.85;font-size:.85em">(https://quickjs-ng.github.io/quickjs/ より、強調は引用者による)</span>

- 本家QuickJSが一時期開発を休止してたときに立ち上がったコミュニティによるフォークらしい
- [GitHub Releases](https://github.com/quickjs-ng/quickjs/releases)を見るとたしかに`qjs-wasi.wasm`がある

<!-- presen-it! slide-break -->

## WASIとは？

> The **WebAssembly System Interface (WASI)** is a group of **standards-track API specifications** for software compiled to the [W3C WebAssembly (Wasm) standard](https://www.w3.org/TR/wasm-core-2/).
> WASI is designed to **provide a secure standard interface** for applications that can be compiled to Wasm from any language, and that may run anywhere, from browsers to clouds to embedded devices.
>
> <span style="opacity:.85;font-size:.85em">(https://wasi.dev/ より、強調の一部は引用者による)</span>

WebAssemblyを基盤としてシステムアクセスなどの標準APIを定めた仕様……でいいですか？

- 素のwasmはファイルアクセスなどの方法を持っていない純粋に計算するだけのもの
- そこにOS機能へのアクセスを追加することで、Web以外の環境でもwasmのメリットを享受したい！
    - ポータビリティ、パフォーマンス、セキュリティ……

<!-- presen-it! slide-break -->

## 解決策: QuickJS-NGのWASIビルドを動かす

[`@bjorn3/browser_wasi_shim`](https://www.npmjs.com/package/@bjorn3/browser_wasi_shim)というnpm packageがある

- そもそもWASIには標準入出力の規定がある <!-- presen-it! reveal (at=1) -->
- `@bjorn3/browser_wasi_shim`を使えばWASIビルドの`.wasm`を読み込んで標準入出力を扱える <!-- presen-it! reveal (at=2) -->
- 入出力関連のコードのshimも比較的簡単に入れることができそう！
    - `import`文のパスの解決で`node:fs`とかを解決できるように若干改造を施す
    - [QuickJS(-NG) Standard Library](https://quickjs-ng.github.io/quickjs/stdlib)を使って`readFileSync`とかの代替実装を作る
    - “毎回先に評価するJSコード”を用意できるように若干改造して、そこで`process`とか`console`とかのshimも入れる

<!-- presen-it! reveal (at=3) -->

→ AyaExpTech AlcoveのJS実行ではこれを採用

<!-- presen-it! slide-break -->

## TypeScript: `@tsrs/wasm`

まあこれはほぼやるだけというか、JSに変換できれば勝ちなのでいくらでも選択肢はあるというか

- [`esbuild-wasm`](https://www.npmjs.com/package/esbuild-wasm)とか
- [`sucrase`](https://github.com/alangpierce/sucrase)とか

<!-- presen-it! reveal (at=1) -->

AyaExpTech Alcoveでは[`@tsrs/wasm`](https://www.npmjs.com/package/@tsrs/wasm)を採用

- [TypeScriptチームとも緊密に連携している](https://blog.cloudflare.com/typescript-rust-port/#:~:text=We%20are%20doing,TypeScript%20team)なら信頼度は高いだろう
- APIがブラウザ環境でも非常に使いやすい！助かる

<!-- presen-it! slide-break -->

## その他の対応言語

他にPython, Lua, Ruby, Brainfuck, Plaintext (cat)にも対応した　ありがとうGemini 4 Neon
基本方針はJS・TSと変わらずWASM・Emscripten・WASIを活用する形

- **Python** <span style="opacity:.85;font-size:.8em">― 少なくともAtCoderではC++に次いで利用者人口が多い言語</span>
    - [Pyodide](https://github.com/pyodide/pyodide)が標準入出力も自然に扱えるようなのでそのまま採用
      <span style="opacity:.8;font-size:.8em">Pyodide自体はCPythonのEmscriptenビルドらしい</span>
- **Lua** <span style="opacity:.8;font-size:.8em">― 競プロ人口は少ないが、ランダムテスト機能などを考えるとミニマルな言語として対応する価値がありそう</span>
    - WASIビルドを自前で用意　ありがとうGemini 4 Neon → [`AXT-AyaKoto/lua-wasi`](https://github.com/AXT-AyaKoto/lua-wasi)
- **Ruby** <span style="opacity:.8;font-size:.8em">― 標準ライブラリが非常に充実してて、好んで使う競プロerがそこそこいるっぽい</span>
    - なんと、公式が[`ruby.wasm`](https://github.com/ruby/ruby.wasm)というWASIビルドを用意してくれている
- **Brainfuck** <span style="opacity:.8;font-size:.8em">― 完全なネタ枠</span>
    - JSで直接インタプリタ実装しました([参考](https://github.com/AXT-Studio/Alcove/blob/main/src/utils/language-workers/brainfuck/interpreter.ts)) <span style="opacity:.8;font-size:.8em;text-decoration:line-through;">一回やってみたかったんです</span>
- **Plaintext (`cat`)** <span style="opacity:.8;font-size:.8em">― 拡張機能本体が提供する機能の都合で「入力コードをそのまま出力に流す」ものが必要だったので対応</span>
    - 実装するとか以前に返すだけ

<!-- presen-it! slide-break -->

<!-- presen-it! column-break -->

## どこで実行する？

<!-- presen-it! slide-break -->

## どこで実行する？

- とりあえずユーザーコードを実行することはできそう
- ……が、そのまま実装したらいけるわけではなかった

<!-- presen-it! slide-break -->

## TLEノックアウト

競技プログラミングの問題には「実行時間制限」がついている

- 提出コードの実行時間が一定時間を超えたらそこで実行が打ち切られ、ジャッジはその提出を不正解とみなす
- Time Limit Exceededの略を取って、ジャッジ結果に「TLE」と表記される

<!-- presen-it! reveal (at=1) -->

「TLEノックアウト」の挙動は何らかの方法で再現することが求められる

- 競技プログラミング向けである以上、テスト実行でもジャッジの挙動はある程度再現されるべき
- 無限ループなどを止めることができずに永遠にリソースを食い続けたりすることを阻止すべき

<!-- presen-it! slide-break -->

## exportされたwasm関数は同期的

[JSにexportされたwasm関数](https://developer.mozilla.org/ja/docs/WebAssembly/Guides/Exported_functions)の実行は同期的

- 一度wasmの実行を開始するとそのスレッドはwasmの実行が完了するまでブロックされる
- 単に`setTimeout()`でノックアウト処理を書いても、wasmの実行が終わるまで`setTimeout`に渡した関数は実行されない

[JSの実行モデル](https://developer.mozilla.org/ja/docs/Web/JavaScript/Reference/Execution_model#「完了まで実行」)を踏まえると、まあ[Web Worker](https://developer.mozilla.org/ja/docs/Web/API/Web_Workers_API)を使うことにはなりそう

<span style="opacity:.8;font-size:.8em">リファレンス眺めながらヒント探すかぁ〜……</span>

<!-- presen-it! slide-break -->

## `worker.terminate()`

> **`terminate()`**は`Worker`インターフェイスのメソッドで、**このワーカーを即座に停止させます**。
> これは**ワーカーに対してその動作を終了する機会を提供するものではありません。即時に停止させます**。
>
> <span style="opacity:.85;font-size:.85em">(https://developer.mozilla.org/ja/docs/Web/API/Worker/terminate より、強調の一部は引用者による)</span>

<b style="font-size:1.5em">これだーー！！！！</b>

<!-- presen-it! reveal (at=1) -->

- 実際にコード実行をやるwasmモジュールはWeb Worker側で呼び出すことにする
- TLEノックアウトはWeb Workerごと`terminate()`で落としてしまう

<!-- presen-it! slide-break -->

## Content Scriptでは動かない

そしたらあとは書くだけですね！！

<!-- presen-it! reveal (at=1) -->

![Direct new Worker() failed: SecurityError: Failed to construct 'Worker'](./assets/content-scripts-error.webp)

あれぇ〜

<!-- presen-it! slide-break -->

## Same-Origin Policy

`new Worker()`がSame-Origin Policyで弾かれているっぽい

- Content Scriptsのオリジンはサイト自体
    - AyaExpTech Alcoveの場合`https://atcoder.jp`など <!-- presen-it! reveal (at=1) -->
- 拡張機能に同梱したスクリプトのオリジンは拡張機能側
    - Chromeなら`chrome-extension://...`
    - Firefoxなら`moz-extension://...` <!-- presen-it! reveal (at=2) -->
- 異なるオリジンなのでSame-Origin Policyで弾いてくる

<!-- presen-it! reveal (at=3) -->

じゃあ`Blob`にすればいけるか……？

- `fetch()`して`Blob`にして`URL.createObjectURL()`に通せばBlob URLができる
- Blob URLは作成元のサイトのオリジンを引き継ぐのでSame-Origin Policyには引っかからないはず

<!-- presen-it! slide-break -->

## 残念でした

![Creating a worker from 'blob:...' violates the following Content Security Policy directive: "worker-src 'self'". The action has been blocked.](./assets/content-script-blob-error.webp)

だめか〜

<!-- presen-it! slide-break -->

## Content Security Policy

ホストページ側のContent Security Policyに阻まれて結局無理

- `Content-Security-Policy`レスポンスヘッダーを変えれるのはサイト管理者のみ
- ~~どうやらこっちでレスポンスヘッダーを書き換えることもできるらしいが、さすがに却下~~

結局Content ScriptsでWorkerを立ててWasmを実行するというのは無理っぽい

<!-- presen-it! slide-break -->

## Background Scriptsに移動する

別に拡張機能はContent Scriptsしか使えないわけではない

- [Background Pages](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Background_scripts)というのがある
    - メインのページとは別コンテキスト・別オリジンの隠しHTMLページになる
    - Background Pagesのオリジンは`*-extension://...`になるのでSame-Origin Policyに引っかからない
    - Content Security Policyも設定すれば許可できる
- 今回使っているフレームワーク“[WXT](https://wxt.dev/guide/essentials/entrypoints.html#background)”では“Background” EntrypointがBackground Pagesになるっぽい

<!-- presen-it! column-break -->

<style>.alc-s1{--s1-bg:oklch(0.145 0.005 281.44);--s1-zone:oklch(0.185 0.006 281.44);--s1-node:oklch(0.22 0.007 281.44);--s1-accent-bg:oklch(0.25 0.055 281.44);--s1-text:oklch(0.96 0.004 281.44);--s1-muted:oklch(0.76 0.008 281.44);--s1-border:oklch(0.32 0.008 281.44);--s1-border-strong:oklch(0.46 0.012 281.44);--s1-accent:oklch(0.74 0.16 281.44);--s1-grid:oklch(0.24 0.006 281.44);box-sizing:border-box;width:100%;padding:20px 24px;border-radius:14px;border:1px solid var(--s1-border);background-color:var(--s1-bg);background-image:radial-gradient(var(--s1-grid) 1px,transparent 1px);background-size:18px 18px;color:var(--s1-text);font-family:Ubuntu,"M PLUS 1",sans-serif;font-size:21px;line-height:1.35}.alc-s1 *,.alc-s1 ::after,.alc-s1 ::before{box-sizing:border-box}.alc-s1-head{display:flex;flex-direction:column;align-items:flex-start;gap:8px;margin-bottom:16px}.alc-s1-title{font-size:26px;font-weight:700;line-height:1.25;letter-spacing:-.015em;color:var(--s1-text)}.alc-s1-tag{display:inline-flex;align-items:center;padding:4px 14px;border-radius:999px;border:1px solid var(--s1-accent);background:var(--s1-accent-bg);color:var(--s1-accent);font-size:20px;font-weight:600}.alc-s1-flow{display:flex;flex-direction:column;align-items:stretch;gap:10px}.alc-s1-zone{display:flex;flex-direction:column;gap:10px;padding:16px 18px;border-radius:10px;border:1px solid var(--s1-border-strong);background:var(--s1-zone)}.alc-s1-zone--ext{border-color:var(--s1-accent)}.alc-s1-zone-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px}.alc-s1-zone-name{font-size:22px;font-weight:700;color:var(--s1-text)}.alc-s1-origin{font-family:"M PLUS 1 Code",monospace;font-size:20px;color:var(--s1-muted)}.alc-s1-ext-col{display:flex;flex-direction:column;align-items:stretch;gap:8px}.alc-s1-node{display:flex;flex-direction:column;justify-content:center;gap:4px;padding:14px 18px;border-radius:8px;border:1px solid var(--s1-border);background:var(--s1-node)}.alc-s1-node--accent{border-color:var(--s1-accent);background:var(--s1-accent-bg);box-shadow:inset 4px 0 0 var(--s1-accent)}.alc-s1-node-title{font-size:26px;font-weight:700;line-height:1.25;color:var(--s1-text)}.alc-s1-node-sub{font-size:21px;line-height:1.3;color:var(--s1-muted)}.alc-s1-conn{display:flex;align-items:center;justify-content:center;gap:12px;padding:2px 0}.alc-s1-conn-label{font-family:"M PLUS 1 Code",monospace;font-size:22px;font-weight:700;color:var(--s1-accent)}.alc-s1-conn-sub{font-size:20px;color:var(--s1-muted)}.alc-s1-svg-v{display:block;width:26px;height:42px;flex-shrink:0}.alc-s1-line{stroke:var(--s1-accent);stroke-width:2.5;stroke-dasharray:5 5;fill:none;animation:alc-s1-dash 1.6s linear infinite}.alc-s1-arrow{fill:var(--s1-accent)}@keyframes alc-s1-dash{to{stroke-dashoffset:-20}}@media (prefers-reduced-motion:reduce){.alc-s1-line{animation:none;stroke-dasharray:none}}@media (forced-colors:active){.alc-s1{background:Canvas;background-image:none;color:CanvasText;border-color:CanvasText}.alc-s1-node,.alc-s1-zone{background:Canvas;border-color:CanvasText}.alc-s1-node--accent,.alc-s1-tag,.alc-s1-zone--ext{border-color:Highlight;box-shadow:none}.alc-s1-conn-label,.alc-s1-tag{color:Highlight}.alc-s1-line{stroke:Highlight}.alc-s1-arrow{fill:Highlight}}</style><div class="alc-s1" role="region" aria-label="Background Page を経由した Wasm 実行構成図（スライド用）"><div class="alc-s1-head"><div class="alc-s1-title">Background Page 経由での Wasm 実行（MV2 想定）</div><div class="alc-s1-tag">オリジン境界をメッセージングで越える</div></div><div class="alc-s1-flow"><div class="alc-s1-zone"><div class="alc-s1-zone-head"><span class="alc-s1-zone-name">ホストページ</span><span class="alc-s1-origin">https://atcoder.jp</span></div><div class="alc-s1-node"><div class="alc-s1-node-title">Content Script</div><div class="alc-s1-node-sub">コード送信・結果表示</div></div></div><div class="alc-s1-conn"><svg class="alc-s1-svg-v" viewBox="0 0 26 42" aria-hidden="true"><path class="alc-s1-line" d="M13 8 V34"/><polygon class="alc-s1-arrow" points="7,10 13,1 19,10"/><polygon class="alc-s1-arrow" points="7,32 13,41 19,32"/></svg><span class="alc-s1-conn-label">runtime.sendMessage()</span><span class="alc-s1-conn-sub">入力 / 結果</span></div><div class="alc-s1-zone alc-s1-zone--ext"><div class="alc-s1-zone-head"><span class="alc-s1-zone-name">拡張機能コンテキスト</span><span class="alc-s1-origin">*-extension://...</span></div><div class="alc-s1-ext-col"><div class="alc-s1-node"><div class="alc-s1-node-title">Background Page</div><div class="alc-s1-node-sub">Worker 管理 / terminate()</div></div><div class="alc-s1-conn"><svg class="alc-s1-svg-v" viewBox="0 0 26 42" aria-hidden="true"><path class="alc-s1-line" d="M13 2 V33"/><polygon class="alc-s1-arrow" points="7,31 13,41 19,31"/></svg><span class="alc-s1-conn-label">new Worker()</span></div><div class="alc-s1-node alc-s1-node--accent"><div class="alc-s1-node-title">Web Worker + Wasm</div><div class="alc-s1-node-sub">別スレッドで同期実行</div></div></div></div></div></div>

<!-- presen-it! slide-break -->

## 実際にやってみた

Content ScriptとBackground Pageの間の通信方法は用意されているので割と素直に書ける
<span style="opacity:.85;font-size:.85em">送信が`browser.runtime.sendMessage(message)`、受信が`browser.runtime.onMessage.addListener((message, sender) => {...})`</span>

![Background Worker succeeded (Firefox)](./assets/firefox-background-succeed.webp)

できました！めでたしめでたし！！

<!-- presen-it! slide-break -->

## Chromeでも……

一応Chromeでも確認しておきましょうね。

![ReferenceError: Worker is not defined (Chrome)](./assets/chrome-background-failed.webp)

あれぇ〜……？

<!-- presen-it! slide-break -->

## WXT “Background Entrypoint”の罠

WXTのドキュメントのBackground Entrypointの項をよく読むと……

> For **MV2**, the background is added as a script to the **background page**.
> For **MV3**, the background becomes a **service worker**.
>
> <span style="opacity:.85;font-size:.85em">(https://wxt.dev/guide/essentials/entrypoints.html#background より、強調の一部は引用者による)</span>

WXTのBackground EntrypointはManifest V3ではService Workerになる！

<!-- presen-it! reveal (at=1) -->

- Service Workerのコンテキストには`Worker`コンストラクタが存在しない
    - グローバルオブジェクトが`window`であるBackground Pagesと異なる
- つまり今は「MV2では動くけどMV3では動かない」という状態
- 私はFirefoxユーザーだが、Chromeとの両対応を目指していたので対策を考える必要がある

<!-- presen-it! slide-break -->

## Offscreen Document

- Chromeには[Offscreen Document](https://developer.chrome.com/docs/extensions/reference/api/offscreen?hl=ja)というものがある
    - こっちは非表示のページとして扱われる
    - Firefox(MV2)にはない機能なのでMV2/MV3の分岐は書くことになる
- WXTでは[Unlisted Pages](https://wxt.dev/guide/essentials/entrypoints.html#unlisted-pages)として同梱したページを`browser.offscreen.createDocument()`で読めば使える

<!-- presen-it! reveal (at=1) -->

![Offscreen Worker succeeded (Chrome)](./assets/chrome-offscreen-succeed.webp)

やったーーーー！！！！

<!-- presen-it! slide-break -->

## 要するに

こうすればいい！

<style>.alc-s2{--s2-bg:oklch(0.145 0.005 281.44);--s2-zone:oklch(0.185 0.006 281.44);--s2-node:oklch(0.22 0.007 281.44);--s2-accent-bg:oklch(0.25 0.055 281.44);--s2-text:oklch(0.96 0.004 281.44);--s2-muted:oklch(0.76 0.008 281.44);--s2-border:oklch(0.32 0.008 281.44);--s2-border-strong:oklch(0.46 0.012 281.44);--s2-accent:oklch(0.74 0.16 281.44);--s2-grid:oklch(0.24 0.006 281.44);box-sizing:border-box;width:100%;padding:22px 24px;border-radius:14px;border:1px solid var(--s2-border);background-color:var(--s2-bg);background-image:radial-gradient(var(--s2-grid) 1px,transparent 1px);background-size:18px 18px;color:var(--s2-text);font-family:Ubuntu,"M PLUS 1",sans-serif;font-size:21px;line-height:1.35}.alc-s2 *,.alc-s2 ::after,.alc-s2 ::before{box-sizing:border-box}.alc-s2-head{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:18px}.alc-s2-title{font-size:28px;font-weight:700;line-height:1.25;letter-spacing:-.015em;color:var(--s2-text)}.alc-s2-tag{display:inline-flex;align-items:center;padding:5px 16px;border-radius:999px;border:1px solid var(--s2-accent);background:var(--s2-accent-bg);color:var(--s2-accent);font-size:22px;font-weight:600;white-space:nowrap}.alc-s2-flow{display:flex;align-items:stretch;gap:16px}.alc-s2-zone{display:flex;flex-direction:column;gap:12px;padding:16px 18px;border-radius:10px;border:1px solid var(--s2-border-strong);background:var(--s2-zone)}.alc-s2-zone--host{flex:0 0 280px}.alc-s2-zone--ext{flex:1;min-width:0;border-color:var(--s2-accent)}.alc-s2-zone-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px}.alc-s2-zone--host .alc-s2-zone-head{flex-direction:column;align-items:flex-start;gap:2px}.alc-s2-zone-name{font-size:23px;font-weight:700;color:var(--s2-text)}.alc-s2-origin{font-family:"M PLUS 1 Code",monospace;font-size:20px;color:var(--s2-muted)}.alc-s2-host-body{flex:1;display:flex;flex-direction:column;justify-content:center}.alc-s2-conn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;flex-shrink:0}.alc-s2-conn-label{font-family:"M PLUS 1 Code",monospace;font-size:20px;font-weight:700;color:var(--s2-accent);white-space:nowrap}.alc-s2-svg-h{display:block;width:160px;height:28px;flex-shrink:0}.alc-s2-svg-step{display:block;width:100%;min-width:56px;height:22px}.alc-s2-line{stroke:var(--s2-accent);stroke-width:2.5;stroke-dasharray:5 5;fill:none;animation:alc-s2-dash 1.6s linear infinite}.alc-s2-arrow{fill:var(--s2-accent)}.alc-s2-tracks{display:flex;flex-direction:column;gap:14px;flex:1}.alc-s2-track{display:flex;flex-direction:column;gap:10px;padding:14px 16px;border-radius:8px;border:1px solid var(--s2-border);background:var(--s2-bg)}.alc-s2-track--mv3{border-color:var(--s2-accent)}.alc-s2-track-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding-bottom:6px;border-bottom:1px solid var(--s2-border)}.alc-s2-track-name{font-size:23px;font-weight:700;color:var(--s2-text)}.alc-s2-track-sub{font-family:"M PLUS 1 Code",monospace;font-size:20px;color:var(--s2-muted)}.alc-s2-track--mv3 .alc-s2-track-sub{color:var(--s2-accent)}.alc-s2-steps{display:flex;align-items:center;gap:10px}.alc-s2-node{display:flex;flex-direction:column;justify-content:center;gap:3px;padding:12px 16px;border-radius:8px;border:1px solid var(--s2-border);background:var(--s2-node);flex:1;min-width:0}.alc-s2-node--end{flex:0 0 265px}.alc-s2-node--accent{border-color:var(--s2-accent);background:var(--s2-accent-bg);box-shadow:inset 4px 0 0 var(--s2-accent)}.alc-s2-node-title{font-size:25px;font-weight:700;line-height:1.25;color:var(--s2-text);white-space:nowrap}.alc-s2-node-sub{font-size:20px;line-height:1.3;color:var(--s2-muted)}.alc-s2-step-arrow{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;flex:0 0 auto;font-family:"M PLUS 1 Code",monospace;font-size:19px;font-weight:700;color:var(--s2-accent);white-space:nowrap}.alc-s2-step-arrow--stretch{flex:1;min-width:120px}@keyframes alc-s2-dash{to{stroke-dashoffset:-20}}@media (prefers-reduced-motion:reduce){.alc-s2-line{animation:none;stroke-dasharray:none}}@media (forced-colors:active){.alc-s2{background:Canvas;background-image:none;color:CanvasText;border-color:CanvasText}.alc-s2-node,.alc-s2-track,.alc-s2-zone{background:Canvas;border-color:CanvasText}.alc-s2-node--accent,.alc-s2-tag,.alc-s2-track--mv3,.alc-s2-zone--ext{border-color:Highlight;box-shadow:none}.alc-s2-conn-label,.alc-s2-step-arrow,.alc-s2-tag,.alc-s2-track--mv3 .alc-s2-track-sub{color:Highlight}.alc-s2-line{stroke:Highlight}.alc-s2-arrow{fill:Highlight}}</style><div class="alc-s2" role="region" aria-label="Offscreen Document を含めた最終構成図（スライド用）"><div class="alc-s2-head"><div class="alc-s2-title">MV2 / MV3 両対応の Wasm 実行リレー</div><div class="alc-s2-tag">Chrome (MV3) のみ Offscreen Document を経由</div></div><div class="alc-s2-flow"><div class="alc-s2-zone alc-s2-zone--host"><div class="alc-s2-zone-head"><span class="alc-s2-zone-name">ホストページ</span><span class="alc-s2-origin">https://atcoder.jp</span></div><div class="alc-s2-host-body"><div class="alc-s2-node"><div class="alc-s2-node-title">Content Script</div><div class="alc-s2-node-sub">入力送信・結果表示</div></div></div></div><div class="alc-s2-conn"><svg class="alc-s2-svg-h" viewBox="0 0 160 28" aria-hidden="true"><path class="alc-s2-line" d="M10 14 H150"/><polygon class="alc-s2-arrow" points="12,8 2,14 12,20"/><polygon class="alc-s2-arrow" points="148,8 158,14 148,20"/></svg><span class="alc-s2-conn-label">runtime.sendMessage()</span></div><div class="alc-s2-zone alc-s2-zone--ext"><div class="alc-s2-zone-head"><span class="alc-s2-zone-name">拡張機能コンテキスト</span><span class="alc-s2-origin">*-extension://...</span></div><div class="alc-s2-tracks"><div class="alc-s2-track"><div class="alc-s2-track-head"><span class="alc-s2-track-name">Firefox (MV2)</span><span class="alc-s2-track-sub">window あり</span></div><div class="alc-s2-steps"><div class="alc-s2-node"><div class="alc-s2-node-title">Background Page</div><div class="alc-s2-node-sub">直接 Worker 起動</div></div><div class="alc-s2-step-arrow alc-s2-step-arrow--stretch"><svg class="alc-s2-svg-step" viewBox="0 0 120 22" preserveAspectRatio="none" aria-hidden="true"><path class="alc-s2-line" d="M2 11 H110"/><polygon class="alc-s2-arrow" points="108,6 118,11 108,16"/></svg><span>new Worker()</span></div><div class="alc-s2-node alc-s2-node--end alc-s2-node--accent"><div class="alc-s2-node-title">Web Worker + Wasm</div><div class="alc-s2-node-sub">terminate() 可</div></div></div></div><div class="alc-s2-track alc-s2-track--mv3"><div class="alc-s2-track-head"><span class="alc-s2-track-name">Chrome (MV3)</span><span class="alc-s2-track-sub">Worker なし</span></div><div class="alc-s2-steps"><div class="alc-s2-node"><div class="alc-s2-node-title">Service Worker</div><div class="alc-s2-node-sub">リレー役</div></div><div class="alc-s2-step-arrow"><svg class="alc-s2-svg-step" viewBox="0 0 80 22" aria-hidden="true"><path class="alc-s2-line" d="M2 11 H70"/><polygon class="alc-s2-arrow" points="68,6 78,11 68,16"/></svg><span>sendMessage()</span></div><div class="alc-s2-node alc-s2-node--accent"><div class="alc-s2-node-title">Offscreen Doc</div><div class="alc-s2-node-sub">非表示ページ</div></div><div class="alc-s2-step-arrow"><svg class="alc-s2-svg-step" viewBox="0 0 80 22" aria-hidden="true"><path class="alc-s2-line" d="M2 11 H70"/><polygon class="alc-s2-arrow" points="68,6 78,11 68,16"/></svg><span>new Worker()</span></div><div class="alc-s2-node alc-s2-node--end alc-s2-node--accent"><div class="alc-s2-node-title">Web Worker + Wasm</div><div class="alc-s2-node-sub">terminate() 可</div></div></div></div></div></div></div></div>

<!-- presen-it! slide-break -->

<!-- presen-it! column-break -->

## 余談

<!-- presen-it! slide-break -->

## 余談1: セキュリティ守るのって大変だ……

安全性を守るための制約に引っかかりまくった

- `eval()`
- Same-Origin Policy
- Content Security Policy
- ~~ストアの審査 (今2回却下されてる)~~

守るのは面倒だけど、それによって安全を担保してるんだからやらないといけない

<!-- presen-it! slide-break -->

## 余談2: 知見を残し、発信することの価値

- 面倒だったので似たことをする人が同じところで引っかかって長時間苦しんでほしくない
- あるいは、AIが同じ流れで修正を繰り返してトークンを浪費するのを避けたい

<!-- presen-it! reveal (at=1) -->

そう考えると知見の発信って偉大すぎる

- 登壇してる人、記事書いてる人、Twitterでつぶやいてる人、全員素晴らしい
- 拙かろうが発信してるやつは全員偉い

<!-- presen-it! reveal (at=2) -->

記録に残そう！発信しよう！共有しよう！

- 私は喋り慣れてるので、軽く相談に乗るくらいはできます
- きっとここにいるほとんどの人間は自分が知っていることに関する軽い相談くらいなら応じてくれます

<!-- presen-it! slide-break (center-x=true) -->

# 拡張機能でユーザーが書いたプログラムを実行したい！

_Thank you for listening!_
2026-12-09 ― Ayasaka-Koto (AyaExpTech) @Ginza.js#13
