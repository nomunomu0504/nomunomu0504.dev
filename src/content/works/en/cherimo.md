---
title: "Cherimo"
description: "A personal AI notebook for the people who matter: preferences, dislikes, anniversaries, gifts and memories, for partners and family alike."
date: 2026-07-09
type: "app"
kind: "MOBILE · WEB"
status: "iOS / Android / Web"
active: true
role: "Design, implementation, operations"
stack: ["React Native", "Expo", "Next.js", "Supabase", "Claude", "RevenueCat", "Stripe"]
links:
  website: "https://cherimo.app"
  appStore: "https://apps.apple.com/app/id6781822737"
  playStore: "https://play.google.com/store/apps/details?id=app.cherimo.mobile"
  other:
    - label: "Product Hunt"
      url: "https://www.producthunt.com/products/cherimo"
cover: "../../../assets/works/cherimo/og-en.webp"
coverAlt: "Cherimo social preview image"
screenshots:
  - src: "../../../assets/works/cherimo/hero-en.webp"
    alt: "The cherimo.app landing page"
  - src: "../../../assets/works/cherimo/screens-en.webp"
    alt: "Home, anniversaries and the AI assistant"
featured: true
order: 3
relatedPost: "cherimo-remembering-the-small-things"
---

## Overview

Remember what you gave them last Christmas? Cherimo is a private notebook for the small things you do not want to forget about the people who matter: preferences and dislikes, anniversaries, gifts given, places visited together, kept per person. It is for partners, and just as much for family, children and friends. One account works on iPhone, Android and the web, with a free plan and Plus / Pro subscriptions.

## What it does

- **Likes and dislikes**: from their usual drink order to foods to avoid, saved with how much each one matters
- **Anniversaries**: days remaining until the next one, and how many days it has been since, right on the home screen. Milestones every 100 days and at half a year arrive as notifications and show on a home-screen widget
- **Gift ideas and history**: past gifts and next ideas side by side, so you never pick the same thing twice
- **AI suggestions**: gift ideas, date plans and caring messages, based on the notes you saved
- **Never shared with them**: there is no invite feature, and nothing is visible to or sent to the other person. Notes export as JSON, and the whole account can be deleted

## Technical notes

- The web app is Next.js on Vercel; iOS and Android are React Native (Expo). Japanese and English strings and the zod schemas live in a shared package used by all three clients
- Supabase (Auth, Postgres, RLS) on the backend; the mobile JS layer ships over the air with EAS Update
- AI suggestions call Claude through the Vercel AI SDK
- Billing is RevenueCat on mobile (App Store / Google Play) and Stripe on the web; whichever path a purchase takes, entitlement is decided from the user's plan in one place
