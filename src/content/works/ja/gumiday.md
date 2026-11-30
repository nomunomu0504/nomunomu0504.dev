---
title: "gumiday"
description: "仲のいい数人だけで、生存報告。いまの状態を表すグミを 1 つ置くだけで「生きてるよ」が届く、返信のいらない SNS。"
date: 2026-11-25
type: "app"
kind: "MOBILE"
status: "iOS / Android"
active: true
role: "設計・実装・運用"
stack: ["React Native", "Expo", "Hono", "AWS Lambda", "DynamoDB", "Terraform", "Cloudflare"]
links:
  website: "https://gumiday.com"
  appStore: "https://apps.apple.com/app/id6835762191"
  playStore: "https://play.google.com/store/apps/details?id=com.gumiday.mobile"
cover: "../../../assets/works/gumiday/og-ja.webp"
coverAlt: "gumidayの OGP 画像"
screenshots:
  - src: "../../../assets/works/gumiday/hero-ja.webp"
    alt: "gumiday.com のトップページ"
  - src: "../../../assets/works/gumiday/screens-ja.webp"
    alt: "グミを置く、部屋、今週の生存ログの 3 画面"
featured: true
order: 1
---

## 概要

「おはよう」を送る相手、いる？ gumiday（グミデイ）は、起きた・出かける・ねむい・しんどいといった「いまの状態」のグミを 1 つ置いて、仲のいい数人に近況を伝え合うアプリ。写真も長文も返信もいらない。グミを置くだけで「生きてるよ」が届く。日本語・英語・韓国語で、iOS と Android に公開中。

## できること

- **グミを置く**。行動 6 つと気分 6 つから、いまに近いものを 1 つ選ぶ。足りなければ名前と色と絵文字で自分の状態も作れる
- **部屋ごとに届ける相手を分ける**。地元の友だち、家族、サークル。招待リンクで呼んだメンバーにだけ見える。知らない人とつながる機能や公開投稿はない
- **反応は 1 タップ**。いいね・すき・わらった・びっくり・しんぱい・ありがとうの 6 つから 1 つ返す
- **今週の生存ログ**。1 週間に置いたグミが 1 枚の画像になり、保存や共有ができる
- **見守り**。しばらく何も置かなかったとき、お願いしておいた部屋のメンバーに知らせが出る

## 技術的なポイント

- アプリは React Native（Expo）。3 言語を i18next で切り替え、ホーム画面のアイコンは 12 種のグミから着せ替えられる
- API は Hono で書いた 1 つの HTTP アプリを Lambda（arm64）に載せ、API Gateway の HTTP API から独自ドメインで公開。DynamoDB はオンデマンドの単一テーブルで、固定費のかかるものを置いていない
- サインインは Apple と Google の ID トークンを Lambda で検証して自前のトークンを発行。パスワードは扱わない
- 通知は EventBridge Scheduler と SQS で組み、Expo の通知サービスから送る。写真は位置情報などを消してから Cloudflare R2 に署名付き URL で置く
- AWS 側は Terraform で dev / prod を分けて管理。紹介サイトと待機リストは Cloudflare Workers と D1 で動かした
