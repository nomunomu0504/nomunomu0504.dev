---
title: "Cherimo: 大切な人の「小さなこと」を覚えておくアプリを、利用データから作り直した話"
description: "恋人や家族の好み・記念日・贈り物を人ごとに記録する個人用の AI メモアプリ。Expo と Supabase での構成と、「相手は 1 人」という初期設計を利用ログから見直して複数人対応に変えるまで。"
pubDate: 2026-11-08T17:00:00+09:00
tags: ["react-native", "expo", "supabase", "indie-dev"]
draft: false
---

## 作ったもの

相手の好きなもの、苦手なもの、記念日、贈ったものとその反応、会話の中でさりげなく言っていた欲しいもの、一緒に行った場所。忘れたくないのに忘れる「小さなこと」を、人ごとに整理しておくアプリ。保存した情報をもとに、AI がギフトやデートプラン、気遣いのメッセージを提案する。

2 人で使う共有型のカップルアプリではなく、自分ひとりで使う。相手を招待する機能はなく、記録が相手に通知されることも見えることもない。相手は恋人に限らず、家族でも子どもでも友人でもいい。

![Cherimo のアプリ画面 3 枚](../../../assets/blog/cherimo-remembering-the-small-things/screens-ja.webp "左から、ホーム / 記念日とリマインダー / AI アシスタント")

## 構成

Turborepo のモノレポで、Web とモバイルを一緒に持っている。

- `apps/web`。Next.js（App Router）、Vercel。マーケティングページとログイン後の全画面、API ルート
- `apps/mobile`。Expo SDK 58 / React Native 0.88。iOS と Android
- `packages/shared`。日英の i18n と zod のスキーマ

バックエンドは Supabase。Postgres に RLS を全テーブルで掛け、認証は Apple と Google、画像は Storage。AI は Claude を Vercel AI SDK 経由で呼び、月あたりの AI 利用回数は専用のカウンタを持たず、ログテーブルの当月件数を数える。記念日のリマインドは Vercel Cron で判定して、Web Push とモバイルのプッシュに流す。ホーム画面のウィジェットは iOS が `@bacons/apple-targets`、Android が `react-native-android-widget` で、選んだ記念日までの残り日数と経過日数を出す。

課金は Web が Stripe、モバイルが RevenueCat の二系統だが、権限の真実は `users.plan` の 1 列に寄せた。Stripe のテーブルや RevenueCat の購読状態を画面や API から直接見ない。どちらの経路で買っても、この 1 列が更新されれば同じ扱いになる。

<figure class="diagram" data-pagefind-ignore>
<svg viewBox="0 0 720 305" width="720" height="305" role="img" aria-label="Cherimo billing: one column decides the plan" xmlns="http://www.w3.org/2000/svg"><title>Cherimo billing: one column decides the plan</title><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--fg-3)"/></marker><marker id="ah-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--accent)"/></marker></defs><rect x="20" y="40" width="160" height="70" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="100.0" y="64" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">App Store</text><text x="100.0" y="81" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">Google Play</text><text x="100.0" y="96" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">in-app purchase</text><path d="M180,75 L240,75" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><rect x="240" y="40" width="150" height="70" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="315.0" y="72" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">RevenueCat</text><text x="315.0" y="88" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">webhook</text><rect x="20" y="170" width="160" height="70" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="100.0" y="202" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">Web checkout</text><text x="100.0" y="218" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">cherimo.app</text><path d="M180,205 L240,205" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><rect x="240" y="170" width="150" height="70" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="315.0" y="202" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">Stripe</text><text x="315.0" y="218" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">webhook</text><path d="M390,75 L450,130" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><path d="M390,205 L450,150" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><rect x="450" y="100" width="250" height="80" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="575.0" y="129" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">users.plan</text><text x="575.0" y="146" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">free · plus · pro</text><text x="575.0" y="161" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">the only value the UI reads</text><path d="M575,180 L575,215" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><rect x="420" y="215" width="280" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="560.0" y="238" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">Expo app · web · widgets · AI</text><text x="560.0" y="256" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">maxPartners · AI quota · RLS</text><text x="20" y="295" text-anchor="start" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">Stripe tables and RevenueCat state are never read directly by screens or APIs.</text></svg>
<figcaption>課金は 2 系統でも、権限の判定は users.plan の 1 列だけ</figcaption>
</figure>

開発と本番は Supabase のプロジェクトごと分け、環境変数は Infisical から Vercel に同期している。本番 DB への書き込みはエージェントのフックでブロックしていて、Claude Code が間違って本番に触れないようにした。

## 利用データが教えてくれたこと

リリースして数か月たった頃、本番のログを素直に眺めた。先に立てていた仮説は「入力が面倒で途中で離脱している」だった。外れていた。相手を登録し、好みまで入れる人の割合は高く、オンボーディングは機能していた。

離脱は登録した当日に起きていた。初日に全部入れて、二度と戻ってこない。そして記念日は 1 人あたり平均 1 件台、最大でも 2 件。無料枠の 10 件には誰も近づいていなかった。

理由はデータ構造にあった。相手を 1 人しか登録できないので、入るのは「誕生日」と「付き合った記念日」で打ち止め。通知は年に 1〜2 回。残りの 363 日、アプリから言うことが何もない。AI 機能は 11 個用意していたが、使われていたのは半分ほどだった。

結論は、作るべきは新しい AI 機能ではなく複数人対応だ、ということだった。

## 1.4.0 でやったこと

- `partners.user_id` の unique 制約を外し、1 ユーザーが複数の相手を持てるようにした
- 単一前提で壊れる箇所を洗い出して直した。アバターの更新が全員を上書きする、upsert が失敗する、`.single()` が複数行で落ちる、など
- 記録の保存先を「いま選んでいる相手」にした。記念日・好み・ギフト・メモ・AI の保存先が先頭の相手に固定されていて、2 人目以降の記録が作れない状態だった
- ホームとウィジェットを全員横断にして、登録したすべての人の記念日が近い順に並ぶようにした
- 保存した「好き」を週に一度そっと知らせる通知を日次の cron に足した。AI は使わない
- データのエクスポートが 1 人分しか出ていなかったので全員分に
- プランに `maxPartners` を足した（無料 3 人、Plus 10 人、Pro 無制限）

その前の 1.2.0 ではアクセシビリティを全面的に見直している。VoiceOver / TalkBack で全画面を操作できるようにし、アイコンだけのボタンにラベルを付け、ウィジェットは「◯◯まで あと◯日」と 1 文で読み上げるようにした。

## 学び

- 何を作るかは、ダッシュボードの平均値ではなく生ログの分布を見て決める。平均 1 件より「最大 2 件」が構造を教えてくれた
- 課金の権限は 1 列に寄せる。支払い経路が増えても判定の場所は増やさない
- Expo SDK の更新のような「見えない更新」は、見える変更と混ぜずに単独の patch で出す（1.4.5）。実機確認が通った状態をそのまま出せる

![cherimo.app のトップページ](../../../assets/blog/cherimo-remembering-the-small-things/site-ja.webp "cherimo.app。Web 版もここから")

Cherimo は iPhone、Android、Web で使える。[cherimo.app](https://cherimo.app)
