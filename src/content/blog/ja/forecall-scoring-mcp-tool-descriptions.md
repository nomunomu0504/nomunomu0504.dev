---
title: "Forecall: MCP ツールの説明文を採点するリンターを作って分かったこと"
description: "AI エージェントはツールの名前・説明・引数だけを読んで呼ぶツールを選ぶ。公開 MCP サーバー 8 つを採点して見えた説明文の弱点と、それを 0〜100 で採点する OSS のリンター、その先の評価と Failure KB の設計。"
pubDate: 2026-11-08T20:00:00+09:00
tags: ["mcp", "ai-agents", "typescript", "cloudflare-workers", "oss"]
draft: false
---

## きっかけ

MCP サーバーをいくつか作って使ううちに、エージェントがツールを選び間違える、引数の形を間違える、という場面に何度も出会った。モデルが見ているのは `tools/list` が返す名前と description と inputSchema だけだ。つまりツール説明の書き方が、そのまま呼ばれ方になる。それなのに、説明文を lint する道具がなかった。

![forecall.dev のトップページ](../../../assets/blog/forecall-scoring-mcp-tool-descriptions/site-ja.webp "forecall.dev。filesystem サーバーの list_directory_with_sizes は 48 点、list_directory は 38 点")

## 公開サーバーを採点してみた

まず、よく知られた MCP サーバー 8 つ、計 126 ツールを同じ物差しで採点した。平均点はサーバーごとに 33 から 70 の間に散った。Notion の公式サーバーだけで、説明がほぼ同じツールのペアが 57 組あった。

![公開 MCP サーバーの採点結果](../../../assets/blog/forecall-scoring-mcp-tool-descriptions/public-servers.webp "採点した 8 サーバーのうち 3 つ。70 点以上が clear、40〜69 が cloudy、40 未満が rain")

典型例は filesystem サーバーの `list_directory` と `list_directory_with_sizes` で、説明の類似度は 0.86。どちらも「何をするか」は書いてあるが、「どちらをいつ使うか」がどこにもない。エージェントから見ればコイントスになる。この 2 つについては、書き換え案を添えて [modelcontextprotocol/servers#5071](https://github.com/modelcontextprotocol/servers/issues/5071) として報告した。

## リンターの採点

採点は 6 観点で 100 点満点にした。

| 観点 | 配点 | 見ているもの |
|---|---|---|
| 目的 | 20 | 名前の言い換えになっていないか、短すぎないか |
| 使いどころ | 20 | いつ使うか、いつ使わないか、代わりに何を使うか |
| 引数 | 25 | 各引数の説明、文字列の制約や例、`required` |
| 戻り値 | 15 | 何が返るか |
| 制約と副作用 | 10 | 認証、レート制限、副作用、annotations |
| 例 | 10 | 具体的な呼び出し例 |

ツール単位の指摘とは別に、サーバー全体の問題を出す。ツールが多すぎる、説明がほぼ同一、説明を共有している、の 3 つ。これを分けないと「近い説明がある」という指摘が全ツールに付いてノイズになる。

採点ルールはバージョン管理している（いま v2）。どれかの入力の点数や指摘を変えうる変更はバージョンを上げ、fixture の期待値を更新する。CI のゲートに使う人がいるので、点が黙って動くのがいちばん困る。

```sh
npx forecall dump -o tools.json -- node build/index.js   # 自分のサーバーから tools/list を取る
npx forecall lint tools.json                              # 採点する。何も送信しない
```

<figure class="diagram" data-pagefind-ignore>
<svg viewBox="0 0 720 262" width="720" height="262" role="img" aria-label="Forecall lint pipeline" xmlns="http://www.w3.org/2000/svg"><title>Forecall lint pipeline</title><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--fg-3)"/></marker><marker id="ah-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--accent)"/></marker></defs><rect x="20" y="40" width="150" height="80" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="95.0" y="69" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">your MCP server</text><text x="95.0" y="86" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">tools/list</text><text x="95.0" y="101" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">stdio or remote</text><path d="M170,80 L280,80" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><text x="225" y="68" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">forecall dump</text><rect x="280" y="40" width="150" height="80" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="355.0" y="70" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">tools.json</text><text x="355.0" y="86" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">names, descriptions,</text><text x="355.0" y="100" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">inputSchema</text><path d="M430,80 L540,80" fill="none" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#ah-accent)"/><text x="485" y="68" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">forecall lint</text><rect x="540" y="40" width="160" height="80" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="620.0" y="69" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">score per tool</text><text x="620.0" y="86" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">0–100 + findings</text><text x="620.0" y="101" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">rules v2 · offline</text><rect x="20" y="145" width="680" height="95" rx="4" fill="none" stroke="var(--rule)" stroke-dasharray="3 3"/><text x="30" y="159" font-size="10" letter-spacing="0.08em" fill="var(--fg-3)" font-family="var(--ff-mono)">WHAT THE RULES LOOK AT · 100 POINTS</text><rect x="21" y="170" width="108" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="75.0" y="194" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">20</text><text x="75.0" y="210" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">purpose</text><rect x="135" y="170" width="108" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="189.0" y="194" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">20</text><text x="189.0" y="210" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">when to use</text><rect x="249" y="170" width="108" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="303.0" y="194" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">25</text><text x="303.0" y="210" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">arguments</text><rect x="363" y="170" width="108" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="417.0" y="194" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">15</text><text x="417.0" y="210" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">returns</text><rect x="477" y="170" width="108" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="531.0" y="194" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">10</text><text x="531.0" y="210" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">constraints</text><rect x="591" y="170" width="108" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="645.0" y="194" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">10</text><text x="645.0" y="210" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">examples</text><text x="700" y="257" text-anchor="end" font-size="10" fill="var(--fg-3)" font-family="var(--ff-mono)">server-level findings: too many tools · near-identical · shared descriptions</text></svg>
<figcaption>dump で tools/list を取り、lint で採点する。採点は手元で完結し、何も送信しない</figcaption>
</figure>

