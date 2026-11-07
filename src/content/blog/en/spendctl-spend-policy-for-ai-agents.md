---
title: "spendctl: a corporate card and expense policy for AI agents that pay"
description: "Agents can now pay for APIs over x402 and MPP, but buyer-side budgets are out of the protocols' scope. spendctl enforces budgets, allowlists, human approvals and receipts in a sidecar that never holds keys or funds, and proves it with 22 scenarios run twice on every CI run."
pubDate: 2026-11-08T19:00:00+09:00
tags: ["ai-agents", "payments", "x402", "typescript"]
draft: false
---

## The problem

APIs that charge over HTTP 402 are multiplying, and agents can pay per request. x402 and MPP (Stripe's Machine Payments Protocol) are the two paths. What got left behind is control on the buyer's side. The x402 v2 spec lists client-side budget management as out of scope, SDK guardrails run inside the agent's own process, and wallet vendors govern only the wallet they hold. The official client has been reported paying a server that inflated its price tenfold ([x402#3866](https://github.com/x402-foundation/x402/issues/3866)).

A prompt is not a spending control. Write "be careful with money" and the model will still pay when talked into it.

## What I built

spendctl is a local sidecar that an agent's HTTP goes through. When the seller answers 402, spendctl reads the price, checks the agent's policy, asks a human if needed, signs once with your wallet, and writes the receipt to a ledger.

![The spendctl.dev landing page](../../../assets/blog/spendctl-spend-policy-for-ai-agents/site-en.webp "spendctl.dev. The ledger on the right keeps one receipt per payment")

- The agent holds no keys. It can be talked into asking. It cannot be talked into paying
- Non-custodial. Signing happens inside the sidecar you run, with a Coinbase CDP server wallet or your own key. spendctl never holds keys or funds
- Refusals and holds come back as plain sentences the model can read

<figure class="diagram" data-pagefind-ignore>
<svg viewBox="0 0 720 335" width="720" height="335" role="img" aria-label="spendctl sidecar between an agent and a paid API" xmlns="http://www.w3.org/2000/svg"><title>spendctl sidecar between an agent and a paid API</title><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--fg-3)"/></marker><marker id="ah-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--accent)"/></marker></defs><rect x="20" y="40" width="170" height="80" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="105.0" y="69" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">AI agent</text><text x="105.0" y="86" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">MCP · SDK · fetch</text><text x="105.0" y="101" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">holds no keys</text><path d="M190,80 L270,80" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><text x="230" y="66" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">request</text><rect x="270" y="30" width="200" height="110" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="370.0" y="67" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">spendctl sidecar</text><text x="370.0" y="84" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">on your machine</text><text x="370.0" y="99" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">reads 402 → checks policy</text><text x="370.0" y="113" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">signs once · your wallet</text><path d="M470,80 L560,80" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><text x="515" y="66" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">HTTP 402</text><rect x="560" y="40" width="140" height="80" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="630.0" y="62" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">paid API</text><text x="630.0" y="79" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">the seller</text><text x="630.0" y="94" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">x402 / MPP</text><text x="630.0" y="108" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">price · payTo</text><rect x="20" y="190" width="190" height="70" rx="3" fill="var(--bg)" stroke="var(--rule)" stroke-dasharray="4 3"/><text x="115.0" y="216" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">policy.yaml</text><text x="115.0" y="230" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">budgets · allowlist</text><text x="115.0" y="244" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">approval thresholds</text><path d="M190,225 L310,225 L310,140" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)" stroke-dasharray="4 3"/><rect x="270" y="230" width="200" height="70" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="370.0" y="254" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">ledger · SQLite</text><text x="370.0" y="271" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">one receipt per payment</text><text x="370.0" y="286" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">no headers, no bodies</text><path d="M370,140 L370,230" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><text x="400" y="190" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">receipt</text><rect x="560" y="190" width="140" height="70" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="630.0" y="214" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">a human</text><text x="630.0" y="231" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">approve / deny</text><text x="630.0" y="246" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">admin token</text><path d="M470,125 L560,205" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)" stroke-dasharray="4 3"/><text x="610" y="150" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">pending_approval</text><text x="20" y="322" text-anchor="start" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">fail-closed: an unknown agent, asset or scheme is denied, with a reason the model can read</text></svg>
<figcaption>The sidecar sits between the agent and the paid API. Keys and signatures never leave it</figcaption>
</figure>

The policy is one YAML file.

```yaml
agents:
  researcher:
    budget: { perRequest: "0.05", daily: "1.00", monthly: "20.00" }
    onBudgetExceeded: approve        # over budget: ask a human instead of denying
    requireApprovalAbove: "0.50"
    allow: ["api.weather.dev", "*.search.dev/v1/*"]
    payTo:
      "api.weather.dev": ["0x2096…287C"]   # refuse recipient swaps
```

Unknown agent, unknown asset, unsupported scheme: each is denied with a reason. Everything fails closed.

## What it enforces

Each rule is an end-to-end scenario that runs real HTTP servers (mock sellers, a mock facilitator, the sidecar), and every scenario runs twice on every CI run. There are 22 today. Among them:

- A payment that would exceed a budget is never signed; spending exactly up to the budget is allowed
- Concurrent requests never overspend, not even by one payment: budget is reserved inside a SQLite `BEGIN IMMEDIATE` transaction before signing
- A 402 naming a different recipient for a pinned host is refused; a price that jumps several times over the last one goes to a human
- A retry with the same `Idempotency-Key` is not paid twice
- A signed payment whose settlement failed is never retried silently, and that host is cut off
- An agent cannot approve its own payment; approvals need the admin token
- An agent can withdraw a held payment its task no longer needs, and a late approval pays nothing

## Connecting an agent

The base is a gateway URL that works from any language: send the request you would have sent to the seller to the sidecar instead, with the real destination and the agent name in headers. The response carries the decision (settled, denied, pending_approval, and so on) and the amount in headers.

Thin clients sit on top: `@spendctl/client` for TypeScript (`wrapFetch`, zero dependencies), `spendctl-sdk` for Python, and an MCP server. In Claude Code it is one line.

```sh
claude mcp add spendctl -e SPENDCTL_AGENT=researcher -- npx spendctl mcp
```

Connect the login-free sandbox at `https://mcp.spendctl.dev/mcp` from any MCP client and walk through refusals and approvals against mock paid APIs, with no keys and no chain.

## Decisions

- The sidecar is proprietary; the clients and the wire protocol are Apache-2.0 ([miraistudio/spendctl-sdk](https://github.com/miraistudio/spendctl-sdk)). The protocol is a handful of headers and a small JSON body, so a client in another language can be written from the table
- The payment path never leaves your network. The control plane under development syncs policies, approvals and ledgers; it never relays a signature
- The ledger stores no headers or bodies and drops query strings
- No percentage of spend, ever

## Status

v0.7.3. x402 v1 and v2 (`exact` on EVM) have been verified through a live payment on Base Sepolia. MPP covers parsing, policy and receipts so far, with live payments still to come. Solana, the `upto` scheme and HTTPS interception in `HTTP_PROXY` mode are not done. Details at [spendctl.dev/docs](https://spendctl.dev/docs).
