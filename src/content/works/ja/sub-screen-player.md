---
title: "sub-screen-player"
description: "モニター下に置く細長い USB サブディスプレイを macOS / Linux / Windows から動かす。時計、システムダッシュボード、画像や動画を最大 60 fps で。"
date: 2026-10-07
type: "oss"
kind: "RUST · USB"
status: "v0.11.0"
active: true
period: "2026.10 — present"
license: "MIT OR Apache-2.0"
role: "Author · Maintainer"
stack: ["Rust", "hidapi", "axum", "tokio", "WebSocket"]
links:
  github: "https://github.com/nomunomu0504/sub-screen-player"
  website: "https://subscreen.dev"
cover: "../../../assets/works/sub-screen-player/hero-ja.webp"
coverAlt: "subscreen.dev のトップページ"
featured: false
order: 7
---

## 概要

upHere / MiraBox D92（1920×462）のような USB サブディスプレイは、メーカーの Windows 専用アプリでしか動かないことが多い。`ssp` という単一バイナリの小さなデーモンがディスプレイを保持し、時計、自分の数値を出せるシステムダッシュボード、画像、アニメーション、動画、Web ページ、ライブフレームを表示する。

## 技術的なポイント

- HID 経由のデバイスプロトコルを Rust で実装。フレームのエンコードと送信を別スレッドに分け、最大 60 fps
- デーモンは HTTP と WebSocket の API を持ち、外部から何でも描ける。`ssp claude-code hooks --install` の 1 行で、Claude Code が許可や返事を待っているとき・終わったときに通知が出て、トークン使用量のパネルも置ける
- 時刻ごとのスケジュール、`--for` で一定時間だけ別の画面を出して元に戻す、名前つきレイアウト、上下逆さに取り付けた向けの 180° 回転など、使い続けるための機能を揃えている
- デバイスを足すときはプロトコル部分だけ書けばよく、それ以外は共通。Homebrew と Scoop で配布