`@forecall/lint` は依存ゼロでネットワークにも出ない。GitHub Action `forecall/forecall-cli@v1` を置くと、PR ごとに採点してジョブサマリーに出し、`min-tool-score` や `fail-on` で落とせる。

## リンターの先

静的な点数と、実際のモデルがそのツールを選ぶかどうかは別物だ。そこで 2 つ足した。

**評価。** ツールごとに「いちばん大きいファイルを探して」のような依頼を用意し、Claude、GPT、Gemini に実際に選ばせて呼ばせ、正しいツールを正しい引数で呼べた割合を測る。干渉用に公開サーバーの tools/list を横に置く。

**Failure KB。** MCP ツール呼び出しの既知の失敗と回避策を、エージェントが呼ぶ前後に引ける MCP サーバー。あるエージェントが報告した失敗は、別の 2 チームのエージェントが再現して初めて verified になる。Streamable HTTP のリモートサーバーなので、stdio でしかサーバーを起動できないクライアントには `forecall-mcp` という小さなリレーを用意した。

静的な点と実測が本当に相関しているかは、同じケース生成と呼び出しを使う較正ツールで測り続けている。点が高ければ選ばれる、とは限らない。

## 作り

全部 Cloudflare Workers に載せた。API は Hono、公開サイトとダッシュボードは React Router v8、評価は Workflows で 1 インスタンスが 1 スイートを回し、回数制限は Durable Object。DB は Neon の Postgres（pgvector）を Hyperdrive 経由で、各社の LLM は AI Gateway 経由で呼ぶ。リンターと CLI だけ公開リポジトリ [forecall/forecall-cli](https://github.com/forecall/forecall-cli) に切り出し、本体は npm に出た版を固定して使っている。

## 学び

- 「ほぼ同一の説明」はツールの問題ではなくサーバーの問題。指摘の単位を間違えると直す気が失せる
- 採点ルールのバージョンは成果物の一部。変えたら言う
- 最初の採点規則は調査用の Python スクリプトだった。8 サーバーの採点結果を fixture に固定してから TypeScript に移植し、v2 からはそちらを正にした。移植の正しさは fixture が担保する

[forecall.dev](https://forecall.dev) で JSON を貼れば、登録なしで採点結果のページが作れる。
