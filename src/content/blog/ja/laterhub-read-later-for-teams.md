---
title: "LaterHub: 「あとで読む」をチームのナレッジにするために作ったもの"
description: "個人の read-later は読まれずに終わる。保存したリンクをグループで共有し、AI 要約と意味検索で引き直せる LaterHub を、Next.js・Expo・WXT と Supabase（pgvector）で作った構成と、認可やデータの扱いで決めたこと。"
pubDate: 2026-11-08T18:00:00+09:00
tags: ["nextjs", "supabase", "react-native", "ai"]
draft: false
---

## 問題

Slack に貼った記事は流れていく。Pocket に入れた記事は開かれない。チームで調べものをしていると「あの記事、誰か読んだ？」「前に見た資料、どこだっけ」が毎週起きる。個人の「あとで読む」は、保存した瞬間に役目を終えている。

LaterHub は、保存したリンクを個人のものからチームの共有物にして、読まれたかが見え、後から引き直せるようにするサービスだ。

## できること

![laterhub.app のトップページ](../../../assets/blog/laterhub-read-later-for-teams/site-ja.webp "laterhub.app。Web、Chrome 拡張、iOS / Android から同じライブラリに保存する")

- **保存**。Web、Chrome 拡張、iOS / Android アプリ、OS の共有シートから。「後で読む」と「後で見る」に分け、未確認・確認中・完了といったステータスを持つ
- **共有**。プロジェクトや勉強会の単位でグループを作り、同じアイテムに対してメンバーごとの確認状況が見える。コメントとリアクション、共有やコメントのリアルタイム通知
- **要約**。保存した瞬間に、短い要約・要点・タグ候補を AI が作る。開く前に取捨選択できる
- **検索**。「たしか AI エージェントの記事……」のような曖昧な記憶からでも、キーワードと意味の両方で引ける

![LaterHub のアプリ画面 3 枚](../../../assets/blog/laterhub-read-later-for-teams/screens-ja.webp "左から、ライブラリ / 保存直後に作られる AI 要約 / チームのコメント")

## 構成

Bun workspaces のモノレポにした。

| 場所 | 中身 |
|---|---|
| `apps/web` | Next.js（App Router）。Serwist で PWA |
| `apps/extension` | WXT のブラウザ拡張 |
| `apps/mobile` | Expo（React Native） |
| `packages/db` | Drizzle ORM のスキーマとマイグレーション |
| `packages/shared` | プランの上限、URL 正規化、AI のプロンプトと出力スキーマ |

バックエンドは Supabase。Postgres に pgvector を足し、全テーブルに RLS。Supabase Branching で Git の `main` / `develop` をそのまま本番 / プレビューの DB に対応させている。要約は Vercel AI SDK から Claude Haiku を呼び、埋め込みは OpenAI の `text-embedding-3-small`。保存後のメタデータ取得、要約、埋め込みの連鎖は Vercel Workflow に載せ、途中で落ちても続きから再開できるようにした。シークレットは Infisical に寄せて Vercel に同期している。

<figure class="diagram" data-pagefind-ignore>
<svg viewBox="0 0 720 352" width="720" height="352" role="img" aria-label="LaterHub architecture" xmlns="http://www.w3.org/2000/svg"><title>LaterHub architecture</title><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--fg-3)"/></marker><marker id="ah-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--accent)"/></marker></defs><rect x="20" y="20" width="680" height="95" rx="4" fill="none" stroke="var(--rule)" stroke-dasharray="3 3"/><text x="30" y="34" font-size="10" letter-spacing="0.08em" fill="var(--fg-3)" font-family="var(--ff-mono)">CLIENTS · ONE SHARED PACKAGE</text><rect x="35" y="45" width="150" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="110.0" y="68" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">apps/web</text><text x="110.0" y="86" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">Next.js · PWA</text><rect x="200" y="45" width="150" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="275.0" y="68" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">apps/extension</text><text x="275.0" y="86" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">WXT</text><rect x="365" y="45" width="150" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="440.0" y="68" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">apps/mobile</text><text x="440.0" y="86" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">Expo</text><rect x="530" y="45" width="155" height="55" rx="3" fill="var(--bg)" stroke="var(--rule)" stroke-dasharray="4 3"/><text x="607.5" y="63" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">packages/shared</text><text x="607.5" y="78" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">URL rules · limits</text><text x="607.5" y="92" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">AI schemas</text><path d="M110,115 L110,160" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><path d="M275,115 L275,160" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><path d="M440,115 L440,160" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><rect x="35" y="160" width="480" height="70" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="275.0" y="191" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">Supabase · Postgres + pgvector</text><text x="275.0" y="208" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">RLS everywhere · Branching: main → prod, develop → preview</text><path d="M515,195 L560,195" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><text x="538" y="183" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">save</text><rect x="560" y="160" width="140" height="70" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="630.0" y="186" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">Vercel Workflow</text><text x="630.0" y="200" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">fetch metadata</text><text x="630.0" y="214" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">survives a crash</text><path d="M630,230 L630,265" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><rect x="445" y="265" width="255" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="572.5" y="288" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">summarise · Claude Haiku</text><text x="572.5" y="306" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">embed · text-embedding-3-small</text><path d="M445,292 L250,292 L250,230" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><text x="347" y="282" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">summary · tags · vector</text><text x="35" y="342" text-anchor="start" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">Server Actions carry app authorisation; RLS guards supabase-js and the Data API.</text></svg>
<figcaption>3 つのクライアントが packages/shared の同じルールを通って Supabase に書く。保存後の連鎖は Vercel Workflow が回す</figcaption>
</figure>

## 決めたこと

**認可を二重に持つ。** サーバー側の Drizzle は postgres ロールで接続するので RLS を素通りする。だからアプリの認可は Server Actions の中に書き、RLS は supabase-js や Data API 経由のアクセスを守る層として置いた。どちらか一方に頼ると、もう一方の経路が抜け穴になる。

**URL は保存前に正規化する。** 同じ記事が UTM パラメータ違いで 2 件になるのは、チーム共有では致命的だ。正規化のルールは `packages/shared` に置き、Web も拡張もモバイルも同じ関数を通す。

**AI の出力はスキーマで縛る。** 要約・要点・タグは zod のスキーマで構造化出力として受け、壊れていればリトライする。自由文で受けて正規表現で切り出す、はやめた。

**プランの上限は 1 か所。** 無料と Pro の保存件数やグループ数の上限も `packages/shared` にあり、3 つのクライアントが同じ値を読む。

## 後回しにしたこと

- 「後で読む」と「後で見る」の種別は、いまは保存時に手で選ぶ。YouTube や Vimeo の URL なら「後で見る」、本文が抽出できるページなら「後で読む」、PDF は「後で読む」を初期値に、という自動判定は仕様にあるが後回しにした
- 保存範囲は「自分のみ」「特定グループ」「所属組織全体」の 3 つから始めた。公開リンクを知っている人への共有は仕様上の候補のまま
- 同じ共有アイテムでも、確認状況はメンバーごとに別に持つ。ここだけは最初から外さなかった。「誰が読んだか」が見えないと、チームで共有する意味がなくなる

## 今

オープンベータで、全機能を無料で使える。Pocket の代わりを探していて、チームで共有・ナレッジ化までしたい人に向けて作っている。[laterhub.app](https://laterhub.app)
