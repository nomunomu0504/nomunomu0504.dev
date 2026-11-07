---
title: "spendctl: 支払う AI エージェントに「法人カードと経費規程」を持たせる"
description: "x402 や MPP で API に支払うエージェントが出てきたが、買い手側の予算は仕様の範囲外のまま。鍵も資金も持たず、予算・許可リスト・人の承認・レシートをサイドカーで強制する spendctl の設計と、CI で毎回 2 度走らせる 22 本のシナリオ。"
pubDate: 2026-11-08T19:00:00+09:00
tags: ["ai-agents", "payments", "x402", "typescript"]
draft: false
---

## 問題

HTTP 402 で課金する API が増え、エージェントが 1 リクエストごとに支払えるようになった。x402 と MPP（Stripe の Machine Payments Protocol）がその筋道だ。ただし買い手側の統制は置き去りになっている。x402 v2 の仕様は「クライアント側の予算管理」を明示的に範囲外とし、SDK のガードレールはエージェント自身のプロセスの中で動き、ウォレット事業者は自分が預かるウォレットしか見ない。公式クライアントが、価格を 10 倍にしたサーバーにそのまま支払った報告もある（[x402#3866](https://github.com/x402-foundation/x402/issues/3866)）。

プロンプトは支出制御にならない。「慎重に使って」と書いても、モデルは説得されれば払う。

## 作ったもの

spendctl は、エージェントの HTTP をいったん通すローカルのサイドカーだ。売り手が 402 を返したら、価格を読み、エージェントのポリシーに照らし、必要なら人に聞き、あなたのウォレットで 1 回だけ署名し、レシートを台帳に書く。

![spendctl.dev のトップページ](../../../assets/blog/spendctl-spend-policy-for-ai-agents/site-ja.webp "spendctl.dev。右は台帳の例で、支払いごとにレシートが 1 行残る")

- エージェントは鍵を持たない。頼むことはできるが、払うことはできない
- 非カストディアル。署名はあなたが動かすサイドカーの中で、Coinbase CDP のサーバーウォレットか自分の鍵で行う。spendctl が鍵や資金を預かることはない
- 拒否や保留の理由は、モデルが読める普通の文章で返す

<figure class="diagram" data-pagefind-ignore>
<svg viewBox="0 0 720 335" width="720" height="335" role="img" aria-label="spendctl sidecar between an agent and a paid API" xmlns="http://www.w3.org/2000/svg"><title>spendctl sidecar between an agent and a paid API</title><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--fg-3)"/></marker><marker id="ah-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--accent)"/></marker></defs><rect x="20" y="40" width="170" height="80" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="105.0" y="69" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">AI agent</text><text x="105.0" y="86" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">MCP · SDK · fetch</text><text x="105.0" y="101" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">holds no keys</text><path d="M190,80 L270,80" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><text x="230" y="66" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">request</text><rect x="270" y="30" width="200" height="110" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="370.0" y="67" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">spendctl sidecar</text><text x="370.0" y="84" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">on your machine</text><text x="370.0" y="99" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">reads 402 → checks policy</text><text x="370.0" y="113" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">signs once · your wallet</text><path d="M470,80 L560,80" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><text x="515" y="66" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">HTTP 402</text><rect x="560" y="40" width="140" height="80" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="630.0" y="62" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">paid API</text><text x="630.0" y="79" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">the seller</text><text x="630.0" y="94" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">x402 / MPP</text><text x="630.0" y="108" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">price · payTo</text><rect x="20" y="190" width="190" height="70" rx="3" fill="var(--bg)" stroke="var(--rule)" stroke-dasharray="4 3"/><text x="115.0" y="216" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">policy.yaml</text><text x="115.0" y="230" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">budgets · allowlist</text><text x="115.0" y="244" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">approval thresholds</text><path d="M190,225 L310,225 L310,140" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)" stroke-dasharray="4 3"/><rect x="270" y="230" width="200" height="70" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="370.0" y="254" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">ledger · SQLite</text><text x="370.0" y="271" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">one receipt per payment</text><text x="370.0" y="286" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">no headers, no bodies</text><path d="M370,140 L370,230" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><text x="400" y="190" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">receipt</text><rect x="560" y="190" width="140" height="70" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="630.0" y="214" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">a human</text><text x="630.0" y="231" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">approve / deny</text><text x="630.0" y="246" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">admin token</text><path d="M470,125 L560,205" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)" stroke-dasharray="4 3"/><text x="610" y="150" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">pending_approval</text><text x="20" y="322" text-anchor="start" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">fail-closed: an unknown agent, asset or scheme is denied, with a reason the model can read</text></svg>
<figcaption>エージェントと有料 API の間にサイドカーが入る。鍵と署名はサイドカーの中から出ない</figcaption>
</figure>

