---
title: "ピックラ"
description: "商品のバーコードを読むと、その番号で決まる 1 柄のシールが手に入る。集めて、友達におすそわけするシール帳アプリ。"
date: 2026-11-26
type: "app"
kind: "MOBILE"
status: "IN DEVELOPMENT"
active: false
role: "設計・実装・運用"
stack: ["React Native", "Expo", "Skia", "AWS Lambda", "DynamoDB", "AWS CDK"]
links:
  website: "https://pikkura.app"
cover: "../../../assets/works/pikkura/og-ja.webp"
coverAlt: "ピックラの OGP 画像"
screenshots:
  - src: "../../../assets/works/pikkura/hero-ja.webp"
    alt: "pikkura.app のトップページ"
  - src: "../../../assets/works/pikkura/screens-ja.webp"
    alt: "スキャン、開封、シール帳の 3 画面（デザインの見本）"
featured: true
order: 2
---

## 概要

ピックラ（ピッと倶楽部）は、買ってきた商品のバーコードを読むと、その番号で決まる 1 柄のシールが手に入るアプリ。同じ番号は世界中だれが読んでも同じシールになり、集めたシールは会った友達に QR でおすそわけできる（渡しても手元に残る）。写真や文章の投稿はなく、1 人でも遊べる。iPhone と Android 向けに公開の準備をしている。

## できること

- **読む**。カメラでバーコードを読む。無料で開けられるのは 1 日 3 回までで、広告を見ると回数を足せる
- **開ける**。台紙の上でシールが開封される。レア度が高いほど、傾けると光り方が変わる
- **おすそわけ**。会った友達に QR を見せてシールを渡す。世界で最初に読んだ人は「発見者」として名前が残る
- **ミッションと台紙**。日々のミッションをこなすと、シール帳の台紙が増えていく

## 技術的なポイント

- アプリは React Native（Expo）。シールの枠・配色・レア度の光り方は Skia で描き、その上にキャラクターの画像を重ねる。傾きは端末のセンサーで拾う
- レア度はバーコードの番号から、サーバー側で秘密鍵つきのハッシュで決める。端末で計算できる形にすると、レアが出る番号を総当たりで探せてしまうため
- 「最初に読んだ 1 人だけが発見者になる」は DynamoDB の条件付き書き込みで実現。API は Lambda と API Gateway の HTTP API で、構成は AWS CDK で管理
- キャラクターの絵柄は画像生成で前もって作り、検査を済ませたものだけを在庫に入れて、番号が最初に読まれたときに割り当てる
- 紹介サイトは Astro で静的に書き出し、Cloudflare Workers から日本語・韓国語・英語で配信
