---
title: "spendctl"
description: "支払いをする AI エージェントのための「法人カードと経費規定」。予算・承認・レシートを、x402 や Stripe MPP などの HTTP 402 系プロトコルとウォレットを横断して、自分で動かすサイドカーで強制する。"
date: 2026-10-25
type: "saas"
kind: "AGENTS · PAYMENTS"
status: "LIVE"
active: true
role: "Founder · Developer"
stack: ["TypeScript", "Python", "Cloudflare Workers", "x402", "Stripe MPP", "MCP"]
links:
  website: "https://spendctl.dev"
  github: "https://github.com/miraistudio/spendctl-sdk"
  other:
    - label: "npm · spendctl"
      url: "https://www.npmjs.com/package/spendctl"
cover: "../../../assets/works/spendctl/og.webp"
coverAlt: "spendctlの OGP 画像"
screenshots:
  - src: "../../../assets/works/spendctl/hero-ja.webp"
    alt: "spendctl.dev のトップページ"
featured: true
order: 6
relatedPost: "spendctl-spend-policy-for-ai-agents"
---

## 概要

API に支払いをするエージェントには、財布そのものとは別に「いくらまで、どこに、誰の承認で」を決める層が要る。spendctl はその支出ポリシーを、エージェントの外側のサイドカーで強制する制御プレーン。予算、許可リスト、人の承認、レシート、支払いの連鎖の追跡を、ウォレットやプロトコルをまたいで一か所にまとめる。鍵も資金も預からない。

## 構成

- **サイドカー**（npm の `spendctl`）。エージェントの HTTP リクエストを通し、売り手が 402 を返したらポリシーに照らして、許可・理由つきの拒否・人の承認待ちのいずれかにする。CLI と MCP サーバーを含む。Free は全機能を 2 エージェントまで、カード登録なしで使える
- **SDK**（OSS、Apache-2.0）。依存ゼロの TypeScript の fetch ラッパー、Python のクライアント、Claude Code / Cursor のプラグイン。ゲートウェイのワイヤプロトコルも公開していて、どの言語からでも話せる
- **サンドボックス**。ログイン不要のホスト型 MCP サーバーで、模擬の有料 API 相手に拒否と承認の流れを試せる
- **ホスト型の制御プレーン**。ポリシーの同期とホスト型レジャーは提供中。Slack / Discord アプリでの承認などは GA に向けて開発中で、有料プランの先行予約を受付中

## 技術的なポイント

- 署名は自分のサイドカーの中で、自分のウォレット（Coinbase CDP のサーバーウォレットか自前の鍵）で行う。予算の予約はアトミックで、並行リクエストでも 1 件たりとも超過しない
- 失敗後の再署名、Idempotency-Key によるリトライの重複排除、売り手が対応していれば x402 の payment-identifier 拡張を使う。失敗した決済を黙って再試行しない
- 対応プロトコルは x402 v1 / v2 と Stripe MPP。Claude Agent SDK、OpenAI Agents SDK、LangGraph から利用できる。サイトとドキュメントは英語・日本語・中国語
