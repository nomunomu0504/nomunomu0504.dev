---
title: "spendctl"
description: "A corporate card and expense policy for AI agents that pay. Budgets, approvals and receipts across wallets and every HTTP 402 protocol, including x402 and Stripe MPP, enforced in a sidecar you run."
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
coverAlt: "spendctl social preview image"
screenshots:
  - src: "../../../assets/works/spendctl/hero-en.webp"
    alt: "The spendctl.dev landing page"
featured: true
order: 6
relatedPost: "spendctl-spend-policy-for-ai-agents"
---

## Overview

An agent that pays for APIs needs a layer, separate from the wallet, that decides how much, to whom and with whose approval. spendctl enforces that spend policy in a sidecar outside the agent: budgets, allowlists, human approvals, receipts and chain tracing, across wallets and protocols. It never holds keys or funds.

## Pieces

- **Sidecar** (`spendctl` on npm): agents send HTTP requests through it; when a seller answers 402, it checks the policy and allows, denies with a reason the model can read, or holds for a human. Includes the CLI and an MCP server. Free is the full sidecar for up to 2 agents, no card
- **SDK** (open source, Apache-2.0): a zero-dependency TypeScript fetch wrapper, a Python client, and Claude Code / Cursor plugins. The gateway wire protocol is documented, so any language can talk to the sidecar
- **Sandbox**: a login-free hosted MCP server to walk through refusals and approvals against mock paid APIs
- **Hosted control plane**: policy sync and the hosted ledger are available; Slack / Discord app approvals and the rest arrive at GA, with paid-plan pre-orders open

## Technical notes

- Signing happens inside your own sidecar with your own wallet, a Coinbase CDP server wallet or your own key. Budget is reserved atomically, so concurrent requests never overspend by even one payment
- Re-signs payments after a failure, dedupes retries by Idempotency-Key, and uses the x402 payment-identifier extension when the seller supports it; a failed settlement is never silently retried
- Supports x402 v1 / v2 and Stripe MPP; usable from the Claude Agent SDK, OpenAI Agents SDK and LangGraph. Site and docs in English, Japanese and Chinese