ポリシーは YAML 1 枚で書く。

```yaml
agents:
  researcher:
    budget: { perRequest: "0.05", daily: "1.00", monthly: "20.00" }
    onBudgetExceeded: approve        # 超えたら拒否ではなく人に聞く
    requireApprovalAbove: "0.50"
    allow: ["api.weather.dev", "*.search.dev/v1/*"]
    payTo:
      "api.weather.dev": ["0x2096…287C"]   # 受取先のすり替えを拒む
```

知らないエージェント、知らない資産、対応していないスキーム。どれも理由付きで拒否する。すべてフェイルクローズだ。

## 守らせること

ルールはそれぞれ、模擬の売り手・模擬のファシリテータ・サイドカーを本物の HTTP で立てたエンドツーエンドのシナリオになっていて、CI のたびに 2 回ずつ走る。いま 22 本。抜粋すると、

- 予算を超える支払いは決して署名されない。ちょうど上限までは通る
- 同時リクエストでも 1 件たりとも超過しない。予算は署名の前に SQLite の `BEGIN IMMEDIATE` で予約する
- 受取先が固定されたホストで別の受取先を名乗る 402 は拒む。価格が前回の数倍に跳ねたら人に回す
- 同じ `Idempotency-Key` のリトライは二重に払わない
- 決済に失敗した署名済みの支払いは黙って再送しない。そのホストへの支払いを止める
- エージェントは自分の支払いを承認できない。承認には管理トークンが要る
- 保留中の支払いを、不要になったエージェント自身が取り下げられる。遅れて来た承認は何も払わない

## つなぎ方

どの言語からでも使えるようにゲートウェイ URL を基本にした。サイドカーの URL に本来のリクエストを送り、ヘッダーで本当の宛先とエージェント名を伝える。応答には決定（settled / denied / pending_approval …）と金額がヘッダーで付く。

その上に薄いクライアントがある。TypeScript の `@spendctl/client`（`wrapFetch`、依存ゼロ）、Python の `spendctl-sdk`、そして MCP サーバー。Claude Code なら 1 行だ。

```sh
claude mcp add spendctl -e SPENDCTL_AGENT=researcher -- npx spendctl mcp
```

ログイン不要のサンドボックス `https://mcp.spendctl.dev/mcp` を MCP クライアントにつなぐと、鍵もチェーンもなしに、模擬の有料 API を相手に拒否と承認の流れを試せる。

## 決めたこと

- サイドカー本体はプロプライエタリ、クライアントとワイヤプロトコルは Apache-2.0 で公開（[miraistudio/spendctl-sdk](https://github.com/miraistudio/spendctl-sdk)）。プロトコルはヘッダー数個と小さな JSON なので、他の言語のクライアントは表を見れば書ける
- 支払いの経路は利用者のネットワークから出ない。開発中のコントロールプレーンが同期するのはポリシー・承認・台帳だけで、署名を中継することはない
- 台帳はヘッダーもボディも保存せず、クエリ文字列も落とす
- 支出額の何 % という料金は取らない

## 状態

v0.7.3。x402 v1 / v2（EVM の `exact`）は Base Sepolia で実決済まで確認した。MPP は 402 の解析・ポリシー・レシートまでで、実決済はこれから。Solana、`upto` スキーム、`HTTP_PROXY` モードでの HTTPS 傍受もまだだ。詳細は [spendctl.dev/docs](https://spendctl.dev/docs) に。
