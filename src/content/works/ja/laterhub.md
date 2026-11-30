---
title: "LaterHub"
description: "後で読む・後で見るを、チームのナレッジに。記事・動画・資料を保存し、AI 要約と曖昧検索で共有する AI ブックマークサービス。"
date: 2026-07-15
type: "saas"
kind: "AI · TEAMS"
status: "OPEN BETA"
active: true
role: "設計・実装・運用"
stack: ["Next.js", "React Native", "Expo", "WXT", "Supabase", "pgvector", "Claude"]
links:
  website: "https://laterhub.app"
  appStore: "https://apps.apple.com/app/id6781946514"
  playStore: "https://play.google.com/store/apps/details?id=app.laterhub.mobile"
  other:
    - label: "Chrome Web Store"
      url: "https://chromewebstore.google.com/detail/laterhub/lgipnibklcpnafekgdpldihbjhodjgmk"
cover: "../../../assets/works/laterhub/og-ja.webp"
coverAlt: "LaterHubの OGP 画像"
screenshots:
  - src: "../../../assets/works/laterhub/hero-ja.webp"
    alt: "laterhub.app のトップページ"
  - src: "../../../assets/works/laterhub/screens-ja.webp"
    alt: "ライブラリ、AI 要約、チームのコメントの 3 画面"
featured: false
order: 8
relatedPost: "laterhub-read-later-for-teams"
---

## 概要

個人の「あとで読む」はたいてい読まれずに終わる。LaterHub は保存したリンクをチームの共有物にして、AI の要約と曖昧検索で後から引けるようにする。Web・Chrome 拡張・iOS・Android のどこから保存しても同じアカウントに同期される。現在オープンベータで、無料プランで全機能を試せる。

## できること

- **分けて保存**。記事・動画・資料を「後で読む」「後で見る」に分けてワンアクションで保存。ブラウザ拡張、モバイルアプリ、OS の共有シートから
- **AI 要約・要点・タグ候補**。保存した瞬間に生成され、開く前に中身が分かる
- **曖昧検索**。「たしか AI エージェントの記事…」のような記憶からでも、意味で探して見つかる
- **グループ共有**。プロジェクトや勉強会の単位で共有し、誰がどれを確認したかが見える。コメントとリアクション、共有の通知

## 技術的なポイント

- Web は Next.js（App Router）で Vercel に、iOS / Android は React Native（Expo）、ブラウザ拡張は WXT。バックエンドは Supabase（Postgres・Auth・RLS・Storage）に Drizzle ORM
- 要約は Vercel AI SDK 経由で Claude。検索は、OpenAI の埋め込みを pgvector に入れたベクトル検索と Postgres の全文検索のハイブリッド
- 要約と埋め込みは保存後の非同期ジョブで作り、通知は Supabase Realtime で届く
