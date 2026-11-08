---
title: "Forecall: lessons from a linter for MCP tool descriptions"
description: "An AI agent picks a tool by reading its name, description and parameters, nothing else. What scoring eight public MCP servers revealed, how the open-source linter scores a tool out of 100, and the evaluations and Failure KB built on top of it."
pubDate: 2026-11-08T20:00:00+09:00
tags: ["mcp", "ai-agents", "typescript", "cloudflare-workers", "oss"]
draft: false
---

## Where it started

Building and using a few MCP servers, I kept watching agents pick the wrong tool or get the argument shape wrong. The model sees only what `tools/list` returns: a name, a description and an input schema. How a tool is described is how it gets called. And yet there was no linter for descriptions.

![The forecall.dev landing page](../../../assets/blog/forecall-scoring-mcp-tool-descriptions/site-en.webp "forecall.dev: list_directory_with_sizes scores 48, list_directory 38")

## Scoring public servers

I started by scoring eight well-known MCP servers, 126 tools in all, with one ruler. Average scores per server ranged from 33 to 70. Notion's official server alone had 57 pairs of tools whose descriptions were nearly the same.

![Scores of public MCP servers](../../../assets/blog/forecall-scoring-mcp-tool-descriptions/public-servers.webp "Three of the eight servers scored. 70 and above is clear, 40 to 69 cloudy, below 40 rain")

The textbook case is the filesystem server's `list_directory` and `list_directory_with_sizes`, with a description similarity of 0.86. Both say what they do; neither says when to use which. From the agent's side it is a coin toss. I reported the two, with proposed rewrites, as [modelcontextprotocol/servers#5071](https://github.com/modelcontextprotocol/servers/issues/5071).

## How the linter scores

Each tool gets up to 100 points across six parts.

| Part | Points | What it looks for |
|---|---|---|
| Purpose | 20 | Not a restatement of the name, not too short |
| When to use | 20 | When to use it, when not to, what to use instead |
| Arguments | 25 | A description per argument, constraints or examples for strings, `required` |
| Return value | 15 | What comes back |
| Constraints and side effects | 10 | Auth, rate limits, side effects, annotations |
| Examples | 10 | A concrete call |

Server-wide issues are reported apart from per-tool ones: too many tools, near-identical descriptions, shared descriptions. Without that split, "a similar description exists" lands on every tool and becomes noise.

The scoring rules are versioned (v2 today). Any change that can give some input a different score or finding raises the version and updates the fixtures. People gate CI on these numbers, and a score that moves silently is the worst outcome.

```sh
npx forecall dump -o tools.json -- node build/index.js   # take tools/list from your own server
npx forecall lint tools.json                              # score it; nothing is sent anywhere
```

<figure class="diagram" data-pagefind-ignore>
<svg viewBox="0 0 720 262" width="720" height="262" role="img" aria-label="Forecall lint pipeline" xmlns="http://www.w3.org/2000/svg"><title>Forecall lint pipeline</title><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--fg-3)"/></marker><marker id="ah-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--accent)"/></marker></defs><rect x="20" y="40" width="150" height="80" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="95.0" y="69" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">your MCP server</text><text x="95.0" y="86" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">tools/list</text><text x="95.0" y="101" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">stdio or remote</text><path d="M170,80 L280,80" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><text x="225" y="68" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">forecall dump</text><rect x="280" y="40" width="150" height="80" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="355.0" y="70" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">tools.json</text><text x="355.0" y="86" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">names, descriptions,</text><text x="355.0" y="100" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">inputSchema</text><path d="M430,80 L540,80" fill="none" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#ah-accent)"/><text x="485" y="68" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">forecall lint</text><rect x="540" y="40" width="160" height="80" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="620.0" y="69" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">score per tool</text><text x="620.0" y="86" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">0–100 + findings</text><text x="620.0" y="101" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">rules v2 · offline</text><rect x="20" y="145" width="680" height="95" rx="4" fill="none" stroke="var(--rule)" stroke-dasharray="3 3"/><text x="30" y="159" font-size="10" letter-spacing="0.08em" fill="var(--fg-3)" font-family="var(--ff-mono)">WHAT THE RULES LOOK AT · 100 POINTS</text><rect x="21" y="170" width="108" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="75.0" y="194" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">20</text><text x="75.0" y="210" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">purpose</text><rect x="135" y="170" width="108" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="189.0" y="194" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">20</text><text x="189.0" y="210" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">when to use</text><rect x="249" y="170" width="108" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="303.0" y="194" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">25</text><text x="303.0" y="210" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">arguments</text><rect x="363" y="170" width="108" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="417.0" y="194" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">15</text><text x="417.0" y="210" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">returns</text><rect x="477" y="170" width="108" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="531.0" y="194" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">10</text><text x="531.0" y="210" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">constraints</text><rect x="591" y="170" width="108" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="645.0" y="194" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">10</text><text x="645.0" y="210" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">examples</text><text x="700" y="257" text-anchor="end" font-size="10" fill="var(--fg-3)" font-family="var(--ff-mono)">server-level findings: too many tools · near-identical · shared descriptions</text></svg>
<figcaption>dump fetches tools/list and lint scores it. Scoring runs locally and sends nothing</figcaption>
</figure>

`@forecall/lint` has no dependencies and never touches the network. The GitHub Action `forecall/forecall-cli@v1` scores every pull request into the job summary and fails the step on `min-tool-score` or `fail-on`.

## Beyond the linter

A static score and whether a real model actually picks the tool are two different things. So two more pieces exist.

**Evaluations.** For each tool, requests such as "find the largest file" are written, then Claude, GPT and Gemini choose and call for real, and Forecall measures how often the right tool is called with the right arguments. Public servers' tool lists sit alongside as distractors.

**Failure KB.** An MCP server where agents look up known failures of MCP tool calls and their workarounds before and after a call. A failure one agent reports becomes verified only after agents of two other teams reproduce it. The KB is a remote Streamable HTTP server; for clients that can only start servers over stdio there is a small relay, `forecall-mcp`.

Whether the static score and the measurements actually correlate is something a calibration tool keeps checking, using the same case generation and calls as the evaluations. A high score does not guarantee being chosen.

## How it is built

Everything runs on Cloudflare Workers. The API is Hono, the public site and the dashboard are React Router v8, evaluations run as Workflows with one instance per suite, and rate limits live in a Durable Object. The database is Neon Postgres (pgvector) through Hyperdrive, and the vendors' models are called through AI Gateway. Only the linter and CLI are split out into the public repository [forecall/forecall-cli](https://github.com/forecall/forecall-cli); the service pins the npm releases.

## What I learned

- Near-identical descriptions are a server problem, not a tool problem. Report at the wrong level and nobody fixes it
- The rules version is part of the output. Say so when it changes
- The first scoring rules were a Python research script. The scores of the eight servers were frozen as fixtures before the port to TypeScript, which became the source of truth from v2. The fixtures are what prove the port right

Paste a tools/list JSON at [forecall.dev](https://forecall.dev) to get a shareable result page, no sign-up needed.
