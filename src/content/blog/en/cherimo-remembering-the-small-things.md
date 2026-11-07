---
title: "Cherimo: rebuilding an app for the small things from usage data"
description: "A personal AI notebook for the preferences, anniversaries and gifts of the people who matter. How it is built on Expo and Supabase, and how the usage logs overturned the original one-partner design in favour of multiple people."
pubDate: 2026-11-08T17:00:00+09:00
tags: ["react-native", "expo", "supabase", "indie-dev"]
draft: false
---

## What it is

Their favourite things and the things they dislike, anniversaries, the gifts you gave and how they landed, the thing they mentioned wanting in passing, the places you went together. The small things you do not want to forget and do anyway, organized per person. From what you have saved, an AI suggests gifts, date plans and thoughtful messages.

It is not a shared couples' app for two. You use it alone. There is no invitation, and nothing you record is ever shown or sent to the other person. The person does not have to be a partner: family, children and friends all fit.

![Three Cherimo app screens](../../../assets/blog/cherimo-remembering-the-small-things/screens-en.webp "From left: home, anniversaries and reminders, the AI assistant")

## How it is built

A Turborepo monorepo holds the web and mobile apps together.

- `apps/web`: Next.js (App Router) on Vercel. The marketing pages, every signed-in screen and the API routes
- `apps/mobile`: Expo SDK 58 / React Native 0.88, for iOS and Android
- `packages/shared`: Japanese and English i18n and the zod schemas

Supabase is the backend: Postgres with RLS on every table, Apple and Google sign-in, Storage for images. The AI is Claude through the Vercel AI SDK, and monthly AI usage is counted from the log table rather than a dedicated counter. Anniversary reminders are decided by a Vercel Cron job and sent as Web Push and mobile push. The home-screen widgets, `@bacons/apple-targets` on iOS and `react-native-android-widget` on Android, show the days until and since a chosen anniversary.

Billing runs on two rails, Stripe on the web and RevenueCat on mobile, but the single source of truth for entitlements is one column, `users.plan`. Screens and API routes never read Stripe tables or RevenueCat subscription state directly. Whichever rail a purchase comes through, updating that one column makes it count.

<figure class="diagram" data-pagefind-ignore>
<svg viewBox="0 0 720 305" width="720" height="305" role="img" aria-label="Cherimo billing: one column decides the plan" xmlns="http://www.w3.org/2000/svg"><title>Cherimo billing: one column decides the plan</title><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--fg-3)"/></marker><marker id="ah-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--accent)"/></marker></defs><rect x="20" y="40" width="160" height="70" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="100.0" y="64" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">App Store</text><text x="100.0" y="81" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">Google Play</text><text x="100.0" y="96" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">in-app purchase</text><path d="M180,75 L240,75" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><rect x="240" y="40" width="150" height="70" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="315.0" y="72" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">RevenueCat</text><text x="315.0" y="88" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">webhook</text><rect x="20" y="170" width="160" height="70" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="100.0" y="202" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">Web checkout</text><text x="100.0" y="218" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">cherimo.app</text><path d="M180,205 L240,205" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><rect x="240" y="170" width="150" height="70" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="315.0" y="202" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">Stripe</text><text x="315.0" y="218" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">webhook</text><path d="M390,75 L450,130" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><path d="M390,205 L450,150" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><rect x="450" y="100" width="250" height="80" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="575.0" y="129" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">users.plan</text><text x="575.0" y="146" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">free · plus · pro</text><text x="575.0" y="161" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">the only value the UI reads</text><path d="M575,180 L575,215" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><rect x="420" y="215" width="280" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="560.0" y="238" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">Expo app · web · widgets · AI</text><text x="560.0" y="256" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">maxPartners · AI quota · RLS</text><text x="20" y="295" text-anchor="start" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">Stripe tables and RevenueCat state are never read directly by screens or APIs.</text></svg>
<figcaption>Two payment routes, one column that decides the plan</figcaption>
</figure>

Development and production are separate Supabase projects, with environment variables synced from Infisical to Vercel. Writes to the production database are blocked by an agent hook, so Claude Code cannot touch production by mistake.

## What the usage data said

A few months after launch, I sat down with the production logs. My standing hypothesis was that people were dropping out because data entry was tedious. It was wrong. A high share of users created a person and went on to record preferences; onboarding was working.

The drop-off happened on the day of sign-up. People entered everything on day one and never came back. And anniversaries averaged a little over one per user, with a maximum of two. Nobody was anywhere near the free limit of ten.

The cause was the data model. With only one person allowed, you enter a birthday and the day you got together, and that is it. Notifications fire once or twice a year. For the other 363 days the app has nothing to say. Of the eleven AI features, about half were ever used.

The conclusion was that the thing to build was not another AI feature. It was support for more than one person.

## What 1.4.0 did

- Dropped the unique constraint on `partners.user_id` so a user can have several people
- Found and fixed everything that assumed one person: an avatar update overwriting everyone, failing upserts, `.single()` throwing on multiple rows
- Made records save to the currently selected person. Anniversaries, preferences, gifts, notes and AI output had all been pinned to the first person, so records for anyone else could not be created
- Made the home screen and widgets span everyone, listing all anniversaries soonest first
- Added a weekly note that resurfaces something they like, as a daily cron job with no AI involved
- Fixed data export, which had only ever written one person's data
- Added `maxPartners` to the plans (3 on Free, 10 on Plus, unlimited on Pro)

Before that, 1.2.0 was a full accessibility pass: every screen usable with VoiceOver and TalkBack, labels on icon-only buttons, and the widget reading as one natural sentence.

## What I learned

- Decide what to build from the distribution in the raw logs, not from dashboard averages. "Maximum two" explained the structure where "average one point one" did not
- Keep entitlements in one column. Add payment rails without adding places that decide
- Ship invisible updates such as an Expo SDK upgrade as their own patch release (1.4.5), not mixed with visible changes, so the build that passed device testing is the build that ships

![The cherimo.app landing page](../../../assets/blog/cherimo-remembering-the-small-things/site-en.webp "cherimo.app, where the web version lives")

Cherimo is on iPhone, Android and the web. [cherimo.app](https://cherimo.app)
