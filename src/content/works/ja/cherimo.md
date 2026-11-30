---
title: "Cherimo"
description: "大切な人を、もっと大切に。恋人や家族の好み・苦手・記念日・贈り物・思い出を整理する、個人用の AI メモアプリ。"
date: 2026-07-09
type: "app"
kind: "MOBILE · WEB"
status: "iOS / Android / Web"
active: true
role: "設計・実装・運用"
stack: ["React Native", "Expo", "Next.js", "Supabase", "Claude", "RevenueCat", "Stripe"]
links:
  website: "https://cherimo.app"
  appStore: "https://apps.apple.com/app/id6781822737"
  playStore: "https://play.google.com/store/apps/details?id=app.cherimo.mobile"
  other:
    - label: "Product Hunt"
      url: "https://www.producthunt.com/products/cherimo"
cover: "../../../assets/works/cherimo/og-ja.webp"
coverAlt: "Cherimoの OGP 画像"
screenshots:
  - src: "../../../assets/works/cherimo/hero-ja.webp"
    alt: "cherimo.app のトップページ"
  - src: "../../../assets/works/cherimo/screens-ja.webp"
    alt: "ホーム、記念日、AI アシスタントの 3 画面"
featured: true
order: 3
relatedPost: "cherimo-remembering-the-small-things"
---

## 概要

去年のクリスマスに何をあげたか、覚えてる？ Cherimo は、相手の好みや苦手、記念日、贈ったもの、一緒に行った場所といった忘れたくない「小さなこと」を人ごとに残しておく、自分ひとりのためのメモアプリ。恋人に限らず、家族や子ども、友人でも使える。iPhone・Android・Web ブラウザを同じアカウントで使え、無料プランのほかに Plus / Pro のサブスクリプションがある。

## できること

- **好き・苦手**。いつものドリンクの頼み方から苦手な食べ物まで、重要度つきで残す
- **記念日**。次の記念日までの残り日数と、その日から「今日で何日目」かをホームで確認できる。100 日ごとと半年の節目は通知で知らせ、ホーム画面のウィジェットにも出る
- **ギフト候補と履歴**。贈ったものと次の候補を並べて、同じものを二度選ばない
- **AI 提案**。残したメモをもとに、ギフト・デートプラン・気遣いのメッセージを提案する
- **相手には共有されない**。招待機能はなく、記録が相手に見えたり通知されたりしない。記録は JSON で書き出せて、アカウントごと削除できる

## 技術的なポイント

- Web は Next.js で Vercel に、iOS / Android は React Native（Expo）で配信。日本語と英語の文言や zod スキーマは共有パッケージにまとめ、3 つのクライアントで同じものを使う
- バックエンドは Supabase（Auth・Postgres・RLS）。モバイルの JS 層は EAS Update で OTA 更新する
- AI 提案は Vercel AI SDK 経由で Claude を呼ぶ
- 課金はモバイルが RevenueCat（App Store / Google Play）、Web が Stripe。どちらで買っても、権限はユーザーのプラン 1 か所で判定する
