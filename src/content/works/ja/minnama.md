---
title: "みんなの生ビールマップ"
description: "飲みたい銘柄から、いま飲める生ビールの店が見つかる。みんなで育てるビールマップ。"
date: 2026-04-29
type: "app"
kind: "WEB · MAP"
status: "LIVE"
active: true
role: "設計・実装・運用"
stack: ["Next.js", "Supabase", "PostGIS", "MapLibre", "Vercel"]
links:
  website: "https://minnama.beer"
cover: "../../../assets/works/minnama/og-ja.webp"
coverAlt: "みんなの生ビールマップの OGP 画像"
screenshots:
  - src: "../../../assets/works/minnama/hero-ja.webp"
    alt: "minnama.beer のトップページ"
  - src: "../../../assets/works/minnama/screens-ja.webp"
    alt: "地図、エリアページ、店舗ページの 3 画面"
featured: false
order: 9
relatedPost: "minnama-draft-beer-map"
---

## 概要

「黒ラベルの生が飲める、新宿駅から徒歩 5 分の店」を数秒で見つける地図。店と銘柄の情報は、利用者がメニュー写真つきで投稿して育てていく。SNS 的な機能は持たず、検索の道具に絞っている。日本語と英語。

## できること

- **銘柄から探す**。飲みたい銘柄と、駅などのエリアから店を探す。確認された銘柄と店の数がエリアごとに見える
- **写真で確かめる**。投稿にはメニューや注いだビールの写真が付き、何が確認されたかが分かる
- **投稿**。写真と店と複数の銘柄をまとめて投稿。匿名でも投稿でき、Google でサインインするとお気に入り、自分の投稿の編集、公開プロフィールが使える
- **銘柄コラム**。銘柄ごとの読みものと、その銘柄が飲める店へのリンク

## 技術的なポイント

- Next.js（App Router）を Vercel で配信し、ネイティブアプリは持たない。地図は MapLibre GL JS と OpenStreetMap
- データは Supabase。店の位置は PostGIS の geography 型で持ち、「このエリアの店」「地図の範囲内の店」は RPC で近傍検索する。RLS と匿名投稿のレート制限も DB 側に置いた
- ja / en の 2 言語で、銘柄名も英語化している。エラー監視は Sentry、広告は AdSense でクッキー同意に連動
