---
title: "Stacky"
description: "コピーが、積もっていく。iPhone と Mac のクリップボード履歴・定型文マネージャー。端末の中だけに保存、広告なし。"
date: 2026-07-26
type: "app"
kind: "iOS · macOS"
status: "iOS / macOS"
active: true
role: "設計・実装・運用"
stack: ["React Native", "Expo", "Swift", "AppKit", "CloudKit", "Sparkle"]
links:
  website: "https://stacky.tools"
  appStore: "https://apps.apple.com/app/id6794009964"
cover: "../../../assets/works/stacky/og-ja.webp"
coverAlt: "Stackyの OGP 画像"
screenshots:
  - src: "../../../assets/works/stacky/hero-ja.webp"
    alt: "stacky.tools のトップページ"
  - src: "../../../assets/works/stacky/screens-ja.webp"
    alt: "履歴、背面タップ、iPhone と Mac の同期の 3 画面"
featured: false
order: 10
relatedPost: "stacky-clipboard-history-for-iphone-and-mac"
---

## 概要

「さっきコピーしたやつ、もう一回見たい」。Stacky は、コピーした文章が開くだけで静かに積み上がる、コピー履歴と定型文のアプリ。iPhone と Mac で使え、無料で履歴 50 件・定型文 10 件まで。Pro にすると無制限になり、iCloud 同期で iPhone と Mac がつながる。

## できること

- **自動取り込み**。ほかのアプリでコピーして Stacky を開くだけで履歴に積み上がる。共有メニューの「保存コピー」や、iPhone の背面タップでも積める
- **自動仕分け**。リンク・メール・電話番号などの型を判定してタグを付ける。手動タグとフィルタで、探すより早く見つかる
- **定型文に変数**。`{date}` や `{名前}` が、コピーするその場で埋まる
- **Mac でも積もる**。メニューバーに常駐し、⇧⌘V のクイックペーストで履歴も定型文も番号一発
- **iPhone で保存、Mac で ⌘V**。保存コピーは自分の iCloud 経由で Mac に届く

## 技術的なポイント

- iPhone 版は React Native（Expo）。共有・アクション・ウィジェットなどの拡張は Swift のターゲットとして同じプロジェクトに同居させ、保存とコピーを 1 アクションにしている
- Mac 版は Swift / AppKit のネイティブアプリ。App Store 外で Developer ID の公証つきで配布し、更新は Sparkle
- 同期は自分の iCloud（CloudKit のプライベートデータベース）経由で、開発者を含む第三者は読めない。画像の同一判定や定型文の三方向マージは、iPhone と Mac で同じ Swift のソースを共有して規則がずれないようにした
- 外部サーバーへの送信も広告もない。パスワードのような文字列を除外するオプションもある
