---
title: "LaterHub: turning read-later into team knowledge"
description: "A personal read-later list is where links go to be forgotten. LaterHub shares saved links with a group and makes them findable again with AI summaries and semantic search. How it is built on Next.js, Expo, WXT and Supabase with pgvector, and the decisions around authorization and data."
pubDate: 2026-11-08T18:00:00+09:00
tags: ["nextjs", "supabase", "react-native", "ai"]
draft: false
---

## The problem

An article pasted into Slack scrolls away. An article saved to Pocket never gets opened. Any team that does research hits the same two questions every week: "did anyone read this?" and "where was that document we saw?" A personal read-later list has finished its job the moment you save to it.

LaterHub turns saved links from personal items into something a team shares, with read status that is visible and search that works later.

## What it does

![The laterhub.app landing page](../../../assets/blog/laterhub-read-later-for-teams/site-en.webp "laterhub.app. The web app, the Chrome extension and the iOS / Android apps save into one library")

- **Save** from the web, a Chrome extension, iOS and Android apps, or the OS share sheet. Items are "read later" or "watch later" and carry a status such as unread, in progress or done
- **Share** in groups, one per project or study group. Each member has their own status on the same item. Comments, reactions and real-time notifications for shares and comments
- **Summarize**. The moment an item is saved, a short summary, key points and tag suggestions are generated, so the team can triage before opening
- **Search** by keyword and by meaning, so "that article about AI agents, I think" is enough to find it again

![Three LaterHub app screens](../../../assets/blog/laterhub-read-later-for-teams/screens-en.webp "From left: the library, the AI summary written on save, and team comments")

## How it is built

A Bun workspaces monorepo.

| Path | Contents |
|---|---|
| `apps/web` | Next.js (App Router), a PWA via Serwist |
| `apps/extension` | A WXT browser extension |
| `apps/mobile` | Expo (React Native) |
| `packages/db` | Drizzle ORM schema and migrations |
| `packages/shared` | Plan limits, URL normalization, AI prompts and output schemas |

Supabase is the backend: Postgres with pgvector and RLS on every table. Supabase Branching maps Git's `main` and `develop` straight onto the production and preview databases. Summaries come from Claude Haiku through the Vercel AI SDK; embeddings from OpenAI's `text-embedding-3-small`. The chain that runs after a save (metadata fetch, summary, embedding) is a Vercel Workflow, so a failure part-way resumes rather than restarts. Secrets live in Infisical and sync to Vercel.

<figure class="diagram" data-pagefind-ignore>
<svg viewBox="0 0 720 352" width="720" height="352" role="img" aria-label="LaterHub architecture" xmlns="http://www.w3.org/2000/svg"><title>LaterHub architecture</title><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--fg-3)"/></marker><marker id="ah-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--accent)"/></marker></defs><rect x="20" y="20" width="680" height="95" rx="4" fill="none" stroke="var(--rule)" stroke-dasharray="3 3"/><text x="30" y="34" font-size="10" letter-spacing="0.08em" fill="var(--fg-3)" font-family="var(--ff-mono)">CLIENTS · ONE SHARED PACKAGE</text><rect x="35" y="45" width="150" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="110.0" y="68" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">apps/web</text><text x="110.0" y="86" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">Next.js · PWA</text><rect x="200" y="45" width="150" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="275.0" y="68" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">apps/extension</text><text x="275.0" y="86" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">WXT</text><rect x="365" y="45" width="150" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="440.0" y="68" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">apps/mobile</text><text x="440.0" y="86" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">Expo</text><rect x="530" y="45" width="155" height="55" rx="3" fill="var(--bg)" stroke="var(--rule)" stroke-dasharray="4 3"/><text x="607.5" y="63" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">packages/shared</text><text x="607.5" y="78" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">URL rules · limits</text><text x="607.5" y="92" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">AI schemas</text><path d="M110,115 L110,160" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><path d="M275,115 L275,160" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><path d="M440,115 L440,160" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><rect x="35" y="160" width="480" height="70" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="275.0" y="191" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">Supabase · Postgres + pgvector</text><text x="275.0" y="208" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">RLS everywhere · Branching: main → prod, develop → preview</text><path d="M515,195 L560,195" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><text x="538" y="183" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">save</text><rect x="560" y="160" width="140" height="70" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="630.0" y="186" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">Vercel Workflow</text><text x="630.0" y="200" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">fetch metadata</text><text x="630.0" y="214" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">survives a crash</text><path d="M630,230 L630,265" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><rect x="445" y="265" width="255" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="572.5" y="288" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">summarise · Claude Haiku</text><text x="572.5" y="306" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">embed · text-embedding-3-small</text><path d="M445,292 L250,292 L250,230" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><text x="347" y="282" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">summary · tags · vector</text><text x="35" y="342" text-anchor="start" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">Server Actions carry app authorisation; RLS guards supabase-js and the Data API.</text></svg>
<figcaption>Three clients share the rules in packages/shared and write to Supabase. Vercel Workflow runs the chain after a save</figcaption>
</figure>

## Decisions

**Two layers of authorization.** Server-side Drizzle connects as the postgres role and bypasses RLS. So application authorization is written in Server Actions, and RLS is the layer that guards access through supabase-js and the Data API. Rely on only one and the other path becomes the hole.

**Normalize URLs before saving.** The same article showing up twice because of different UTM parameters is fatal for a shared list. The normalization rules live in `packages/shared` and the web app, the extension and the mobile app all call the same function.

**Constrain AI output with a schema.** Summary, key points and tags are structured output validated by a zod schema, and a broken response is retried. Free text parsed with regular expressions was the first attempt and did not last.

**Plan limits in one place.** Free and Pro limits on items and groups also sit in `packages/shared`, read by all three clients.

## What was deferred

- The read-later / watch-later type is chosen by hand when saving. Automatic detection is in the spec (YouTube and Vimeo URLs as watch-later, pages with an extractable body as read-later, PDFs defaulting to read-later) and was deferred
- Sharing scopes started with three: only me, a specific group, the whole organization. Sharing with anyone who has a link stays a candidate in the spec
- Each member keeps their own status on a shared item. That one was never on the table for cutting: without "who has read this", sharing with a team loses its point

## Now

LaterHub is in open beta and every feature is free. It is for people who want a Pocket replacement that also works as shared team knowledge. [laterhub.app](https://laterhub.app)
