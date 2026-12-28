---
title: 高速なデータ構造の話をしよう (Priority Queueを例に)
description: Priority Queue (優先度付きキュー)を例に、計算量オーダーに注目した高速化の工夫の重要性を紹介する
date: 2026-12-21
event: "TSKaigi Mashup #6 × 五反田.ts"
footer: "高速なデータ構造の話をしよう (Priority Queueを例に) ― Ayasaka-Koto (AyaExpTech) @TSKaigi Mashup #6 × 五反田.ts"
theme: dark
hue: 281.44
width: 1920
height: 1080
fontSize: 36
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

# 高速なデータ構造の話をしよう <span style="font-size:.67em">(Priority Queueを例に)</span>

2026-12-21 ― Ayasaka-Koto (AyaExpTech) @TSKaigi Mashup #6 × 五反田.ts

<!-- presen-it! slide-break -->

## 自己紹介

Handle Name: <span style="font-size:1.5em"><ruby>綾坂<rp>(</rp><rt>あやさか</rt><rp>)</rp></ruby>こと</span>

- 20歳 / ZEN大学 (知能情報社会学部) 2年生
- [AtCoder](https://atcoder.jp/users/AXT_AyaKoto) (Algorithm部門) Rate <b style="color: #00C0C0">1321</b>
- [Open Web Advocacy](https://open-web-advocacy.org/ja/) Member
- メイン言語はTypeScript (競プロも)
- Faves: 音ゲー<span style="font-size:.85em;opacity:.85">(ホロドリ, Phigros)</span>, hololive<span style="font-size:.85em;opacity:.85">(Vtuber)</span>

詳しくはこれを見てください → https://axtech.dev/

<!-- presen-it! column-break (center-x=true) -->

![](https://axtech.dev/icons/Ayasaka-Koto/real.webp)

<!-- presen-it! slide-break (center-x=true) -->

## 今日主張したいこと

<!-- presen-it! reveal (at=1) -->

<b style="font-size:2.5em">JS/TS標準はデータ構造が少なすぎる！！</b>

<!-- presen-it! slide-break (center-x=true) -->

最近こんなツイートを見ました

<article class="x-embed" aria-label="X（旧Twitter）の投稿の引用">
  <header class="x-embed-header">
    <div class="x-embed-author">
      <div class="x-embed-avatar" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2.25c-4.2 0-7.75 2.15-7.75 5.25 0 .69.56 1.25 1.25 1.25h13c.69 0 1.25-.56 1.25-1.25 0-3.1-3.55-5.25-7.75-5.25Z"/></svg>
      </div>
      <div class="x-embed-identity">
        <span class="x-embed-name">ユーザー</span>
        <span class="x-embed-handle">@hogefuga</span>
      </div>
    </div>
    <a class="x-embed-logo" href="https://x.com/Mochimkchiking/status/2125578202781475124" target="_blank" rel="noopener noreferrer" aria-label="Xで投稿を開く">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
    </a>
  </header>
  <p class="x-embed-body">JavaScript とは「<b>連想配列とprototype</b>さえあれば、配列も関数もクラスも全部それっぽく偽装できるだろｗ」というハリボテを、世界中の天才エンジン開発者が30年かけて高速で動くように魔改造し続けた結果、地球上で一番使われる言語になってしまったというもの。</p>
  <footer class="x-embed-footer">
    <a class="x-embed-url" href="https://x.com/Mochimkchiking/status/2125578202781475124" target="_blank" rel="noopener noreferrer">Xで元の投稿を見る</a>
  </footer>
</article>

<!-- presen-it! slide-break -->

## 好きだけど、それはそれとして

連想配列とprototypeで全部やる ← シンプルなので個人的にはとても好き<!-- presen-it! reveal (at=1) -->なのだが、……

- Key-Valueペアだけで*愚直に*表現すると計算量オーダーが上がることが結構多い
    - Queueすらないのはどうなんですか
    - Priority Queueとか
    - Ordered Set (平衡二分探索木)とか<!-- presen-it! reveal (at=2) -->
- ゆえに、意識して自力で書かないと計算量オーダーのでかいプログラムが完成してしまう

<!-- presen-it! slide-break (center-x=true) -->

## 競プロerとしての主張

<!-- presen-it! reveal (at=1) -->

<b style="font-size:2em">高速なデータ構造・アルゴリズムを知ってくれ</b>

<!-- presen-it! reveal (at=2) -->

今この場に一人でもこのあとの例示が初知りな人がいたら私の勝ちです
内容としてはAtCoderレーティング茶〜緑レベル

<!-- presen-it! slide-break -->

## 状況の例

- 締切が近いタスクから順に処理したい
  <span style="font-size:.85em;opacity:.85">タスクが$N$件として、愚直に実装すると1件取り出しが$O(N \log N)$とか$O(N)$とか</span><!-- presen-it! reveal (at=1) -->
  <span style="font-size:.85em;opacity:.85">　→ 適切なPriority Queueがあれば1件取り出しが$O(\log N)$</span><!-- presen-it! reveal -->
- 大量アクセスログから応答時間が遅いトップ10とかを抜き出す
  <span style="font-size:.85em;opacity:.85">ログが$N$件、抜き出すのがTop-$K$として、愚直に実装すると$O(N \log N)$</span><!-- presen-it! reveal (at=1) -->
  <span style="font-size:.85em;opacity:.85">　→ 適切なPriority Queueがあれば$O(N \log K)$かつ省メモリ</span><!-- presen-it! reveal -->
- Dijkstra法で最短経路探索
  <span style="font-size:.85em;opacity:.85">$V$頂点$E$辺のとき、愚直だと$O(V^2)$</span><!-- presen-it! reveal (at=1) -->
  <span style="font-size:.85em;opacity:.85">　→ 適切なPriority Queueがあれば$O((V+E) \log V)$</span>

<!-- presen-it! slide-break -->

## Priority Queue (優先度付きキュー)

抽象化すると「優先度を比較できる要素を追加しながら、常に最も優先度が高いものを取り出す」

それをやるデータ構造が「**Priority Queue (優先度付きキュー)**」

<span style="font-size:.85em;opacity:.85">以降、仮に「値が小さいものが優先度が高い」として、`number`を管理するPriority Queueについて考えます</span>

<!-- presen-it! slide-break -->

## Priority Queueの愚直実装①: ソート

<div class="pq-slide-wrap">
<div class="pq-stage pq-stage--sort" role="img" aria-label="取り出しのたびに配列全体を降順ソートし、末尾から最小値を取り出すアニメーション図">
  <div class="pq-bar">
    <div class="pq-bar-title">
      <span class="pq-dot pq-dot--accent"></span>
      <span>配列ソート方式</span>
      <code class="pq-code-chip">arr.sort((a, b) =&gt; b - a); arr.pop();</code>
    </div>
    <div class="pq-steps" aria-hidden="true">
      <span class="pq-step pq-sort-s1">1. 配列</span>
      <span class="pq-step-sep">›</span>
      <span class="pq-step pq-sort-s2 pq-anchor-sort">2. 降順ソート</span>
      <span class="pq-step-sep">›</span>
      <span class="pq-step pq-sort-s3">3. 末尾を pop</span>
    </div>
  </div>
  <svg class="pq-svg" viewBox="0 0 1560 390" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="pq-sort-sweep-grad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="oklch(0.74 0.165 281.44 / 0)" />
        <stop offset="50%" stop-color="oklch(0.74 0.165 281.44 / 0.28)" />
        <stop offset="100%" stop-color="oklch(0.74 0.165 281.44 / 0)" />
      </linearGradient>
      <clipPath id="pq-sort-rail-clip">
        <rect x="64" y="122" width="1072" height="148" rx="14" />
      </clipPath>
    </defs>
    <!-- Sort span bracket above array -->
    <g class="pq-sort-bracket">
      <path d="M 86 106 L 86 88 L 1114 88 L 1114 106" fill="none" stroke="var(--pq-amber)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="444" y="64" width="312" height="44" rx="22" fill="var(--pq-canvas)" stroke="var(--pq-amber)" stroke-width="2" />
      <text x="600" y="93" text-anchor="middle" class="pq-svg-badge-text pq-fill-amber">sort((a, b) =&gt; b - a)</text>
    </g>
    <!-- Array backing rail -->
    <rect x="64" y="122" width="1072" height="148" rx="14" class="pq-rail" />
    <!-- Sweep highlight during sort -->
    <g clip-path="url(#pq-sort-rail-clip)">
      <rect class="pq-sort-sweep" x="-260" y="122" width="340" height="148" fill="url(#pq-sort-sweep-grad)" />
    </g>
    <!-- Static slot outlines & indices -->
    <g class="pq-slot-grid">
      <rect x="82" y="138" width="156" height="116" rx="10" class="pq-slot" />
      <rect x="258" y="138" width="156" height="116" rx="10" class="pq-slot" />
      <rect x="434" y="138" width="156" height="116" rx="10" class="pq-slot" />
      <rect x="610" y="138" width="156" height="116" rx="10" class="pq-slot" />
      <rect x="786" y="138" width="156" height="116" rx="10" class="pq-slot" />
      <rect x="962" y="138" width="156" height="116" rx="10" class="pq-slot pq-slot--tail" />
      <text x="160" y="302" text-anchor="middle" class="pq-idx">[0]</text>
      <text x="336" y="302" text-anchor="middle" class="pq-idx">[1]</text>
      <text x="512" y="302" text-anchor="middle" class="pq-idx">[2]</text>
      <text x="688" y="302" text-anchor="middle" class="pq-idx">[3]</text>
      <text x="864" y="302" text-anchor="middle" class="pq-idx">[4]</text>
      <text x="1040" y="302" text-anchor="middle" class="pq-idx pq-idx--accent">[5] 末尾</text>
    </g>
    <!-- Priority direction cue -->
    <g class="pq-sort-order-hint">
      <text x="160" y="346" text-anchor="middle" class="pq-hint-muted">優先度 低（大）</text>
      <line x1="276" y1="339" x2="914" y2="339" stroke="var(--pq-border-strong)" stroke-width="2" stroke-dasharray="6 6" />
      <polygon points="914,333 928,339 914,345" fill="var(--pq-border-strong)" />
      <text x="1040" y="346" text-anchor="middle" class="pq-hint-accent">優先度 高（小）</text>
    </g>
    <!-- Pop arrow & output slot -->
    <g class="pq-sort-pop-cue">
      <line x1="1146" y1="196" x2="1270" y2="196" stroke="var(--pq-cyan)" stroke-width="3" stroke-dasharray="7 6" class="pq-dash-flow" />
      <polygon points="1266,188 1284,196 1266,204" fill="var(--pq-cyan)" />
      <text x="1212" y="176" text-anchor="middle" class="pq-svg-mono-sm pq-fill-cyan">pop()</text>
    </g>
    <rect x="1296" y="138" width="168" height="116" rx="12" class="pq-out-slot" />
    <text x="1380" y="118" text-anchor="middle" class="pq-hint-muted">取り出し結果</text>
    <text x="1380" y="302" text-anchor="middle" class="pq-svg-mono-sm pq-fill-emerald pq-sort-done-label">最優先 = 3</text>
    <!-- Animated array tiles: initial [27, 14, 42, 3, 19, 8] -> sorted [42, 27, 19, 14, 8, 3] -> pop 3 -->
    <g transform="translate(160, 196)">
      <g class="pq-tile pq-sort-t0">
        <rect x="-72" y="-52" width="144" height="104" rx="10" class="pq-tile-box" />
        <text x="0" y="14" text-anchor="middle" class="pq-tile-val">27</text>
      </g>
    </g>
    <g transform="translate(336, 196)">
      <g class="pq-tile pq-sort-t1">
        <rect x="-72" y="-52" width="144" height="104" rx="10" class="pq-tile-box" />
        <text x="0" y="14" text-anchor="middle" class="pq-tile-val">14</text>
      </g>
    </g>
    <g transform="translate(512, 196)">
      <g class="pq-tile pq-sort-t2">
        <rect x="-72" y="-52" width="144" height="104" rx="10" class="pq-tile-box" />
        <text x="0" y="14" text-anchor="middle" class="pq-tile-val">42</text>
      </g>
    </g>
    <g transform="translate(864, 196)">
      <g class="pq-tile pq-sort-t4">
        <rect x="-72" y="-52" width="144" height="104" rx="10" class="pq-tile-box" />
        <text x="0" y="14" text-anchor="middle" class="pq-tile-val">19</text>
      </g>
    </g>
    <g transform="translate(1040, 196)">
      <g class="pq-tile pq-sort-t5">
        <rect x="-72" y="-52" width="144" height="104" rx="10" class="pq-tile-box" />
        <text x="0" y="14" text-anchor="middle" class="pq-tile-val">8</text>
      </g>
    </g>
    <!-- Min element rendered last so it glides cleanly on top -->
    <g transform="translate(688, 196)">
      <g class="pq-tile pq-tile--min pq-sort-t3">
        <rect x="-72" y="-52" width="144" height="104" rx="10" class="pq-tile-box pq-tile-box--min" />
        <text x="0" y="14" text-anchor="middle" class="pq-tile-val pq-tile-val--min">3</text>
        <text x="0" y="-28" text-anchor="middle" class="pq-tile-tag">MIN</text>
      </g>
    </g>
  </svg>
</div>

<!-- presen-it! reveal (at=1) -->

<div class="pq-popover pq-popover--sort" data-presenit-at="1">

<!-- presen-it! reveal -->

<span class="pq-verdict-pill">課題</span> ソートに時間がかかる（$O(N \log N)$）

</div>

</div>

<!--
(※ここから、喋りを意図的に最近Youtube Shortsでよく見るフォーマットに寄せる)
取り出し時に毎回ソートして末尾を取り出せば、それはもうPriority Queueです。
(※reveal)
しかし、取り出すたびにソートすると線形対数時間かかって非常に動作が遅くなってしまいます。
-->

<!-- presen-it! slide-break -->

## Priority Queueの愚直実装②: 最優先要素をメモしながら走査

<div class="pq-slide-wrap">
<div class="pq-stage pq-stage--scan" role="img" aria-label="min_indexを0で初期化して配列を先頭から走査し、最小要素をspliceで取り出して後続要素を左に詰めるアニメーション図">
  <div class="pq-bar">
    <div class="pq-bar-title">
      <span class="pq-dot pq-dot--cyan"></span>
      <span>線形走査 + splice 方式</span>
      <code class="pq-code-chip">let min_index = 0; /* [1, n) を走査 */ arr.splice(min_index, 1);</code>
    </div>
    <div class="pq-steps" aria-hidden="true">
      <span class="pq-step pq-scan-s1">1. min_index = 0</span>
      <span class="pq-step-sep">›</span>
      <span class="pq-step pq-scan-s2 pq-anchor-scan">2. [1, n) を走査</span>
      <span class="pq-step-sep">›</span>
      <span class="pq-step pq-scan-s3">3. splice で削除</span>
    </div>
  </div>
  <svg class="pq-svg" viewBox="0 0 1560 400" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <!-- Array backing rail -->
    <rect x="64" y="132" width="1072" height="148" rx="14" class="pq-rail" />
    <!-- Static slots & indices -->
    <g class="pq-slot-grid">
      <rect x="82" y="148" width="156" height="116" rx="10" class="pq-slot" />
      <rect x="258" y="148" width="156" height="116" rx="10" class="pq-slot" />
      <rect x="434" y="148" width="156" height="116" rx="10" class="pq-slot" />
      <rect x="610" y="148" width="156" height="116" rx="10" class="pq-slot" />
      <rect x="786" y="148" width="156" height="116" rx="10" class="pq-slot" />
      <rect x="962" y="148" width="156" height="116" rx="10" class="pq-slot" />
      <text x="160" y="308" text-anchor="middle" class="pq-idx">[0]</text>
      <text x="336" y="308" text-anchor="middle" class="pq-idx">[1]</text>
      <text x="512" y="308" text-anchor="middle" class="pq-idx">[2]</text>
      <text x="688" y="308" text-anchor="middle" class="pq-idx">[3]</text>
      <text x="864" y="308" text-anchor="middle" class="pq-idx">[4]</text>
      <text x="1040" y="308" text-anchor="middle" class="pq-idx">[5]</text>
    </g>
    <!-- Shift hint during splice (placed cleanly below [4] and [5] to avoid crossing the top extraction arc) -->
    <g class="pq-scan-shift-hint">
      <path d="M 1030 344 L 878 344" fill="none" stroke="var(--pq-rose)" stroke-width="2.5" stroke-linecap="round" />
      <polygon points="882,337 866,344 882,351" fill="var(--pq-rose)" />
      <path d="M 852 344 L 776 344" fill="none" stroke="var(--pq-rose)" stroke-width="2.5" stroke-linecap="round" />
      <polygon points="780,337 764,344 780,351" fill="var(--pq-rose)" />
      <text x="952" y="378" text-anchor="middle" class="pq-svg-mono-sm pq-fill-rose">後続を左詰め (splice)</text>
    </g>
    <!-- Output slot -->
    <g class="pq-scan-out-cue">
      <path d="M 688 128 C 688 30, 1380 30, 1380 94" fill="none" stroke="var(--pq-cyan)" stroke-width="2.5" stroke-dasharray="7 6" class="pq-dash-flow" />
      <polygon points="1372,90 1380,104 1388,90" fill="var(--pq-cyan)" />
      <rect x="928" y="30" width="212" height="38" rx="19" fill="var(--pq-canvas)" stroke="var(--pq-cyan)" stroke-width="2" />
      <text x="1034" y="56" text-anchor="middle" class="pq-svg-mono-sm pq-fill-cyan">splice(3, 1)</text>
    </g>
    <rect x="1296" y="148" width="168" height="116" rx="12" class="pq-out-slot" />
    <text x="1380" y="132" text-anchor="middle" class="pq-hint-muted">取り出し結果</text>
    <text x="1380" y="308" text-anchor="middle" class="pq-svg-mono-sm pq-fill-emerald pq-scan-done-label">最優先 = 3</text>
    <!-- Array tiles -->
    <g transform="translate(160, 206)">
      <g class="pq-tile pq-scan-t0">
        <rect x="-72" y="-52" width="144" height="104" rx="10" class="pq-tile-box" />
        <text x="0" y="14" text-anchor="middle" class="pq-tile-val">27</text>
      </g>
    </g>
    <g transform="translate(336, 206)">
      <g class="pq-tile pq-scan-t1">
        <rect x="-72" y="-52" width="144" height="104" rx="10" class="pq-tile-box" />
        <text x="0" y="14" text-anchor="middle" class="pq-tile-val">14</text>
      </g>
    </g>
    <g transform="translate(512, 206)">
      <g class="pq-tile pq-scan-t2">
        <rect x="-72" y="-52" width="144" height="104" rx="10" class="pq-tile-box" />
        <text x="0" y="14" text-anchor="middle" class="pq-tile-val">42</text>
      </g>
    </g>
    <g transform="translate(864, 206)">
      <g class="pq-tile pq-scan-t4">
        <rect x="-72" y="-52" width="144" height="104" rx="10" class="pq-tile-box" />
        <text x="0" y="14" text-anchor="middle" class="pq-tile-val">19</text>
      </g>
    </g>
    <g transform="translate(1040, 206)">
      <g class="pq-tile pq-scan-t5">
        <rect x="-72" y="-52" width="144" height="104" rx="10" class="pq-tile-box" />
        <text x="0" y="14" text-anchor="middle" class="pq-tile-val">8</text>
      </g>
    </g>
    <!-- Target min tile [3] = 3 -->
    <g transform="translate(688, 206)">
      <g class="pq-tile pq-scan-t3">
        <rect x="-72" y="-52" width="144" height="104" rx="10" class="pq-tile-box pq-tile-box--min" />
        <text x="0" y="14" text-anchor="middle" class="pq-tile-val pq-tile-val--min">3</text>
        <text x="0" y="-28" text-anchor="middle" class="pq-tile-tag pq-scan-min-tag">MIN</text>
      </g>
    </g>
    <!-- Top scanning head: sweeps i = 1..5 -->
    <g transform="translate(336, 92)">
      <g class="pq-scan-cursor">
        <rect x="-54" y="-34" width="108" height="44" rx="10" fill="var(--pq-amber-soft)" stroke="var(--pq-amber)" stroke-width="2.5" />
        <text x="0" y="-5" text-anchor="middle" class="pq-svg-badge-text pq-fill-amber">走査 i</text>
        <polygon points="-10,16 10,16 0,30" fill="var(--pq-amber)" />
      </g>
    </g>
    <!-- Bottom min_index pointer: [0] -> [1] -> [3] -->
    <g transform="translate(160, 354)">
      <g class="pq-scan-minptr">
        <polygon points="-10,-28 10,-28 0,-42" fill="var(--pq-emerald)" />
        <rect x="-78" y="-24" width="156" height="44" rx="10" fill="var(--pq-emerald-soft)" stroke="var(--pq-emerald)" stroke-width="2.5" />
        <text x="0" y="5" text-anchor="middle" class="pq-svg-badge-text pq-fill-emerald">min_index</text>
      </g>
    </g>
  </svg>
</div>

<!-- presen-it! reveal (at=1) -->

<div class="pq-popover pq-popover--scan" data-presenit-at="1">

<!-- presen-it! reveal -->

<span class="pq-verdict-pill">課題</span> 走査と取り出しに時間がかかる（$O(N)$）

</div>

</div>

<!--
そこで取り出し操作のたびに、最優先要素のindexをメモしながら配列を先頭から走査して取り出すようにします。
これが操作あたり線形時間で動作するPriority Queueです。
(※reveal)
しかし、それでもデータの量が多くなると動作には時間がかかってしまいます。
-->

<!-- presen-it! slide-break -->

## Priority Queueの高速実装: 二分ヒープ

<div class="pq-stage pq-stage--heap" role="img" aria-label="二分ヒープで常に親が子以下の状態を保ちながら、挿入と最小値の取り出しを行うアニメーション図">
  <div class="pq-bar">
    <div class="pq-bar-title">
      <span class="pq-dot pq-dot--accent"></span>
      <span>二分ヒープ（木構造）</span>
    </div>
    <div class="pq-rule-pill">
      <span class="pq-rule-k">ルール</span>
      <span class="pq-rule-v">常に <strong>親 ≤ 子</strong>（親ほど優先度が高い）</span>
    </div>
  </div>
  <div class="pq-heap-split">
    <!-- Left Panel: Insert push(2) -->
    <div class="pq-subpanel">
      <div class="pq-subpanel-head">
        <span class="pq-op-badge pq-op-badge--push">挿入</span>
        <code class="pq-op-code">push(2)</code>
      </div>
      <svg class="pq-svg pq-svg--half" viewBox="0 0 740 404" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Tree edges (y: 78 -> 188 -> 298, dy = 110 per level) -->
        <line x1="370" y1="78" x2="200" y2="188" class="pq-edge" />
        <line x1="370" y1="78" x2="540" y2="188" class="pq-edge pq-push-e13" />
        <line x1="200" y1="188" x2="115" y2="298" class="pq-edge" />
        <line x1="200" y1="188" x2="285" y2="298" class="pq-edge" />
        <line x1="540" y1="188" x2="455" y2="298" class="pq-edge" />
        <line x1="540" y1="188" x2="625" y2="298" class="pq-edge pq-push-e37" />
        <!-- Violation indicator badges -->
        <g class="pq-viol pq-push-v37" transform="translate(598, 236)">
          <rect x="-32" y="-17" width="64" height="34" rx="17" fill="var(--pq-rose-soft)" stroke="var(--pq-rose)" stroke-width="2" />
          <text x="0" y="7" text-anchor="middle" class="pq-viol-text">8 &gt; 2</text>
        </g>
        <g class="pq-viol pq-push-v13" transform="translate(476, 122)">
          <rect x="-32" y="-17" width="64" height="34" rx="17" fill="var(--pq-rose-soft)" stroke="var(--pq-rose)" stroke-width="2" />
          <text x="0" y="7" text-anchor="middle" class="pq-viol-text">5 &gt; 2</text>
        </g>
        <!-- Static nodes -->
        <g transform="translate(200, 188)">
          <circle r="32" class="pq-node" />
          <text y="11" text-anchor="middle" class="pq-node-val">12</text>
        </g>
        <g transform="translate(115, 298)">
          <circle r="32" class="pq-node" />
          <text y="11" text-anchor="middle" class="pq-node-val">21</text>
        </g>
        <g transform="translate(285, 298)">
          <circle r="32" class="pq-node" />
          <text y="11" text-anchor="middle" class="pq-node-val">19</text>
        </g>
        <g transform="translate(455, 298)">
          <circle r="32" class="pq-node" />
          <text y="11" text-anchor="middle" class="pq-node-val">14</text>
        </g>
        <!-- Dashed placeholder for new leaf slot -->
        <circle cx="625" cy="298" r="32" class="pq-node-ghost" />
        <!-- Moving nodes: 5 (root -> pos3), 8 (pos3 -> pos7), 2 (pos7 -> pos3 -> root) -->
        <g transform="translate(370, 78)">
          <g class="pq-move pq-push-n5">
            <circle r="32" class="pq-node" />
            <text y="11" text-anchor="middle" class="pq-node-val">5</text>
          </g>
        </g>
        <g transform="translate(540, 188)">
          <g class="pq-move pq-push-n8">
            <circle r="32" class="pq-node" />
            <text y="11" text-anchor="middle" class="pq-node-val">8</text>
          </g>
        </g>
        <g transform="translate(625, 298)">
          <g class="pq-move pq-push-n2">
            <circle r="32" class="pq-node pq-node--accent" />
            <text y="11" text-anchor="middle" class="pq-node-val pq-node-val--bright">2</text>
          </g>
        </g>
        <!-- In-place speech bubble 1: points UP directly at insertion leaf (625, 298) -->
        <g class="pq-bubble pq-push-toast1">
          <path d="M 498 348 H 614 L 625 335 L 636 348 H 718 A 11 11 0 0 1 729 359 V 382 A 11 11 0 0 1 718 393 H 498 A 11 11 0 0 1 487 382 V 359 A 11 11 0 0 1 498 348 Z" class="pq-bubble-box pq-bubble-box--accent" />
          <rect x="498" y="357" width="68" height="26" rx="13" class="pq-bubble-chip" />
          <text x="532" y="375" text-anchor="middle" class="pq-bubble-step">Step 1</text>
          <text x="578" y="377" class="pq-bubble-txt">末尾に追加</text>
        </g>
        <!-- In-place speech bubble 2: points RIGHT directly at root / upward swap path (370, 78) -->
        <g class="pq-bubble pq-push-toast2">
          <path d="M 21 22 H 306 A 11 11 0 0 1 317 33 V 65 L 332 75 L 317 85 V 87 A 11 11 0 0 1 306 98 H 21 A 11 11 0 0 1 10 87 V 33 A 11 11 0 0 1 21 22 Z" class="pq-bubble-box pq-bubble-box--amber" />
          <rect x="22" y="32" width="66" height="25" rx="12.5" class="pq-bubble-chip" />
          <text x="55" y="50" text-anchor="middle" class="pq-bubble-step">Step 2</text>
          <text x="98" y="51" class="pq-bubble-txt">根に向かって</text>
          <text x="22" y="83" class="pq-bubble-txt">「ルール違反なら swap」を繰り返す</text>
        </g>
      </svg>
    </div>
    <!-- Right Panel: Pop min pop() -->
    <div class="pq-subpanel">
      <div class="pq-subpanel-head">
        <span class="pq-op-badge pq-op-badge--pop">削除</span>
        <code class="pq-op-code">pop() → 3</code>
      </div>
      <svg class="pq-svg pq-svg--half" viewBox="0 0 740 404" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Popped output target -->
        <rect x="572" y="28" width="136" height="64" rx="14" class="pq-out-slot" />
        <text x="640" y="18" text-anchor="middle" class="pq-hint-xs">取り出し</text>
        <!-- Tree edges -->
        <line x1="370" y1="78" x2="200" y2="188" class="pq-edge" />
        <line x1="370" y1="78" x2="540" y2="188" class="pq-edge pq-pop-e13" />
        <line x1="200" y1="188" x2="115" y2="298" class="pq-edge" />
        <line x1="200" y1="188" x2="285" y2="298" class="pq-edge" />
        <line x1="540" y1="188" x2="455" y2="298" class="pq-edge pq-pop-e36" />
        <line x1="540" y1="188" x2="625" y2="298" class="pq-edge pq-pop-e37" />
        <!-- Violation indicator badges -->
        <g class="pq-viol pq-pop-v13" transform="translate(480, 122)">
          <rect x="-38" y="-17" width="76" height="34" rx="17" fill="var(--pq-rose-soft)" stroke="var(--pq-rose)" stroke-width="2" />
          <text x="0" y="7" text-anchor="middle" class="pq-viol-text">14 &gt; 5</text>
        </g>
        <g class="pq-viol pq-pop-v36" transform="translate(476, 238)">
          <rect x="-38" y="-17" width="76" height="34" rx="17" fill="var(--pq-rose-soft)" stroke="var(--pq-rose)" stroke-width="2" />
          <text x="0" y="7" text-anchor="middle" class="pq-viol-text">14 &gt; 9</text>
        </g>
        <!-- Static nodes -->
        <g transform="translate(200, 188)">
          <circle r="32" class="pq-node" />
          <text y="11" text-anchor="middle" class="pq-node-val">7</text>
        </g>
        <g transform="translate(115, 298)">
          <circle r="32" class="pq-node" />
          <text y="11" text-anchor="middle" class="pq-node-val">15</text>
        </g>
        <g transform="translate(285, 298)">
          <circle r="32" class="pq-node" />
          <text y="11" text-anchor="middle" class="pq-node-val">12</text>
        </g>
        <!-- Ghost slot where last leaf leaves -->
        <circle cx="625" cy="298" r="32" class="pq-node-ghost" />
        <!-- Moving nodes: 5 (pos3 -> root), 9 (pos6 -> pos3), 3 (root -> out), 14 (pos7 -> root -> pos3 -> pos6) -->
        <g transform="translate(540, 188)">
          <g class="pq-move pq-pop-n5">
            <circle r="32" class="pq-node" />
            <text y="11" text-anchor="middle" class="pq-node-val">5</text>
          </g>
        </g>
        <g transform="translate(455, 298)">
          <g class="pq-move pq-pop-n9">
            <circle r="32" class="pq-node" />
            <text y="11" text-anchor="middle" class="pq-node-val">9</text>
          </g>
        </g>
        <g transform="translate(370, 78)">
          <g class="pq-move pq-pop-n3">
            <circle r="32" class="pq-node pq-node--cyan" />
            <text y="11" text-anchor="middle" class="pq-node-val pq-node-val--bright">3</text>
          </g>
        </g>
        <g transform="translate(625, 298)">
          <g class="pq-move pq-pop-n14">
            <circle r="32" class="pq-node pq-node--amber" />
            <text y="11" text-anchor="middle" class="pq-node-val pq-node-val--bright">14</text>
          </g>
        </g>
        <!-- In-place speech bubble 1: points RIGHT directly at root (370, 78) where last leaf moves -->
        <g class="pq-bubble pq-pop-toast1">
          <path d="M 38 52 H 294 A 11 11 0 0 1 305 63 V 66 L 320 76 L 305 86 V 87 A 11 11 0 0 1 294 98 H 38 A 11 11 0 0 1 27 87 V 63 A 11 11 0 0 1 38 52 Z" class="pq-bubble-box pq-bubble-box--cyan" />
          <rect x="38" y="62" width="68" height="26" rx="13" class="pq-bubble-chip" />
          <text x="72" y="80" text-anchor="middle" class="pq-bubble-step">Step 1</text>
          <text x="118" y="82" class="pq-bubble-txt">末尾を根に移動</text>
        </g>
        <!-- In-place speech bubble 2: points UP directly toward downward swap leaf (455, 298) -->
        <g class="pq-bubble pq-pop-toast2">
          <path d="M 226 348 H 444 L 455 335 L 466 348 H 718 A 11 11 0 0 1 729 359 V 382 A 11 11 0 0 1 718 393 H 226 A 11 11 0 0 1 215 382 V 359 A 11 11 0 0 1 226 348 Z" class="pq-bubble-box pq-bubble-box--amber" />
          <rect x="226" y="357" width="68" height="26" rx="13" class="pq-bubble-chip" />
          <text x="260" y="375" text-anchor="middle" class="pq-bubble-step">Step 2</text>
          <text x="306" y="377" class="pq-bubble-txt">葉に向かって「ルール違反なら swap」を繰り返す</text>
        </g>
      </svg>
    </div>
  </div>
</div>

<!-- presen-it! reveal (at=1) -->

<div class="pq-verdict" data-presenit-at="1">

<!-- presen-it! reveal -->

<span class="pq-verdict-pill">課題</span> ノードをオブジェクトで表すと重い（生成コスト・メモリ消費が大きい）

</div>

<!--
なので、Priority Queueに入れている要素を二分木で管理することにして、「親より子のほうが優先度が低い」というルールを満たすように要素をつなぎます。
これが二分ヒープです。操作あたり対数時間で動作して高速です。
(※reveal)
それでも、木のノードをオブジェクトで表すと、大量のオブジェクトが必要になったときに動作が重く、またメモリも消費します。
-->

<!-- presen-it! slide-break -->

## Tips: (ほとんど完全な)二分木は配列にたいへん効率よく詰め込める

<div class="pq-pack-scene">

<!-- presen-it! reveal (at=1) -->

<span class="pq-pack-sentinel" data-presenit-at="1" aria-hidden="true"></span>

<!-- presen-it! reveal -->

<div class="pq-stage pq-stage--pack" role="img" aria-label="1-indexedで番号付けした二分木で親子の番号を計算し、revealで配列にそのまま詰め直す2段階のアニメーション図">
  <svg class="pq-svg pq-svg--pack" viewBox="0 0 1560 630" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <!-- Top group: Numbered Binary Tree + Formula Card (centered in Stage 1, glides up in Stage 2) -->
    <g class="pq-pack-top">
      <text x="58" y="42" class="pq-section-label">1-indexed で番号を振った二分木</text>
      <!-- Base tree edges -->
      <line x1="480" y1="88" x2="270" y2="198" class="pq-edge" />
      <line x1="480" y1="88" x2="690" y2="198" class="pq-edge" />
      <line x1="270" y1="198" x2="165" y2="308" class="pq-edge" />
      <line x1="270" y1="198" x2="375" y2="308" class="pq-edge" />
      <line x1="690" y1="198" x2="585" y2="308" class="pq-edge" />
      <line x1="690" y1="198" x2="795" y2="308" class="pq-edge" />
      <!-- Highlighted edges for single example i = 2 -->
      <line x1="270" y1="198" x2="480" y2="88" class="pq-edge-hi pq-stroke-cyan" />
      <line x1="270" y1="198" x2="165" y2="308" class="pq-edge-hi pq-stroke-amber" />
      <line x1="270" y1="198" x2="375" y2="308" class="pq-edge-hi pq-stroke-emerald" />
      <!-- Tree nodes (1..7): bold [i] index primary, regular/thin element value secondary -->
      <g transform="translate(480, 88)">
        <circle r="37" class="pq-node pq-pack-hi-cyan" />
        <text y="-2" text-anchor="middle" class="pq-tree-idx pq-fill-cyan">[1]</text>
        <text y="22" text-anchor="middle" class="pq-tree-elem">3</text>
      </g>
      <g transform="translate(270, 198)">
        <circle r="37" class="pq-node pq-pack-hi-accent" />
        <text y="-2" text-anchor="middle" class="pq-tree-idx pq-tree-idx--accent">[2]</text>
        <text y="22" text-anchor="middle" class="pq-tree-elem">7</text>
      </g>
      <g transform="translate(690, 198)">
        <circle r="37" class="pq-node" />
        <text y="-2" text-anchor="middle" class="pq-tree-idx">[3]</text>
        <text y="22" text-anchor="middle" class="pq-tree-elem">5</text>
      </g>
      <g transform="translate(165, 308)">
        <circle r="37" class="pq-node pq-pack-hi-amber" />
        <text y="-2" text-anchor="middle" class="pq-tree-idx pq-fill-amber">[4]</text>
        <text y="22" text-anchor="middle" class="pq-tree-elem">15</text>
      </g>
      <g transform="translate(375, 308)">
        <circle r="37" class="pq-node pq-pack-hi-emerald" />
        <text y="-2" text-anchor="middle" class="pq-tree-idx pq-fill-emerald">[5]</text>
        <text y="22" text-anchor="middle" class="pq-tree-elem">12</text>
      </g>
      <g transform="translate(585, 308)">
        <circle r="37" class="pq-node" />
        <text y="-2" text-anchor="middle" class="pq-tree-idx">[6]</text>
        <text y="22" text-anchor="middle" class="pq-tree-elem">9</text>
      </g>
      <g transform="translate(795, 308)">
        <circle r="37" class="pq-node" />
        <text y="-2" text-anchor="middle" class="pq-tree-idx">[7]</text>
        <text y="22" text-anchor="middle" class="pq-tree-elem">14</text>
      </g>
      <!-- Top-Right: Formula Readout Card (single clean example i = 2) -->
      <g transform="translate(930, 32)">
        <rect x="0" y="0" width="576" height="308" rx="16" class="pq-formula-card" />
        <text x="28" y="42" class="pq-formula-title">番号だけで親子が求まる（ポインタ不要）</text>
        <rect x="28" y="60" width="520" height="44" rx="10" fill="var(--pq-accent-soft)" stroke="var(--pq-accent)" stroke-width="1.5" />
        <text x="46" y="89" class="pq-formula-focus">例: 注目ノード  i = 2  （値: 7）</text>
        <!-- Row 1: Parent -->
        <circle cx="42" cy="144" r="7" fill="var(--pq-cyan)" />
        <text x="60" y="151" class="pq-formula-lbl">親</text>
        <text x="150" y="151" class="pq-formula-expr pq-fill-cyan">⌊ i / 2 ⌋  (i &gt;&gt; 1)</text>
        <rect x="444" y="124" width="104" height="38" rx="8" fill="var(--pq-cyan-soft)" stroke="var(--pq-cyan)" stroke-width="1.5" />
        <text x="496" y="150" text-anchor="middle" class="pq-formula-res pq-fill-cyan">→ [1]</text>
        <!-- Row 2: Left child -->
        <circle cx="42" cy="204" r="7" fill="var(--pq-amber)" />
        <text x="60" y="211" class="pq-formula-lbl">左の子</text>
        <text x="150" y="211" class="pq-formula-expr pq-fill-amber">2 × i</text>
        <rect x="444" y="184" width="104" height="38" rx="8" fill="var(--pq-amber-soft)" stroke="var(--pq-amber)" stroke-width="1.5" />
        <text x="496" y="210" text-anchor="middle" class="pq-formula-res pq-fill-amber">→ [4]</text>
        <!-- Row 3: Right child -->
        <circle cx="42" cy="264" r="7" fill="var(--pq-emerald)" />
        <text x="60" y="271" class="pq-formula-lbl">右の子</text>
        <text x="150" y="271" class="pq-formula-expr pq-fill-emerald">2 × i + 1</text>
        <rect x="444" y="244" width="104" height="38" rx="8" fill="var(--pq-emerald-soft)" stroke="var(--pq-emerald)" stroke-width="1.5" />
        <text x="496" y="270" text-anchor="middle" class="pq-formula-res pq-fill-emerald">→ [5]</text>
      </g>
    </g>
    <!-- Stage 2: Divider, Rail & Unused [0] slot (rendered BEFORE arcs so arcs are never clipped) -->
    <g class="pq-pack-rail-layer">
      <line x1="58" y1="362" x2="1506" y2="362" stroke="var(--pq-border)" stroke-width="1" stroke-dasharray="4 6" />
      <text x="58" y="394" class="pq-section-label">木のノードを番号順に配列へ詰め直す（1本の配列で完結）</text>
      <rect x="82" y="486" width="1396" height="110" rx="14" class="pq-rail" />
      <g transform="translate(178, 541)">
        <rect x="-76" y="-42" width="152" height="84" rx="10" class="pq-arr-cell pq-arr-cell--unused" />
        <text y="9" text-anchor="middle" class="pq-arr-unused-txt">unused</text>
        <text y="74" text-anchor="middle" class="pq-idx pq-idx--dim">[0]</text>
      </g>
      <text x="350" y="615" text-anchor="middle" class="pq-idx pq-fill-cyan">[1]</text>
      <text x="522" y="615" text-anchor="middle" class="pq-idx pq-idx--accent">[2]</text>
      <text x="694" y="615" text-anchor="middle" class="pq-idx">[3]</text>
      <text x="866" y="615" text-anchor="middle" class="pq-idx pq-fill-amber">[4]</text>
      <text x="1038" y="615" text-anchor="middle" class="pq-idx pq-fill-emerald">[5]</text>
      <text x="1210" y="615" text-anchor="middle" class="pq-idx">[6]</text>
      <text x="1382" y="615" text-anchor="middle" class="pq-idx">[7]</text>
    </g>
    <!-- Stage 2: Flying array cells [1]..[7] that glide from tree node positions into their array slots on reveal -->
    <g transform="translate(350, 541)">
      <g class="pq-pack-fly pq-pack-fly-1">
        <rect x="-76" y="-42" width="152" height="84" rx="10" class="pq-arr-cell pq-pack-hi-cyan" />
        <text y="13" text-anchor="middle" class="pq-tile-val">3</text>
      </g>
    </g>
    <g transform="translate(522, 541)">
      <g class="pq-pack-fly pq-pack-fly-2">
        <rect x="-76" y="-42" width="152" height="84" rx="10" class="pq-arr-cell pq-pack-hi-accent" />
        <text y="13" text-anchor="middle" class="pq-tile-val">7</text>
      </g>
    </g>
    <g transform="translate(694, 541)">
      <g class="pq-pack-fly pq-pack-fly-3">
        <rect x="-76" y="-42" width="152" height="84" rx="10" class="pq-arr-cell" />
        <text y="13" text-anchor="middle" class="pq-tile-val">5</text>
      </g>
    </g>
    <g transform="translate(866, 541)">
      <g class="pq-pack-fly pq-pack-fly-4">
        <rect x="-76" y="-42" width="152" height="84" rx="10" class="pq-arr-cell pq-pack-hi-amber" />
        <text y="13" text-anchor="middle" class="pq-tile-val">15</text>
      </g>
    </g>
    <g transform="translate(1038, 541)">
      <g class="pq-pack-fly pq-pack-fly-5">
        <rect x="-76" y="-42" width="152" height="84" rx="10" class="pq-arr-cell pq-pack-hi-emerald" />
        <text y="13" text-anchor="middle" class="pq-tile-val">12</text>
      </g>
    </g>
    <g transform="translate(1210, 541)">
      <g class="pq-pack-fly pq-pack-fly-6">
        <rect x="-76" y="-42" width="152" height="84" rx="10" class="pq-arr-cell" />
        <text y="13" text-anchor="middle" class="pq-tile-val">9</text>
      </g>
    </g>
    <g transform="translate(1382, 541)">
      <g class="pq-pack-fly pq-pack-fly-7">
        <rect x="-76" y="-42" width="152" height="84" rx="10" class="pq-arr-cell" />
        <text y="13" text-anchor="middle" class="pq-tile-val">14</text>
      </g>
    </g>
    <!-- Stage 2: Jump arcs rendered LAST (above .pq-rail and cells so arrows are completely unobstructed) -->
    <g class="pq-pack-arcs">
      <!-- [2] -> [1] -->
      <path d="M 494 497 Q 429 426 364 491" fill="none" stroke="var(--pq-cyan)" stroke-width="3" stroke-dasharray="7 5" class="pq-dash-flow" />
      <polygon points="359,482 356,497 371,493" fill="var(--pq-cyan)" />
      <rect x="371" y="424" width="116" height="28" rx="14" fill="var(--pq-canvas)" stroke="var(--pq-cyan)" stroke-width="1.5" />
      <text x="429" y="445" text-anchor="middle" class="pq-arc-lbl pq-fill-cyan">⌊i/2⌋ = 1</text>
      <!-- [2] -> [5] (outer arc starts left of amber so curves never cross; centered at x=780) -->
      <path d="M 524 497 Q 780 336 1028 491" fill="none" stroke="var(--pq-emerald)" stroke-width="3" stroke-dasharray="7 5" class="pq-dash-flow" />
      <polygon points="1020,494 1036,497 1029,483" fill="var(--pq-emerald)" />
      <rect x="717" y="384" width="126" height="28" rx="14" fill="var(--pq-canvas)" stroke="var(--pq-emerald)" stroke-width="1.5" />
      <text x="780" y="405" text-anchor="middle" class="pq-arc-lbl pq-fill-emerald">2i+1 = 5</text>
      <!-- [2] -> [4] (inner arc starts right of emerald, zero crossing) -->
      <path d="M 560 497 Q 708 424 856 491" fill="none" stroke="var(--pq-amber)" stroke-width="3" stroke-dasharray="7 5" class="pq-dash-flow" />
      <polygon points="848,494 864,497 857,483" fill="var(--pq-amber)" />
      <rect x="670" y="441" width="100" height="28" rx="14" fill="var(--pq-canvas)" stroke="var(--pq-amber)" stroke-width="1.5" />
      <text x="720" y="462" text-anchor="middle" class="pq-arc-lbl pq-fill-amber">2i = 4</text>
    </g>
  </svg>
</div>

</div>

<!--
そこで、ノードに1から番号を振ります。
ほとんど完全な二分木のノードに番号を振ると、親要素の番号・子要素の番号は計算で簡単に求めることができます。
(※reveal)
計算でわかるならオブジェクトで管理する必要はありません。
あとは、要素を配列に詰め直せば、おめでとう、高速で省メモリなPriority Queueの完成です。
(※Shortsのマネ、ここまで)
-->

<!-- presen-it! slide-break -->

## 工夫すれば高速になる

- というように、割と知ってれば簡単に高速な実装が作れる
  <span style="font-size:.85em;opacity:.85">高速というか「データの量が増えたときに速度が落ちにくい」という方が適切だが……</span>
- ちゃんと計算量オーダーも意識しよう！

<!-- presen-it! slide-break -->

## ベンチマーク

ソート実装・走査実装・オブジェクト実装・配列実装で比較するとかなり一目瞭然

<!--
Note:
- ワークロードは合計N回のランダムなpush/pop（要素数LのときL/Nでpop、1-L/Nでpush）、Nは2,000〜50,000の2,000刻み、各10回実行の平均値
- Node.js v26.13.1 (Apple M2) で計測
- この規模だとGC負荷が小さいのでオブジェクト実装のほうが配列実装より速いんですね〜
-->

<div class="pq-stage pq-stage--bench" role="img" aria-label="N=2,000から50,000のランダムpush/pop操作に対するPriority Queue 4実装の10回平均実行時間の折れ線グラフ。N=50,000でソート実装は3,462ms、走査実装は1,449ms、オブジェクト実装は5.61ms、配列実装は6.05ms。">
  <div class="pq-bar">
    <div class="pq-bar-title">
      <span class="pq-dot pq-dot--accent"></span>
      <span>実行時間の推移（10回平均）</span>
      <code class="pq-code-chip">ランダム push/pop N回 ・ Node.js v26.13.1 / Apple M2</code>
    </div>
    <div class="pq-bench-legend" aria-hidden="true">
      <span class="pq-bench-key"><span class="pq-bench-swatch pq-swatch--rose"></span>ソート</span>
      <span class="pq-bench-key"><span class="pq-bench-swatch pq-swatch--amber"></span>走査</span>
      <span class="pq-bench-key"><span class="pq-bench-swatch pq-swatch--cyan"></span>オブジェクト</span>
      <span class="pq-bench-key"><span class="pq-bench-swatch pq-swatch--accent"></span>配列</span>
    </div>
  </div>
  <svg class="pq-svg pq-svg--bench" viewBox="0 0 1560 560" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <!-- Horizontal gridlines (0..3,500 ms, step 500 ms) -->
    <g class="pq-bench-grid">
      <line x1="128" y1="486.0" x2="1340" y2="486.0" class="pq-bench-axis" />
      <line x1="128" y1="424.6" x2="1340" y2="424.6" />
      <line x1="128" y1="363.2" x2="1340" y2="363.2" />
      <line x1="128" y1="301.8" x2="1340" y2="301.8" />
      <line x1="128" y1="240.4" x2="1340" y2="240.4" />
      <line x1="128" y1="179.1" x2="1340" y2="179.1" />
      <line x1="128" y1="117.7" x2="1340" y2="117.7" />
      <line x1="128" y1="56.3" x2="1340" y2="56.3" />
    </g>
    <!-- Vertical gridlines (0..50,000, step 10,000) -->
    <g class="pq-bench-grid">
      <line x1="128.0" y1="44" x2="128.0" y2="486" class="pq-bench-axis" />
      <line x1="370.4" y1="44" x2="370.4" y2="486" />
      <line x1="612.8" y1="44" x2="612.8" y2="486" />
      <line x1="855.2" y1="44" x2="855.2" y2="486" />
      <line x1="1097.6" y1="44" x2="1097.6" y2="486" />
      <line x1="1340.0" y1="44" x2="1340.0" y2="486" />
    </g>
    <!-- Y-axis tick labels -->
    <g class="pq-bench-tick" text-anchor="end">
      <text x="114" y="493">0</text>
      <text x="114" y="431.6">500</text>
      <text x="114" y="370.2">1,000</text>
      <text x="114" y="308.8">1,500</text>
      <text x="114" y="247.4">2,000</text>
      <text x="114" y="186.1">2,500</text>
      <text x="114" y="124.7">3,000</text>
      <text x="114" y="63.3">3,500</text>
    </g>
    <text x="34" y="265" text-anchor="middle" transform="rotate(-90 34 265)" class="pq-bench-axis-title">実行時間 (ms)</text>
    <!-- X-axis tick labels -->
    <g class="pq-bench-tick" text-anchor="middle">
      <text x="128.0" y="518">0</text>
      <text x="370.4" y="518">10,000</text>
      <text x="612.8" y="518">20,000</text>
      <text x="855.2" y="518">30,000</text>
      <text x="1097.6" y="518">40,000</text>
      <text x="1340.0" y="518">50,000</text>
    </g>
    <text x="734" y="550" text-anchor="middle" class="pq-bench-axis-title">操作回数 N</text>
    <!-- Main series polylines (25 mean points: N = 2,000..50,000) -->
    <polyline class="pq-bench-line pq-stroke-rose" stroke-width="4" points="128.0,486.0 176.5,485.3 225.0,483.3 273.4,480.0 321.9,475.5 370.4,469.5 418.9,462.2 467.4,454.0 515.8,443.8 564.3,431.6 612.8,420.0 661.3,406.2 709.8,390.8 758.2,374.4 806.7,357.3 855.2,337.1 903.7,316.5 952.2,294.0 1000.6,271.4 1049.1,246.5 1097.6,219.6 1146.1,193.5 1194.6,163.0 1243.0,135.0 1291.5,102.2 1340.0,61.0" />
    <polyline class="pq-bench-line pq-stroke-amber" stroke-width="4" points="128.0,486.0 176.5,485.7 225.0,484.9 273.4,483.6 321.9,481.7 370.4,479.2 418.9,476.2 467.4,472.7 515.8,468.6 564.3,463.2 612.8,458.8 661.3,453.0 709.8,446.1 758.2,439.4 806.7,432.2 855.2,424.1 903.7,414.6 952.2,406.0 1000.6,395.8 1049.1,385.7 1097.6,375.9 1146.1,365.0 1194.6,352.5 1243.0,335.2 1291.5,323.0 1340.0,308.1" />
    <polyline class="pq-bench-line pq-stroke-cyan" stroke-width="3.5" points="128.0,486.0 176.5,486.0 225.0,485.9 273.4,485.9 321.9,485.9 370.4,485.9 418.9,485.8 467.4,485.8 515.8,485.8 564.3,485.8 612.8,485.7 661.3,485.7 709.8,485.7 758.2,485.7 806.7,485.6 855.2,485.6 903.7,485.6 952.2,485.5 1000.6,485.5 1049.1,485.5 1097.6,485.4 1146.1,485.4 1194.6,485.4 1243.0,485.4 1291.5,485.3 1340.0,485.3" />
    <polyline class="pq-bench-line pq-stroke-accent" stroke-width="3.5" points="128.0,486.0 176.5,486.0 225.0,485.9 273.4,485.9 321.9,485.9 370.4,485.9 418.9,485.8 467.4,485.8 515.8,485.8 564.3,485.8 612.8,485.7 661.3,485.7 709.8,485.7 758.2,485.6 806.7,485.6 855.2,485.6 903.7,485.5 952.2,485.5 1000.6,485.5 1049.1,485.5 1097.6,485.4 1146.1,485.4 1194.6,485.4 1243.0,485.3 1291.5,485.3 1340.0,485.3" />
    <!-- Main markers for all 25 measured points (N = 2,000..50,000) + origin (0, 0) -->
    <g class="pq-bench-markers">
      <circle cx="128.0" cy="486.0" r="3.5" class="pq-dot-accent" />
      <circle cx="176.5" cy="485.3" r="4" class="pq-dot-rose" />
      <circle cx="225.0" cy="483.3" r="4" class="pq-dot-rose" />
      <circle cx="273.4" cy="480.0" r="4" class="pq-dot-rose" />
      <circle cx="321.9" cy="475.5" r="4" class="pq-dot-rose" />
      <circle cx="370.4" cy="469.5" r="4" class="pq-dot-rose" />
      <circle cx="418.9" cy="462.2" r="4" class="pq-dot-rose" />
      <circle cx="467.4" cy="454.0" r="4" class="pq-dot-rose" />
      <circle cx="515.8" cy="443.8" r="4" class="pq-dot-rose" />
      <circle cx="564.3" cy="431.6" r="4" class="pq-dot-rose" />
      <circle cx="612.8" cy="420.0" r="4" class="pq-dot-rose" />
      <circle cx="661.3" cy="406.2" r="4" class="pq-dot-rose" />
      <circle cx="709.8" cy="390.8" r="4" class="pq-dot-rose" />
      <circle cx="758.2" cy="374.4" r="4" class="pq-dot-rose" />
      <circle cx="806.7" cy="357.3" r="4" class="pq-dot-rose" />
      <circle cx="855.2" cy="337.1" r="4" class="pq-dot-rose" />
      <circle cx="903.7" cy="316.5" r="4" class="pq-dot-rose" />
      <circle cx="952.2" cy="294.0" r="4" class="pq-dot-rose" />
      <circle cx="1000.6" cy="271.4" r="4" class="pq-dot-rose" />
      <circle cx="1049.1" cy="246.5" r="4" class="pq-dot-rose" />
      <circle cx="1097.6" cy="219.6" r="4" class="pq-dot-rose" />
      <circle cx="1146.1" cy="193.5" r="4" class="pq-dot-rose" />
      <circle cx="1194.6" cy="163.0" r="4" class="pq-dot-rose" />
      <circle cx="1243.0" cy="135.0" r="4" class="pq-dot-rose" />
      <circle cx="1291.5" cy="102.2" r="4" class="pq-dot-rose" />
      <circle cx="1340.0" cy="61.0" r="5" class="pq-dot-rose" />
      <circle cx="176.5" cy="485.7" r="4" class="pq-dot-amber" />
      <circle cx="225.0" cy="484.9" r="4" class="pq-dot-amber" />
      <circle cx="273.4" cy="483.6" r="4" class="pq-dot-amber" />
      <circle cx="321.9" cy="481.7" r="4" class="pq-dot-amber" />
      <circle cx="370.4" cy="479.2" r="4" class="pq-dot-amber" />
      <circle cx="418.9" cy="476.2" r="4" class="pq-dot-amber" />
      <circle cx="467.4" cy="472.7" r="4" class="pq-dot-amber" />
      <circle cx="515.8" cy="468.6" r="4" class="pq-dot-amber" />
      <circle cx="564.3" cy="463.2" r="4" class="pq-dot-amber" />
      <circle cx="612.8" cy="458.8" r="4" class="pq-dot-amber" />
      <circle cx="661.3" cy="453.0" r="4" class="pq-dot-amber" />
      <circle cx="709.8" cy="446.1" r="4" class="pq-dot-amber" />
      <circle cx="758.2" cy="439.4" r="4" class="pq-dot-amber" />
      <circle cx="806.7" cy="432.2" r="4" class="pq-dot-amber" />
      <circle cx="855.2" cy="424.1" r="4" class="pq-dot-amber" />
      <circle cx="903.7" cy="414.6" r="4" class="pq-dot-amber" />
      <circle cx="952.2" cy="406.0" r="4" class="pq-dot-amber" />
      <circle cx="1000.6" cy="395.8" r="4" class="pq-dot-amber" />
      <circle cx="1049.1" cy="385.7" r="4" class="pq-dot-amber" />
      <circle cx="1097.6" cy="375.9" r="4" class="pq-dot-amber" />
      <circle cx="1146.1" cy="365.0" r="4" class="pq-dot-amber" />
      <circle cx="1194.6" cy="352.5" r="4" class="pq-dot-amber" />
      <circle cx="1243.0" cy="335.2" r="4" class="pq-dot-amber" />
      <circle cx="1291.5" cy="323.0" r="4" class="pq-dot-amber" />
      <circle cx="1340.0" cy="308.1" r="5" class="pq-dot-amber" />
      <circle cx="176.5" cy="486.0" r="3.5" class="pq-dot-cyan" />
      <circle cx="225.0" cy="485.9" r="3.5" class="pq-dot-cyan" />
      <circle cx="273.4" cy="485.9" r="3.5" class="pq-dot-cyan" />
      <circle cx="321.9" cy="485.9" r="3.5" class="pq-dot-cyan" />
      <circle cx="370.4" cy="485.9" r="3.5" class="pq-dot-cyan" />
      <circle cx="418.9" cy="485.8" r="3.5" class="pq-dot-cyan" />
      <circle cx="467.4" cy="485.8" r="3.5" class="pq-dot-cyan" />
      <circle cx="515.8" cy="485.8" r="3.5" class="pq-dot-cyan" />
      <circle cx="564.3" cy="485.8" r="3.5" class="pq-dot-cyan" />
      <circle cx="612.8" cy="485.7" r="3.5" class="pq-dot-cyan" />
      <circle cx="661.3" cy="485.7" r="3.5" class="pq-dot-cyan" />
      <circle cx="709.8" cy="485.7" r="3.5" class="pq-dot-cyan" />
      <circle cx="758.2" cy="485.7" r="3.5" class="pq-dot-cyan" />
      <circle cx="806.7" cy="485.6" r="3.5" class="pq-dot-cyan" />
      <circle cx="855.2" cy="485.6" r="3.5" class="pq-dot-cyan" />
      <circle cx="903.7" cy="485.6" r="3.5" class="pq-dot-cyan" />
      <circle cx="952.2" cy="485.5" r="3.5" class="pq-dot-cyan" />
      <circle cx="1000.6" cy="485.5" r="3.5" class="pq-dot-cyan" />
      <circle cx="1049.1" cy="485.5" r="3.5" class="pq-dot-cyan" />
      <circle cx="1097.6" cy="485.4" r="3.5" class="pq-dot-cyan" />
      <circle cx="1146.1" cy="485.4" r="3.5" class="pq-dot-cyan" />
      <circle cx="1194.6" cy="485.4" r="3.5" class="pq-dot-cyan" />
      <circle cx="1243.0" cy="485.4" r="3.5" class="pq-dot-cyan" />
      <circle cx="1291.5" cy="485.3" r="3.5" class="pq-dot-cyan" />
      <circle cx="1340.0" cy="485.3" r="4.5" class="pq-dot-cyan" />
      <circle cx="176.5" cy="486.0" r="3.5" class="pq-dot-accent" />
      <circle cx="225.0" cy="485.9" r="3.5" class="pq-dot-accent" />
      <circle cx="273.4" cy="485.9" r="3.5" class="pq-dot-accent" />
      <circle cx="321.9" cy="485.9" r="3.5" class="pq-dot-accent" />
      <circle cx="370.4" cy="485.9" r="3.5" class="pq-dot-accent" />
      <circle cx="418.9" cy="485.8" r="3.5" class="pq-dot-accent" />
      <circle cx="467.4" cy="485.8" r="3.5" class="pq-dot-accent" />
      <circle cx="515.8" cy="485.8" r="3.5" class="pq-dot-accent" />
      <circle cx="564.3" cy="485.8" r="3.5" class="pq-dot-accent" />
      <circle cx="612.8" cy="485.7" r="3.5" class="pq-dot-accent" />
      <circle cx="661.3" cy="485.7" r="3.5" class="pq-dot-accent" />
      <circle cx="709.8" cy="485.7" r="3.5" class="pq-dot-accent" />
      <circle cx="758.2" cy="485.6" r="3.5" class="pq-dot-accent" />
      <circle cx="806.7" cy="485.6" r="3.5" class="pq-dot-accent" />
      <circle cx="855.2" cy="485.6" r="3.5" class="pq-dot-accent" />
      <circle cx="903.7" cy="485.5" r="3.5" class="pq-dot-accent" />
      <circle cx="952.2" cy="485.5" r="3.5" class="pq-dot-accent" />
      <circle cx="1000.6" cy="485.5" r="3.5" class="pq-dot-accent" />
      <circle cx="1049.1" cy="485.5" r="3.5" class="pq-dot-accent" />
      <circle cx="1097.6" cy="485.4" r="3.5" class="pq-dot-accent" />
      <circle cx="1146.1" cy="485.4" r="3.5" class="pq-dot-accent" />
      <circle cx="1194.6" cy="485.4" r="3.5" class="pq-dot-accent" />
      <circle cx="1243.0" cy="485.3" r="3.5" class="pq-dot-accent" />
      <circle cx="1291.5" cy="485.3" r="3.5" class="pq-dot-accent" />
      <circle cx="1340.0" cy="485.3" r="4.5" class="pq-dot-accent" />
    </g>
    <!-- Right-side direct end-point callouts (N = 50,000) -->
    <g class="pq-bench-callout" transform="translate(1354, 61)">
      <rect x="0" y="-28" width="192" height="56" rx="12" class="pq-bench-callout-box pq-callout--rose" />
      <text x="14" y="-5" class="pq-bench-callout-lbl pq-fill-rose">ソート実装</text>
      <text x="14" y="19" class="pq-bench-callout-val">3,462 ms</text>
    </g>
    <g class="pq-bench-callout" transform="translate(1354, 308)">
      <rect x="0" y="-28" width="192" height="56" rx="12" class="pq-bench-callout-box pq-callout--amber" />
      <text x="14" y="-5" class="pq-bench-callout-lbl pq-fill-amber">走査実装</text>
      <text x="14" y="19" class="pq-bench-callout-val">1,449 ms</text>
    </g>
    <line x1="1344" y1="482" x2="1354" y2="472" class="pq-bench-leader" />
    <g class="pq-bench-callout" transform="translate(1354, 434)">
      <rect x="0" y="-36" width="192" height="78" rx="12" class="pq-bench-callout-box pq-callout--accent" />
      <text x="14" y="-12" class="pq-bench-callout-lbl pq-fill-accent">二分ヒープ 2種</text>
      <text x="14" y="12" class="pq-bench-callout-val">5.6 / 6.1 ms</text>
      <text x="14" y="33" class="pq-bench-callout-sub">約 570〜620 倍高速</text>
    </g>
    <!-- Zoomed-in inset for the two binary heap implementations (0..7 ms) -->
    <g class="pq-bench-inset">
      <rect x="166" y="58" width="564" height="236" rx="14" class="pq-bench-inset-box" />
      <text x="190" y="90" class="pq-bench-inset-title">二分ヒープ 2種の拡大（0〜7 ms）</text>
      <!-- Inset gridlines (0, 2, 4, 6 ms) -->
      <g class="pq-bench-grid">
        <line x1="226" y1="254.0" x2="704" y2="254.0" class="pq-bench-axis" />
        <line x1="226" y1="211.1" x2="704" y2="211.1" />
        <line x1="226" y1="168.3" x2="704" y2="168.3" />
        <line x1="226" y1="125.4" x2="704" y2="125.4" />
        <line x1="226" y1="104.0" x2="226" y2="254.0" class="pq-bench-axis" />
        <line x1="465" y1="104.0" x2="465" y2="254.0" />
        <line x1="704" y1="104.0" x2="704" y2="254.0" />
      </g>
      <g class="pq-bench-inset-tick" text-anchor="end">
        <text x="216" y="259.0">0</text>
        <text x="216" y="216.1">2</text>
        <text x="216" y="173.3">4</text>
        <text x="216" y="130.4">6</text>
      </g>
      <g class="pq-bench-inset-tick" text-anchor="middle">
        <text x="226" y="278">0</text>
        <text x="465" y="278">25k</text>
        <text x="704" y="278">50k</text>
      </g>
      <polyline class="pq-bench-line pq-stroke-cyan" stroke-width="3" points="226.0,254.0 245.1,249.0 264.2,245.1 283.4,240.5 302.5,236.6 321.6,231.4 340.7,226.5 359.8,221.9 379.0,217.1 398.1,212.9 417.2,207.9 436.3,202.9 455.4,198.1 474.6,193.3 493.7,187.1 512.8,182.9 531.9,179.0 551.0,174.2 570.2,168.5 589.3,164.0 608.4,157.9 627.5,152.1 646.6,146.8 665.8,141.0 684.9,137.1 704.0,133.7" />
      <polyline class="pq-bench-line pq-stroke-accent" stroke-width="3" points="226.0,254.0 245.1,248.6 264.2,245.0 283.4,240.3 302.5,236.3 321.6,231.4 340.7,225.8 359.8,221.3 379.0,216.5 398.1,211.6 417.2,206.5 436.3,201.2 455.4,195.3 474.6,189.9 493.7,185.1 512.8,178.6 531.9,173.8 551.0,168.3 570.2,163.8 589.3,158.5 608.4,152.6 627.5,146.8 646.6,141.9 665.8,135.7 684.9,130.3 704.0,124.3" />
      <rect x="238" y="108" width="214" height="50" rx="8" class="pq-bench-inset-legend" />
      <line x1="250" y1="123" x2="264" y2="123" class="pq-bench-line pq-stroke-accent" stroke-width="3" />
      <text x="272" y="128" text-anchor="start" class="pq-bench-inset-lbl pq-fill-accent">配列 6.05 ms</text>
      <line x1="250" y1="144" x2="264" y2="144" class="pq-bench-line pq-stroke-cyan" stroke-width="3" />
      <text x="272" y="149" text-anchor="start" class="pq-bench-inset-lbl pq-fill-cyan">オブジェクト 5.61 ms</text>
    </g>
  </svg>
</div>

<p align="center" style="font-size:.67em;opacity:.67">余談: このサイズの範囲だと配列よりオブジェクトのほうが速いんですね〜</p>

<!-- presen-it! slide-break -->

## 自作が面倒な方へ

高速なデータ構造・アルゴリズムをまとめたライブラリ「AyaExpTech Arcane」を作っています　ぜひ

https://github.com/AXT-Studio/Arcane

```sh
npx jsr add @ayaexptech/arcane
pnpm add jsr:@ayaexptech/arcane
bunx jsr add @ayaexptech/arcane
vp add jsr:@ayaexptech/arcane # pnpm 10.9以降、もしくはyarn 4.9以降に委譲される場合に限る
```

<!-- presen-it! slide-break -->

## Arcaneの収録内容色々

- 配列系データ構造: Deque、Priority Queue、Segment Tree、遅延伝搬反転可能乱択平衡二分木……
- グラフ関連: \[重み付き\]\(有|無\)向グラフ、最大流、最小費用流、強連結成分分解……
- 文字列関連: Rolling Hash、Suffix Array……
- 数学関連: 2次元ベクトル、中国剰余定理、線形篩、二項係数、畳み込み……

<!-- presen-it! slide-break (center-x=true) -->

# 高速なデータ構造の話をしよう <span style="font-size:.67em">(Priority Queueを例に)</span>

_Thank you for listening!_
2026-12-21 ― Ayasaka-Koto (AyaExpTech) @TSKaigi Mashup #6 × 五反田.ts

<!-- 以下、途中の図解などのstyle -->

<style>
    /* ===== X / Twitter-style Post Embed Card ===== */
    .x-embed {
        width: min(1440px, 100%);
        margin: 0 auto;
        padding: 40px 46px 32px;
        border-radius: 22px;
        border: 1px solid #2f3336;
        background: #15181c;
        color: #e7e9ea;
        text-align: left;
        box-shadow:
            0 1px 0 rgba(255, 255, 255, 0.06) inset,
            0 24px 56px rgba(0, 0, 0, 0.45);
    }

    .x-embed-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        margin-bottom: 28px;
    }

    .x-embed-author {
        display: flex;
        align-items: center;
        gap: 20px;
        min-width: 0;
    }

    .x-embed-avatar {
        width: 72px;
        height: 72px;
        flex-shrink: 0;
        border-radius: 9999px;
        background: linear-gradient(135deg, #273340 0%, #1c2732 100%);
        border: 1px solid rgba(255, 255, 255, 0.14);
        color: #8b98a5;
        display: grid;
        place-items: center;
    }

    .x-embed-avatar svg {
        width: 40px;
        height: 40px;
    }

    .x-embed-identity {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
    }

    .x-embed-name {
        font-size: 32px;
        font-weight: 700;
        line-height: 1.25;
        color: #f7f9f9;
    }

    .x-embed-handle {
        font-size: 25px;
        line-height: 1.25;
        color: #8b98a5;
    }

    .x-embed-logo {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 44px;
        height: 44px;
        flex-shrink: 0;
        color: #e7e9ea;
        text-decoration: none;
        opacity: 0.9;
        transition: opacity 0.15s ease;
    }

    .x-embed-logo:hover {
        opacity: 1;
    }

    .x-embed-logo svg {
        width: 34px;
        height: 34px;
    }

    .x-embed-body {
        margin: 0 !important;
        font-size: 40px;
        line-height: 1.62;
        color: #f7f9f9;
        letter-spacing: 0.01em;
        word-break: normal;
        overflow-wrap: anywhere;
    }

    .x-embed-footer {
        margin-top: 30px;
        padding-top: 22px;
        border-top: 1px solid #2f3336;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
    }

    .x-embed-url {
        font-size: 23px;
        line-height: 1.3;
        color: #38a8f5;
        text-decoration: none;
        word-break: break-all;
    }

    .x-embed-url:hover {
        text-decoration: underline;
    }

    /* ===== Priority Queue Diagrams (oklch hue = 281.44, Vercel / Cloudflare inspired) ===== */
    .pq-slide-wrap {
        position: relative;
        width: 100%;
    }

    .pq-stage {
        --pq-h: 281.44;
        --pq-canvas: oklch(0.145 0.010 var(--pq-h));
        --pq-surface: oklch(0.195 0.014 var(--pq-h));
        --pq-surface-2: oklch(0.240 0.018 var(--pq-h));
        --pq-border: oklch(0.320 0.018 var(--pq-h));
        --pq-border-strong: oklch(0.460 0.028 var(--pq-h));
        --pq-grid: oklch(0.265 0.016 var(--pq-h));
        --pq-text: oklch(0.955 0.008 var(--pq-h));
        --pq-muted: oklch(0.735 0.015 var(--pq-h));
        --pq-accent: oklch(0.745 0.165 var(--pq-h));
        --pq-accent-soft: oklch(0.265 0.068 var(--pq-h));
        --pq-cyan: oklch(0.785 0.125 212);
        --pq-cyan-soft: oklch(0.245 0.048 212);
        --pq-amber: oklch(0.805 0.145 68);
        --pq-amber-soft: oklch(0.265 0.055 68);
        --pq-emerald: oklch(0.785 0.145 156);
        --pq-emerald-soft: oklch(0.245 0.052 156);
        --pq-rose: oklch(0.735 0.165 18);
        --pq-rose-soft: oklch(0.255 0.064 18);

        position: relative;
        width: 100%;
        padding: 20px 26px 18px;
        border-radius: 16px;
        border: 1px solid var(--pq-border);
        background-color: var(--pq-canvas);
        background-image:
            radial-gradient(ellipse 68% 55% at 50% 0%, oklch(0.42 0.10 var(--pq-h) / 0.16), transparent 72%),
            radial-gradient(var(--pq-grid) 1.25px, transparent 1.25px);
        background-size: 100% 100%, 24px 24px;
        box-shadow:
            0 1px 0 oklch(1 0 0 / 0.06) inset,
            0 20px 48px oklch(0.05 0.01 var(--pq-h) / 0.45);
        color: var(--pq-text);
    }

    /* ===== Step-anchored Popover Callout (Slides #9 & #10) ===== */
    .pq-anchor-sort {
        anchor-name: --pq-sort-step2;
    }

    .pq-anchor-scan {
        anchor-name: --pq-scan-step2;
    }

    .pq-popover {
        position: absolute;
        bottom: calc(100% - 2px);
        right: 0;
        z-index: 10;
        padding: 13px 22px;
        border-radius: 14px;
        border: 1.5px solid color-mix(in oklab, oklch(0.735 0.165 18) 72%, oklch(0.32 0.018 281.44));
        background: linear-gradient(135deg, oklch(0.255 0.065 18 / 0.96) 0%, oklch(0.185 0.020 281.44 / 0.97) 100%);
        color: oklch(0.96 0.008 281.44);
        font-size: 26px;
        font-weight: 700;
        line-height: 1.35;
        white-space: nowrap;
        box-shadow:
            0 1px 0 oklch(1 0 0 / 0.08) inset,
            0 16px 36px oklch(0.04 0.01 281.44 / 0.6);
        transform: translateY(0px) scale(1);
        transition:
            opacity var(--presenit-anim-duration, 0.25s) ease,
            transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .pq-popover.is-concealed {
        transform: translateY(8px) scale(0.96);
    }

    .pq-popover p {
        margin: 0 !important;
        display: flex;
        align-items: center;
        gap: 12px;
    }

    .pq-popover::after {
        content: "";
        position: absolute;
        top: 100%;
        right: var(--pq-caret-right, 272px);
        width: 16px;
        height: 16px;
        transform: translate(50%, -8px) rotate(45deg);
        background: oklch(0.205 0.032 281.44);
        border-right: 1.5px solid color-mix(in oklab, oklch(0.735 0.165 18) 72%, oklch(0.32 0.018 281.44));
        border-bottom: 1.5px solid color-mix(in oklab, oklch(0.735 0.165 18) 72%, oklch(0.32 0.018 281.44));
    }

    .pq-popover--sort {
        --pq-caret-right: 272px;
    }

    .pq-popover--scan {
        --pq-caret-right: 297px;
    }

    @supports (anchor-name: --pq-test) and (top: anchor(top)) {
        .pq-popover--sort {
            position-anchor: --pq-sort-step2;
            bottom: calc(anchor(top) + 18px);
            right: 0;
        }

        .pq-popover--scan {
            position-anchor: --pq-scan-step2;
            bottom: calc(anchor(top) + 18px);
            right: 0;
        }
    }

    .pq-stage--pack {
        padding: 16px 24px 14px;
    }

    .pq-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        padding-bottom: 14px;
        margin-bottom: 10px;
        border-bottom: 1px solid color-mix(in oklab, var(--pq-border) 78%, transparent);
    }

    .pq-bar-title {
        display: flex;
        align-items: center;
        gap: 14px;
        font-size: 26px;
        font-weight: 700;
        letter-spacing: -0.015em;
        color: var(--pq-text);
    }

    .pq-dot {
        width: 11px;
        height: 11px;
        border-radius: 999px;
        flex-shrink: 0;
    }

    .pq-dot--accent {
        background: var(--pq-accent);
        box-shadow: 0 0 12px var(--pq-accent);
    }

    .pq-dot--cyan {
        background: var(--pq-cyan);
        box-shadow: 0 0 12px var(--pq-cyan);
    }

    .pq-code-chip {
        font-family: var(--presenit-font-mono);
        font-size: 20px !important;
        font-weight: 500;
        color: var(--pq-muted);
        background: var(--pq-surface) !important;
        border: 1px solid var(--pq-border) !important;
        border-radius: 8px !important;
        padding: 4px 12px !important;
    }

    .pq-steps {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 20px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
    }

    .pq-step {
        padding: 4px 12px;
        border-radius: 999px;
        border: 1px solid var(--pq-border);
        background: var(--pq-surface);
        color: var(--pq-muted);
    }

    .pq-step-sep {
        color: var(--pq-border-strong);
        font-weight: 700;
    }

    .pq-rule-pill {
        display: inline-flex;
        align-items: center;
        gap: 12px;
        padding: 6px 18px;
        border-radius: 999px;
        border: 1px solid color-mix(in oklab, var(--pq-accent) 70%, var(--pq-border));
        background: var(--pq-accent-soft);
        font-size: 22px;
        color: var(--pq-text);
    }

    .pq-rule-k {
        font-size: 18px;
        font-weight: 700;
        color: var(--pq-accent);
        padding-right: 10px;
        border-right: 1px solid color-mix(in oklab, var(--pq-accent) 45%, transparent);
    }

    .pq-rule-v strong {
        color: var(--pq-text);
        font-weight: 700;
    }

    .pq-svg {
        display: block;
        width: 100%;
        height: auto;
        max-height: 490px;
        overflow: visible;
    }

    .pq-svg--pack {
        max-height: 700px;
    }

    .pq-heap-split {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
    }

    .pq-subpanel {
        border-radius: 12px;
        border: 1px solid var(--pq-border);
        background: color-mix(in oklab, var(--pq-surface) 74%, var(--pq-canvas));
        padding: 12px 14px 8px;
    }

    .pq-subpanel-head {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 4px;
        padding-left: 6px;
    }

    .pq-op-badge {
        display: inline-flex;
        align-items: center;
        padding: 3px 12px;
        border-radius: 999px;
        font-size: 20px;
        font-weight: 700;
    }

    .pq-op-badge--push {
        background: var(--pq-accent-soft);
        border: 1px solid var(--pq-accent);
        color: var(--pq-accent);
    }

    .pq-op-badge--pop {
        background: var(--pq-cyan-soft);
        border: 1px solid var(--pq-cyan);
        color: var(--pq-cyan);
    }

    .pq-op-code {
        font-family: var(--presenit-font-mono);
        font-size: 22px !important;
        font-weight: 600;
        color: var(--pq-text);
        background: transparent !important;
        border: none !important;
        padding: 0 !important;
    }

    .pq-svg--half {
        max-height: 416px;
    }

    /* Slide 11: In-place SVG Speech Bubbles pointing at active operation */
    .pq-bubble {
        transform: translate(0px, 0px);
    }

    .pq-bubble-box {
        stroke-width: 1.75;
    }

    .pq-bubble-box--accent {
        fill: var(--pq-accent-soft);
        stroke: color-mix(in oklab, var(--pq-accent) 82%, var(--pq-border));
    }

    .pq-bubble-box--cyan {
        fill: var(--pq-cyan-soft);
        stroke: color-mix(in oklab, var(--pq-cyan) 82%, var(--pq-border));
    }

    .pq-bubble-box--amber {
        fill: var(--pq-amber-soft);
        stroke: color-mix(in oklab, var(--pq-amber) 82%, var(--pq-border));
    }

    .pq-bubble-chip {
        fill: oklch(0.14 0.01 var(--pq-h) / 0.78);
    }

    .pq-bubble-step {
        font-family: var(--presenit-font-mono);
        font-size: 14.5px;
        font-weight: 700;
        fill: var(--pq-text);
    }

    .pq-bubble-txt {
        font-family: var(--presenit-font-sans);
        font-size: 16.5px;
        font-weight: 700;
        fill: var(--pq-text);
    }

    /* Static defaults for reduced motion on Slide 11 */
    .pq-push-toast1,
    .pq-pop-toast1 {
        opacity: 1;
    }

    .pq-push-toast2,
    .pq-pop-toast2 {
        opacity: 0;
    }

    /* ===== Shared SVG Primitives ===== */
    .pq-rail {
        fill: color-mix(in oklab, var(--pq-surface) 60%, var(--pq-canvas));
        stroke: var(--pq-border);
        stroke-width: 1.5;
    }

    .pq-slot {
        fill: var(--pq-canvas);
        stroke: var(--pq-border);
        stroke-width: 1.5;
        stroke-dasharray: 5 5;
    }

    .pq-slot--tail {
        stroke: color-mix(in oklab, var(--pq-accent) 65%, var(--pq-border));
    }

    .pq-out-slot {
        fill: color-mix(in oklab, var(--pq-cyan-soft) 45%, var(--pq-canvas));
        stroke: var(--pq-cyan);
        stroke-width: 2;
        stroke-dasharray: 7 5;
    }

    .pq-tile {
        transform: translate(0px, 0px);
        transform-box: fill-box;
        transform-origin: center;
    }

    .pq-tile-box {
        fill: var(--pq-surface-2);
        stroke: var(--pq-border-strong);
        stroke-width: 2;
    }

    .pq-tile-box--min {
        fill: var(--pq-accent-soft);
        stroke: var(--pq-accent);
        stroke-width: 2.5;
    }

    .pq-tile-val {
        font-family: var(--presenit-font-mono);
        font-size: 40px;
        font-weight: 700;
        fill: var(--pq-text);
        font-variant-numeric: tabular-nums;
    }

    .pq-tile-val--min {
        fill: oklch(0.98 0.01 var(--pq-h));
    }

    .pq-tile-tag {
        font-family: var(--presenit-font-mono);
        font-size: 16px;
        font-weight: 700;
        letter-spacing: 0.08em;
        fill: var(--pq-accent);
    }

    .pq-idx {
        font-family: var(--presenit-font-mono);
        font-size: 22px;
        font-weight: 600;
        fill: var(--pq-muted);
        font-variant-numeric: tabular-nums;
    }

    .pq-idx--accent {
        fill: var(--pq-accent);
    }

    .pq-idx--dim {
        fill: color-mix(in oklab, var(--pq-muted) 55%, transparent);
    }

    .pq-hint-muted {
        font-family: var(--presenit-font-sans);
        font-size: 20px;
        font-weight: 600;
        fill: var(--pq-muted);
    }

    .pq-hint-xs {
        font-family: var(--presenit-font-sans);
        font-size: 17px;
        font-weight: 600;
        fill: var(--pq-cyan);
    }

    .pq-hint-accent {
        font-family: var(--presenit-font-sans);
        font-size: 20px;
        font-weight: 700;
        fill: var(--pq-accent);
    }

    .pq-svg-badge-text {
        font-family: var(--presenit-font-mono);
        font-size: 22px;
        font-weight: 700;
    }

    .pq-svg-mono-sm {
        font-family: var(--presenit-font-mono);
        font-size: 21px;
        font-weight: 700;
    }

    .pq-fill-amber { fill: var(--pq-amber); }
    .pq-fill-cyan { fill: var(--pq-cyan); }
    .pq-fill-emerald { fill: var(--pq-emerald); }
    .pq-fill-rose { fill: var(--pq-rose); }

    .pq-stroke-cyan { stroke: var(--pq-cyan); }
    .pq-stroke-amber { stroke: var(--pq-amber); }
    .pq-stroke-emerald { stroke: var(--pq-emerald); }
    .pq-stroke-rose { stroke: var(--pq-rose); }
    .pq-stroke-accent { stroke: var(--pq-accent); }

    .pq-fill-accent { fill: var(--pq-accent); }

    /* ===== Benchmark Line Chart (Slide 14) ===== */
    .pq-stage--bench {
        padding: 18px 24px 16px;
    }

    .pq-svg--bench {
        max-height: 580px;
    }

    .pq-bench-legend {
        display: flex;
        align-items: center;
        gap: 18px;
        font-size: 20px;
        font-weight: 600;
        color: var(--pq-text);
        white-space: nowrap;
    }

    .pq-bench-key {
        display: inline-flex;
        align-items: center;
        gap: 8px;
    }

    .pq-bench-swatch {
        width: 18px;
        height: 4px;
        border-radius: 999px;
        flex-shrink: 0;
    }

    .pq-swatch--rose { background: var(--pq-rose); }
    .pq-swatch--amber { background: var(--pq-amber); }
    .pq-swatch--cyan { background: var(--pq-cyan); }
    .pq-swatch--accent { background: var(--pq-accent); }

    .pq-bench-grid line {
        stroke: color-mix(in oklab, var(--pq-border) 68%, transparent);
        stroke-width: 1;
        stroke-dasharray: 4 6;
    }

    .pq-bench-grid line.pq-bench-axis {
        stroke: var(--pq-border-strong);
        stroke-width: 1.75;
        stroke-dasharray: none;
    }

    .pq-bench-tick {
        font-family: var(--presenit-font-mono);
        font-size: 20px;
        font-weight: 500;
        fill: var(--pq-muted);
        font-variant-numeric: tabular-nums;
    }

    .pq-bench-axis-title {
        font-family: var(--presenit-font-sans);
        font-size: 21px;
        font-weight: 700;
        fill: var(--pq-text);
    }

    .pq-bench-line {
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
    }

    .pq-dot-rose { fill: var(--pq-rose); stroke: var(--pq-canvas); stroke-width: 2; }
    .pq-dot-amber { fill: var(--pq-amber); stroke: var(--pq-canvas); stroke-width: 2; }
    .pq-dot-cyan { fill: var(--pq-cyan); stroke: var(--pq-canvas); stroke-width: 1.5; }
    .pq-dot-accent { fill: var(--pq-accent); stroke: var(--pq-canvas); stroke-width: 1.5; }

    .pq-bench-callout-box {
        fill: color-mix(in oklab, var(--pq-surface) 90%, var(--pq-canvas));
        stroke-width: 1.75;
    }

    .pq-callout--rose { stroke: color-mix(in oklab, var(--pq-rose) 78%, var(--pq-border)); }
    .pq-callout--amber { stroke: color-mix(in oklab, var(--pq-amber) 78%, var(--pq-border)); }
    .pq-callout--accent { stroke: color-mix(in oklab, var(--pq-accent) 78%, var(--pq-border)); }

    .pq-bench-callout-lbl {
        font-family: var(--presenit-font-sans);
        font-size: 17px;
        font-weight: 700;
    }

    .pq-bench-callout-val {
        font-family: var(--presenit-font-mono);
        font-size: 22px;
        font-weight: 700;
        fill: var(--pq-text);
        font-variant-numeric: tabular-nums;
    }

    .pq-bench-callout-sub {
        font-family: var(--presenit-font-sans);
        font-size: 15px;
        font-weight: 600;
        fill: var(--pq-muted);
    }

    .pq-bench-inset-box {
        fill: color-mix(in oklab, var(--pq-surface) 92%, var(--pq-canvas));
        stroke: var(--pq-border-strong);
        stroke-width: 1.5;
    }

    .pq-bench-inset-title {
        font-family: var(--presenit-font-sans);
        font-size: 18px;
        font-weight: 700;
        fill: var(--pq-text);
    }

    .pq-bench-inset-tick {
        font-family: var(--presenit-font-mono);
        font-size: 16px;
        font-weight: 500;
        fill: var(--pq-muted);
        font-variant-numeric: tabular-nums;
    }

    .pq-bench-inset-lbl {
        font-family: var(--presenit-font-mono);
        font-size: 15px;
        font-weight: 700;
    }

    .pq-bench-inset-legend {
        fill: color-mix(in oklab, var(--pq-canvas) 82%, var(--pq-surface));
        stroke: var(--pq-border);
        stroke-width: 1;
    }

    .pq-bench-leader {
        stroke: color-mix(in oklab, var(--pq-accent) 70%, var(--pq-border));
        stroke-width: 1.75;
        stroke-linecap: round;
    }

    /* Tree nodes & edges */
    .pq-edge {
        stroke: var(--pq-border-strong);
        stroke-width: 3;
        stroke-linecap: round;
    }

    .pq-edge-hi {
        stroke-width: 5;
        stroke-linecap: round;
    }

    .pq-move {
        transform: translate(0px, 0px) scale(1);
        transform-box: fill-box;
        transform-origin: center;
    }

    .pq-node {
        fill: var(--pq-surface-2);
        stroke: var(--pq-border-strong);
        stroke-width: 2.5;
    }

    .pq-node--accent {
        fill: var(--pq-accent-soft);
        stroke: var(--pq-accent);
        stroke-width: 3;
    }

    .pq-node--cyan {
        fill: var(--pq-cyan-soft);
        stroke: var(--pq-cyan);
        stroke-width: 3;
    }

    .pq-node--amber {
        fill: var(--pq-amber-soft);
        stroke: var(--pq-amber);
        stroke-width: 3;
    }

    .pq-node-ghost {
        fill: transparent;
        stroke: var(--pq-border);
        stroke-width: 2;
        stroke-dasharray: 6 5;
    }

    .pq-node-val {
        font-family: var(--presenit-font-mono);
        font-size: 31px;
        font-weight: 700;
        fill: var(--pq-text);
        font-variant-numeric: tabular-nums;
    }

    .pq-node-val--bright {
        fill: oklch(0.99 0.005 var(--pq-h));
    }

    .pq-viol {
        opacity: 0;
    }

    .pq-viol-text {
        font-family: var(--presenit-font-mono);
        font-size: 19px;
        font-weight: 700;
        fill: var(--pq-rose);
    }

    /* Slide 12: Tree-Array Packing Primitives */
    .pq-section-label {
        font-family: var(--presenit-font-sans);
        font-size: 22px;
        font-weight: 700;
        fill: var(--pq-muted);
    }

    /* Slide 12: Tree node bold [i] index + thin element value */
    .pq-tree-idx {
        font-family: var(--presenit-font-mono);
        font-size: 23px;
        font-weight: 700;
        fill: var(--pq-text);
        font-variant-numeric: tabular-nums;
    }

    .pq-tree-idx--accent {
        fill: oklch(0.95 0.05 var(--pq-h));
    }

    .pq-tree-elem {
        font-family: var(--presenit-font-mono);
        font-size: 18px;
        font-weight: 400;
        fill: var(--pq-muted);
        font-variant-numeric: tabular-nums;
    }

    .pq-formula-card {
        fill: color-mix(in oklab, var(--pq-surface) 88%, var(--pq-canvas));
        stroke: var(--pq-border-strong);
        stroke-width: 1.5;
    }

    .pq-formula-title {
        font-family: var(--presenit-font-sans);
        font-size: 22px;
        font-weight: 700;
        fill: var(--pq-text);
    }

    .pq-formula-focus {
        font-family: var(--presenit-font-mono);
        font-size: 22px;
        font-weight: 700;
        fill: var(--pq-text);
    }

    .pq-formula-lbl {
        font-family: var(--presenit-font-sans);
        font-size: 21px;
        font-weight: 600;
        fill: var(--pq-muted);
    }

    .pq-formula-expr {
        font-family: var(--presenit-font-mono);
        font-size: 23px;
        font-weight: 700;
    }

    .pq-formula-res {
        font-family: var(--presenit-font-mono);
        font-size: 22px;
        font-weight: 700;
    }

    .pq-arc-lbl {
        font-family: var(--presenit-font-mono);
        font-size: 20px;
        font-weight: 700;
    }

    .pq-arr-cell {
        fill: var(--pq-surface-2);
        stroke: var(--pq-border-strong);
        stroke-width: 2;
    }

    .pq-arr-cell--unused {
        fill: color-mix(in oklab, var(--pq-canvas) 82%, var(--pq-surface));
        stroke: var(--pq-border);
        stroke-dasharray: 5 5;
    }

    .pq-arr-unused-txt {
        font-family: var(--presenit-font-mono);
        font-size: 20px;
        font-weight: 600;
        fill: color-mix(in oklab, var(--pq-muted) 55%, transparent);
    }

    /* Slide 12: Static highlight colors for single example i = 2 */
    .pq-pack-hi-cyan { stroke: var(--pq-cyan); stroke-width: 3; fill: var(--pq-cyan-soft); }
    .pq-pack-hi-accent { stroke: var(--pq-accent); stroke-width: 3.5; fill: var(--pq-accent-soft); }
    .pq-pack-hi-amber { stroke: var(--pq-amber); stroke-width: 3; fill: var(--pq-amber-soft); }
    .pq-pack-hi-emerald { stroke: var(--pq-emerald); stroke-width: 3; fill: var(--pq-emerald-soft); }

    /* Slide 12: 2-Stage Reveal Transition (Stage 1 -> Stage 2 on reveal at=1, NO loop) */
    .pq-pack-scene {
        position: relative;
        width: 100%;
    }

    .pq-pack-sentinel {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        pointer-events: none;
    }

    /* Default (Stage 2 / revealed / print): tree at top, array packed below, arcs visible */
    .pq-pack-top {
        transform: translate(0px, 0px);
        transition: transform 0.62s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .pq-pack-rail-layer {
        opacity: 1;
        transform: translate(0px, 0px);
        transition:
            opacity 0.42s ease 0.14s,
            transform 0.56s cubic-bezier(0.22, 1, 0.36, 1) 0.14s;
    }

    .pq-pack-fly {
        opacity: 1;
        transform: translate(0px, 0px) scale(1);
        transform-box: fill-box;
        transform-origin: center;
    }

    .pq-pack-fly-1 { transition: transform 0.68s cubic-bezier(0.22, 1, 0.36, 1) 0.10s, opacity 0.28s ease 0.10s; }
    .pq-pack-fly-2 { transition: transform 0.68s cubic-bezier(0.22, 1, 0.36, 1) 0.16s, opacity 0.28s ease 0.16s; }
    .pq-pack-fly-3 { transition: transform 0.68s cubic-bezier(0.22, 1, 0.36, 1) 0.22s, opacity 0.28s ease 0.22s; }
    .pq-pack-fly-4 { transition: transform 0.68s cubic-bezier(0.22, 1, 0.36, 1) 0.28s, opacity 0.28s ease 0.28s; }
    .pq-pack-fly-5 { transition: transform 0.68s cubic-bezier(0.22, 1, 0.36, 1) 0.34s, opacity 0.28s ease 0.34s; }
    .pq-pack-fly-6 { transition: transform 0.68s cubic-bezier(0.22, 1, 0.36, 1) 0.40s, opacity 0.28s ease 0.40s; }
    .pq-pack-fly-7 { transition: transform 0.68s cubic-bezier(0.22, 1, 0.36, 1) 0.46s, opacity 0.28s ease 0.46s; }

    .pq-pack-arcs {
        opacity: 1;
        transition: opacity 0.4s ease 0.68s;
    }

    /* Stage 1 (step = 0, sentinel is concealed): Tree & formula centered; array nodes parked at tree coordinates */
    .pq-pack-scene:has(.pq-pack-sentinel.is-concealed) .pq-pack-top {
        transform: translate(0px, 118px);
        transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .pq-pack-scene:has(.pq-pack-sentinel.is-concealed) .pq-pack-rail-layer {
        opacity: 0;
        transform: translate(0px, 24px);
        transition: opacity 0.25s ease, transform 0.35s ease;
    }

    .pq-pack-scene:has(.pq-pack-sentinel.is-concealed) .pq-pack-arcs {
        opacity: 0;
        transition: opacity 0.2s ease;
    }

    .pq-pack-scene:has(.pq-pack-sentinel.is-concealed) .pq-pack-fly {
        opacity: 0;
        transition: transform 0.45s ease, opacity 0.22s ease;
    }

    .pq-pack-scene:has(.pq-pack-sentinel.is-concealed) .pq-pack-fly-1 { transform: translate(130px, -335px) scale(0.5); }
    .pq-pack-scene:has(.pq-pack-sentinel.is-concealed) .pq-pack-fly-2 { transform: translate(-252px, -225px) scale(0.5); }
    .pq-pack-scene:has(.pq-pack-sentinel.is-concealed) .pq-pack-fly-3 { transform: translate(-4px, -225px) scale(0.5); }
    .pq-pack-scene:has(.pq-pack-sentinel.is-concealed) .pq-pack-fly-4 { transform: translate(-701px, -115px) scale(0.5); }
    .pq-pack-scene:has(.pq-pack-sentinel.is-concealed) .pq-pack-fly-5 { transform: translate(-663px, -115px) scale(0.5); }
    .pq-pack-scene:has(.pq-pack-sentinel.is-concealed) .pq-pack-fly-6 { transform: translate(-625px, -115px) scale(0.5); }
    .pq-pack-scene:has(.pq-pack-sentinel.is-concealed) .pq-pack-fly-7 { transform: translate(-587px, -115px) scale(0.5); }

    @media (prefers-reduced-motion: reduce) {
        .pq-pack-top,
        .pq-pack-rail-layer,
        .pq-pack-fly,
        .pq-pack-arcs,
        .pq-popover {
            transition: none !important;
        }
    }

    @media print {
        .pq-pack-scene .pq-pack-top { transform: translate(0px, 0px) !important; }
        .pq-pack-scene .pq-pack-rail-layer,
        .pq-pack-scene .pq-pack-arcs,
        .pq-pack-scene .pq-pack-fly {
            opacity: 1 !important;
            transform: translate(0px, 0px) scale(1) !important;
        }
    }

    /* ===== Reveal-at=1 Bottleneck Callout (Slide #11, no border-left) ===== */
    .pq-verdict {
        margin-top: 20px;
        padding: 16px 24px;
        border-radius: 12px;
        border: 1px solid color-mix(in oklab, oklch(0.735 0.165 18) 55%, oklch(0.32 0.018 281.44));
        background:
            linear-gradient(90deg, oklch(0.255 0.062 18 / 0.82) 0%, oklch(0.18 0.018 281.44 / 0.92) 72%);
        color: oklch(0.96 0.008 281.44);
        font-size: 31px;
        font-weight: 700;
        line-height: 1.4;
        box-shadow: 0 12px 30px oklch(0.05 0.01 281.44 / 0.35);
    }

    .pq-verdict p {
        margin: 0 !important;
        display: flex;
        align-items: center;
        gap: 14px;
        flex-wrap: wrap;
    }

    .pq-verdict-pill {
        display: inline-flex;
        align-items: center;
        padding: 3px 14px;
        border-radius: 999px;
        font-size: 22px;
        font-weight: 700;
        color: oklch(0.98 0.01 18);
        background: oklch(0.55 0.18 18);
        letter-spacing: 0.04em;
    }

    /* ===== Keyframe Animations (Opt-in via prefers-reduced-motion: no-preference) ===== */
    @media (prefers-reduced-motion: no-preference) {
        .pq-dash-flow {
            animation: pq-dash-move 1.1s linear infinite;
        }

        /* --- Slide 9: Snappy Sort (3.4s loop, smooth deceleration through arc apex without stopping) --- */
        .pq-sort-s1 { animation: pq-step-hi-1 3.4s ease-out infinite; }
        .pq-sort-s2 { animation: pq-step-hi-2 3.4s ease-out infinite; }
        .pq-sort-s3 { animation: pq-step-hi-3 3.4s ease-out infinite; }
        .pq-sort-bracket { animation: pq-sort-bracket-anim 3.4s ease-out infinite; }
        .pq-sort-sweep { animation: pq-sort-sweep-anim 3.4s linear infinite; }
        .pq-sort-pop-cue { animation: pq-sort-pop-cue-anim 3.4s ease-out infinite; }
        .pq-sort-done-label { animation: pq-sort-done-anim 3.4s ease-out infinite; }
        .pq-sort-t0 { animation: pq-sort-t0-anim 3.4s linear infinite; }
        .pq-sort-t1 { animation: pq-sort-t1-anim 3.4s linear infinite; }
        .pq-sort-t2 { animation: pq-sort-t2-anim 3.4s linear infinite; }
        .pq-sort-t3 { animation: pq-sort-t3-anim 3.4s linear infinite; }
        .pq-sort-t4 { animation: pq-sort-t4-anim 3.4s linear infinite; }
        .pq-sort-t5 { animation: pq-sort-t5-anim 3.4s linear infinite; }

        /* --- Slide 10: Linear Scan + splice (4.5s loop, longer hold on extracted state) --- */
        .pq-scan-s1 { animation: pq-scan-s1-anim 4.5s ease-out infinite; }
        .pq-scan-s2 { animation: pq-scan-s2-anim 4.5s ease-out infinite; }
        .pq-scan-s3 { animation: pq-scan-s3-anim 4.5s ease-out infinite; }
        .pq-scan-cursor { animation: pq-scan-cursor-anim 4.5s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .pq-scan-minptr { animation: pq-scan-minptr-anim 4.5s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .pq-scan-t3 { animation: pq-scan-t3-anim 4.5s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .pq-scan-t4 { animation: pq-scan-shift-anim 4.5s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .pq-scan-t5 { animation: pq-scan-shift-anim 4.5s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .pq-scan-shift-hint { animation: pq-scan-splice-show 4.5s ease-out infinite; }
        .pq-scan-out-cue { animation: pq-scan-splice-show 4.5s ease-out infinite; }
        .pq-scan-done-label { animation: pq-scan-done-anim 4.5s ease-out infinite; }
        .pq-scan-min-tag { animation: pq-scan-tag-anim 4.5s ease-out infinite; }

        /* --- Slide 11: Binary Heap Push & Pop (4.8s loop) --- */
        .pq-push-toast1 { animation: pq-push-toast1-anim 4.8s ease-out infinite; }
        .pq-push-toast2 { animation: pq-push-toast2-anim 4.8s ease-out infinite; }
        .pq-push-n2 { animation: pq-push-n2-anim 4.8s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .pq-push-n8 { animation: pq-push-n8-anim 4.8s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .pq-push-n5 { animation: pq-push-n5-anim 4.8s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .pq-push-e37 { animation: pq-push-e37-anim 4.8s ease-out infinite; }
        .pq-push-e13 { animation: pq-push-e13-anim 4.8s ease-out infinite; }
        .pq-push-v37 { animation: pq-push-v37-anim 4.8s ease-out infinite; }
        .pq-push-v13 { animation: pq-push-v13-anim 4.8s ease-out infinite; }

        .pq-pop-toast1 { animation: pq-pop-toast1-anim 4.8s ease-out infinite; }
        .pq-pop-toast2 { animation: pq-pop-toast2-anim 4.8s ease-out infinite; }
        .pq-pop-n3 { animation: pq-pop-n3-anim 4.8s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .pq-pop-n14 { animation: pq-pop-n14-anim 4.8s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .pq-pop-n5 { animation: pq-pop-n5-anim 4.8s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .pq-pop-n9 { animation: pq-pop-n9-anim 4.8s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .pq-pop-e37 { animation: pq-pop-e37-anim 4.8s ease-out infinite; }
        .pq-pop-e13 { animation: pq-pop-e13-anim 4.8s ease-out infinite; }
        .pq-pop-e36 { animation: pq-pop-e36-anim 4.8s ease-out infinite; }
        .pq-pop-v13 { animation: pq-pop-v13-anim 4.8s ease-out infinite; }
        .pq-pop-v36 { animation: pq-pop-v36-anim 4.8s ease-out infinite; }
    }

    @keyframes pq-dash-move {
        to { stroke-dashoffset: -24; }
    }

    /* === Slide 9 Keyframes (snappy 3.4s loop) === */
    @keyframes pq-step-hi-1 {
        0%, 11% { border-color: var(--pq-accent); background: var(--pq-accent-soft); color: var(--pq-text); }
        14%, 95% { border-color: var(--pq-border); background: var(--pq-surface); color: var(--pq-muted); }
        100% { border-color: var(--pq-accent); background: var(--pq-accent-soft); color: var(--pq-text); }
    }
    @keyframes pq-step-hi-2 {
        0%, 11%, 40%, 100% { border-color: var(--pq-border); background: var(--pq-surface); color: var(--pq-muted); }
        14%, 36% { border-color: var(--pq-amber); background: var(--pq-amber-soft); color: var(--pq-amber); }
    }
    @keyframes pq-step-hi-3 {
        0%, 38%, 94%, 100% { border-color: var(--pq-border); background: var(--pq-surface); color: var(--pq-muted); }
        42%, 88% { border-color: var(--pq-cyan); background: var(--pq-cyan-soft); color: var(--pq-cyan); }
    }
    @keyframes pq-sort-bracket-anim {
        0%, 10%, 42%, 100% { opacity: 0.22; }
        14%, 36% { opacity: 1; }
    }
    @keyframes pq-sort-sweep-anim {
        0%, 11% { transform: translateX(0px); opacity: 0; }
        14% { opacity: 1; }
        32% { transform: translateX(1320px); opacity: 1; }
        35%, 100% { transform: translateX(1320px); opacity: 0; }
    }
    @keyframes pq-sort-pop-cue-anim {
        0%, 36%, 94%, 100% { opacity: 0.25; }
        40%, 88% { opacity: 1; }
    }
    @keyframes pq-sort-done-anim {
        0%, 48%, 93%, 100% { opacity: 0; }
        53%, 88% { opacity: 1; }
    }
    /* Tile 0 (27): slot 0 -> slot 1 (+176), continuous glide with gentle apex deceleration */
    @keyframes pq-sort-t0-anim {
        0%, 13% { transform: translate(0px, 0px); opacity: 1; animation-timing-function: cubic-bezier(0.22, 0.55, 0.48, 0.82); }
        22% { transform: translate(88px, -30px); opacity: 1; animation-timing-function: cubic-bezier(0.52, 0.18, 0.22, 1); }
        31%, 88% { transform: translate(176px, 0px); opacity: 1; }
        93% { transform: translate(176px, 0px); opacity: 0; }
        95% { transform: translate(0px, 0px); opacity: 0; }
        100% { transform: translate(0px, 0px); opacity: 1; }
    }
    /* Tile 1 (14): slot 1 -> slot 3 (+352), continuous glide */
    @keyframes pq-sort-t1-anim {
        0%, 13% { transform: translate(0px, 0px); opacity: 1; animation-timing-function: cubic-bezier(0.22, 0.55, 0.48, 0.82); }
        22% { transform: translate(176px, -32px); opacity: 1; animation-timing-function: cubic-bezier(0.52, 0.18, 0.22, 1); }
        31%, 88% { transform: translate(352px, 0px); opacity: 1; }
        93% { transform: translate(352px, 0px); opacity: 0; }
        95% { transform: translate(0px, 0px); opacity: 0; }
        100% { transform: translate(0px, 0px); opacity: 1; }
    }
    /* Tile 2 (42): slot 2 -> slot 0 (-352), continuous glide */
    @keyframes pq-sort-t2-anim {
        0%, 13% { transform: translate(0px, 0px); opacity: 1; animation-timing-function: cubic-bezier(0.22, 0.55, 0.48, 0.82); }
        22% { transform: translate(-176px, 32px); opacity: 1; animation-timing-function: cubic-bezier(0.52, 0.18, 0.22, 1); }
        31%, 88% { transform: translate(-352px, 0px); opacity: 1; }
        93% { transform: translate(-352px, 0px); opacity: 0; }
        95% { transform: translate(0px, 0px); opacity: 0; }
        100% { transform: translate(0px, 0px); opacity: 1; }
    }
    /* Tile 3 (3, MIN): slot 3 -> slot 5 (+352) -> snappy pop to output (+692) */
    @keyframes pq-sort-t3-anim {
        0%, 13% { transform: translate(0px, 0px); opacity: 1; animation-timing-function: cubic-bezier(0.22, 0.55, 0.48, 0.82); }
        22% { transform: translate(176px, -32px); opacity: 1; animation-timing-function: cubic-bezier(0.52, 0.18, 0.22, 1); }
        31%, 40% { transform: translate(352px, 0px); opacity: 1; animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
        51%, 88% { transform: translate(692px, 0px); opacity: 1; }
        93% { transform: translate(692px, 0px); opacity: 0; }
        95% { transform: translate(0px, 0px); opacity: 0; }
        100% { transform: translate(0px, 0px); opacity: 1; }
    }
    /* Tile 4 (19): slot 4 -> slot 2 (-352), continuous glide */
    @keyframes pq-sort-t4-anim {
        0%, 13% { transform: translate(0px, 0px); opacity: 1; animation-timing-function: cubic-bezier(0.22, 0.55, 0.48, 0.82); }
        22% { transform: translate(-176px, 32px); opacity: 1; animation-timing-function: cubic-bezier(0.52, 0.18, 0.22, 1); }
        31%, 88% { transform: translate(-352px, 0px); opacity: 1; }
        93% { transform: translate(-352px, 0px); opacity: 0; }
        95% { transform: translate(0px, 0px); opacity: 0; }
        100% { transform: translate(0px, 0px); opacity: 1; }
    }
    /* Tile 5 (8): slot 5 -> slot 4 (-176), continuous glide */
    @keyframes pq-sort-t5-anim {
        0%, 13% { transform: translate(0px, 0px); opacity: 1; animation-timing-function: cubic-bezier(0.22, 0.55, 0.48, 0.82); }
        22% { transform: translate(-88px, 30px); opacity: 1; animation-timing-function: cubic-bezier(0.52, 0.18, 0.22, 1); }
        31%, 88% { transform: translate(-176px, 0px); opacity: 1; }
        93% { transform: translate(-176px, 0px); opacity: 0; }
        95% { transform: translate(0px, 0px); opacity: 0; }
        100% { transform: translate(0px, 0px); opacity: 1; }
    }

    /* === Slide 10 Keyframes (4.5s loop, ~0.72s hold after extraction) === */
    @keyframes pq-scan-s1-anim {
        0%, 10% { border-color: var(--pq-emerald); background: var(--pq-emerald-soft); color: var(--pq-emerald); }
        13%, 96% { border-color: var(--pq-border); background: var(--pq-surface); color: var(--pq-muted); }
        100% { border-color: var(--pq-emerald); background: var(--pq-emerald-soft); color: var(--pq-emerald); }
    }
    @keyframes pq-scan-s2-anim {
        0%, 10%, 62%, 100% { border-color: var(--pq-border); background: var(--pq-surface); color: var(--pq-muted); }
        13%, 59% { border-color: var(--pq-amber); background: var(--pq-amber-soft); color: var(--pq-amber); }
    }
    @keyframes pq-scan-s3-anim {
        0%, 60%, 95%, 100% { border-color: var(--pq-border); background: var(--pq-surface); color: var(--pq-muted); }
        63%, 93% { border-color: var(--pq-cyan); background: var(--pq-cyan-soft); color: var(--pq-cyan); }
    }
    /* Scan head sweeps [1] (0) -> [2] (+176) -> [3] (+352) -> [4] (+528) -> [5] (+704) */
    @keyframes pq-scan-cursor-anim {
        0%, 9% { transform: translate(0px, 0px); opacity: 0; }
        12%, 19% { transform: translate(0px, 0px); opacity: 1; }
        23%, 29% { transform: translate(176px, 0px); opacity: 1; }
        33%, 41% { transform: translate(352px, 0px); opacity: 1; }
        45%, 50% { transform: translate(528px, 0px); opacity: 1; }
        54%, 59% { transform: translate(704px, 0px); opacity: 1; }
        62%, 100% { transform: translate(704px, 0px); opacity: 0; }
    }
    /* min_index pointer: [0] (0) -> [1] (+176) -> [3] (+528) */
    @keyframes pq-scan-minptr-anim {
        0%, 14% { transform: translate(0px, 0px); opacity: 1; }
        19%, 34% { transform: translate(176px, 0px); opacity: 1; }
        39%, 93% { transform: translate(528px, 0px); opacity: 1; }
        96% { transform: translate(528px, 0px); opacity: 0; }
        97% { transform: translate(0px, 0px); opacity: 0; }
        100% { transform: translate(0px, 0px); opacity: 1; }
    }
    /* Tile [3] = 3 extracted to output (+692) via splice, held 77%..93% */
    @keyframes pq-scan-t3-anim {
        0%, 61% { transform: translate(0px, 0px); opacity: 1; }
        68% { transform: translate(0px, -110px); opacity: 1; }
        77%, 93% { transform: translate(692px, 0px); opacity: 1; }
        96% { transform: translate(692px, 0px); opacity: 0; }
        97% { transform: translate(0px, 0px); opacity: 0; }
        100% { transform: translate(0px, 0px); opacity: 1; }
    }
    /* Tiles [4], [5] shift left by 176px when splice removes [3], held 77%..93% */
    @keyframes pq-scan-shift-anim {
        0%, 67% { transform: translate(0px, 0px); opacity: 1; }
        77%, 93% { transform: translate(-176px, 0px); opacity: 1; }
        96% { transform: translate(-176px, 0px); opacity: 0; }
        97% { transform: translate(0px, 0px); opacity: 0; }
        100% { transform: translate(0px, 0px); opacity: 1; }
    }
    @keyframes pq-scan-splice-show {
        0%, 60%, 96%, 100% { opacity: 0; }
        65%, 93% { opacity: 1; }
    }
    @keyframes pq-scan-done-anim {
        0%, 73%, 96%, 100% { opacity: 0; }
        78%, 93% { opacity: 1; }
    }
    @keyframes pq-scan-tag-anim {
        0%, 35% { opacity: 0.2; }
        39%, 93% { opacity: 1; }
        96%, 100% { opacity: 0.2; }
    }

    /* === Slide 11 Keyframes: Binary Heap Push(2) (y: 78 -> 188 -> 298, dy = 110 per level) === */
    @keyframes pq-push-toast1-anim {
        0%, 21% { opacity: 1; transform: translate(0px, 0px); }
        25%, 94% { opacity: 0; transform: translate(0px, 6px); }
        98%, 100% { opacity: 1; transform: translate(0px, 0px); }
    }
    @keyframes pq-push-toast2-anim {
        0%, 21% { opacity: 0; transform: translate(-6px, 0px); }
        25%, 92% { opacity: 1; transform: translate(0px, 0px); }
        96%, 100% { opacity: 0; transform: translate(-6px, 0px); }
    }
    @keyframes pq-push-n2-anim {
        0% { transform: translate(0px, 32px) scale(0.65); opacity: 0; }
        12%, 31% { transform: translate(0px, 0px) scale(1); opacity: 1; }
        44%, 56% { transform: translate(-85px, -110px) scale(1); opacity: 1; }
        70%, 90% { transform: translate(-255px, -220px) scale(1); opacity: 1; }
        95% { transform: translate(-255px, -220px) scale(1); opacity: 0; }
        96% { transform: translate(0px, 32px) scale(0.65); opacity: 0; }
        100% { transform: translate(0px, 32px) scale(0.65); opacity: 0; }
    }
    @keyframes pq-push-n8-anim {
        0%, 31% { transform: translate(0px, 0px); opacity: 1; }
        44%, 90% { transform: translate(85px, 110px); opacity: 1; }
        95% { transform: translate(85px, 110px); opacity: 0; }
        96% { transform: translate(0px, 0px); opacity: 0; }
        100% { transform: translate(0px, 0px); opacity: 1; }
    }
    @keyframes pq-push-n5-anim {
        0%, 56% { transform: translate(0px, 0px); opacity: 1; }
        70%, 90% { transform: translate(170px, 110px); opacity: 1; }
        95% { transform: translate(170px, 110px); opacity: 0; }
        96% { transform: translate(0px, 0px); opacity: 0; }
        100% { transform: translate(0px, 0px); opacity: 1; }
    }
    @keyframes pq-push-e37-anim {
        0%, 7% { opacity: 0.2; stroke: var(--pq-border-strong); stroke-width: 3; }
        12%, 22% { opacity: 1; stroke: var(--pq-border-strong); stroke-width: 3; }
        25%, 33% { opacity: 1; stroke: var(--pq-rose); stroke-width: 5; }
        38%, 92% { opacity: 1; stroke: var(--pq-border-strong); stroke-width: 3; }
        96%, 100% { opacity: 0.2; stroke: var(--pq-border-strong); stroke-width: 3; }
    }
    @keyframes pq-push-e13-anim {
        0%, 43%, 62%, 100% { stroke: var(--pq-border-strong); stroke-width: 3; }
        46%, 57% { stroke: var(--pq-rose); stroke-width: 5; }
    }
    @keyframes pq-push-v37-anim {
        0%, 23%, 34%, 100% { opacity: 0; }
        25%, 31% { opacity: 1; }
    }
    @keyframes pq-push-v13-anim {
        0%, 44%, 58%, 100% { opacity: 0; }
        47%, 55% { opacity: 1; }
    }

    /* === Slide 11 Keyframes: Binary Heap Pop() === */
    @keyframes pq-pop-toast1-anim {
        0%, 31% { opacity: 1; transform: translate(0px, 0px); }
        35%, 94% { opacity: 0; transform: translate(-6px, 0px); }
        98%, 100% { opacity: 1; transform: translate(0px, 0px); }
    }
    @keyframes pq-pop-toast2-anim {
        0%, 31% { opacity: 0; transform: translate(0px, 6px); }
        35%, 92% { opacity: 1; transform: translate(0px, 0px); }
        96%, 100% { opacity: 0; transform: translate(0px, 6px); }
    }
    @keyframes pq-pop-n3-anim {
        0%, 8% { transform: translate(0px, 0px) scale(1); opacity: 1; }
        22%, 90% { transform: translate(270px, -18px) scale(0.84); opacity: 1; }
        95% { transform: translate(270px, -18px) scale(0.84); opacity: 0; }
        96% { transform: translate(0px, 0px) scale(1); opacity: 0; }
        100% { transform: translate(0px, 0px) scale(1); opacity: 1; }
    }
    @keyframes pq-pop-n14-anim {
        0%, 16% { transform: translate(0px, 0px); opacity: 1; }
        32%, 44% { transform: translate(-255px, -220px); opacity: 1; }
        56%, 68% { transform: translate(-85px, -110px); opacity: 1; }
        80%, 90% { transform: translate(-170px, 0px); opacity: 1; }
        95% { transform: translate(-170px, 0px); opacity: 0; }
        96% { transform: translate(0px, 0px); opacity: 0; }
        100% { transform: translate(0px, 0px); opacity: 1; }
    }
    @keyframes pq-pop-n5-anim {
        0%, 44% { transform: translate(0px, 0px); opacity: 1; }
        56%, 90% { transform: translate(-170px, -110px); opacity: 1; }
        95% { transform: translate(-170px, -110px); opacity: 0; }
        96% { transform: translate(0px, 0px); opacity: 0; }
        100% { transform: translate(0px, 0px); opacity: 1; }
    }
    @keyframes pq-pop-n9-anim {
        0%, 68% { transform: translate(0px, 0px); opacity: 1; }
        80%, 90% { transform: translate(85px, -110px); opacity: 1; }
        95% { transform: translate(85px, -110px); opacity: 0; }
        96% { transform: translate(0px, 0px); opacity: 0; }
        100% { transform: translate(0px, 0px); opacity: 1; }
    }
    @keyframes pq-pop-e37-anim {
        0%, 15% { opacity: 1; }
        22%, 92% { opacity: 0.14; }
        97%, 100% { opacity: 1; }
    }
    @keyframes pq-pop-e13-anim {
        0%, 31%, 50%, 100% { stroke: var(--pq-border-strong); stroke-width: 3; }
        34%, 45% { stroke: var(--pq-rose); stroke-width: 5; }
    }
    @keyframes pq-pop-e36-anim {
        0%, 56%, 74%, 100% { stroke: var(--pq-border-strong); stroke-width: 3; }
        59%, 69% { stroke: var(--pq-rose); stroke-width: 5; }
    }
    @keyframes pq-pop-v13-anim {
        0%, 32%, 46%, 100% { opacity: 0; }
        36%, 43% { opacity: 1; }
    }
    @keyframes pq-pop-v36-anim {
        0%, 57%, 70%, 100% { opacity: 0; }
        60%, 67% { opacity: 1; }
    }

    /* ===== Forced Colors Accessibility Fallback ===== */
    @media (forced-colors: active) {
        .x-embed,
        .pq-stage,
        .pq-subpanel,
        .pq-verdict,
        .pq-popover,
        .pq-toast {
            background: Canvas;
            background-image: none;
            color: CanvasText;
            border-color: CanvasText;
            box-shadow: none;
        }
        .pq-tile-box,
        .pq-node,
        .pq-arr-cell,
        .pq-formula-card,
        .pq-bench-inset-box,
        .pq-bench-inset-legend,
        .pq-bench-callout-box {
            fill: Canvas;
            stroke: CanvasText;
        }
        .pq-tile-box--min,
        .pq-node--accent,
        .pq-node--cyan,
        .pq-node--amber,
        .pq-edge-hi,
        .pq-bench-line {
            stroke: Highlight;
        }
        .pq-tile-val,
        .pq-node-val,
        .pq-idx,
        .pq-formula-title,
        .pq-formula-focus,
        .pq-bench-tick,
        .pq-bench-axis-title,
        .pq-bench-inset-title,
        .pq-bench-inset-tick,
        .pq-bench-callout-val {
            fill: CanvasText;
        }
    }
</style>
