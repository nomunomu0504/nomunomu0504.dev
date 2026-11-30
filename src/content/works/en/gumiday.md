---
title: "gumiday"
description: "A sign of life for your closest few. Drop one gummy for how you are doing right now and your friends know you are alive. No reply needed."
date: 2026-11-25
type: "app"
kind: "MOBILE"
status: "iOS / Android"
active: true
role: "Design, implementation, operations"
stack: ["React Native", "Expo", "Hono", "AWS Lambda", "DynamoDB", "Terraform", "Cloudflare"]
links:
  website: "https://gumiday.com"
  appStore: "https://apps.apple.com/app/id6835762191"
  playStore: "https://play.google.com/store/apps/details?id=com.gumiday.mobile"
cover: "../../../assets/works/gumiday/og-en.webp"
coverAlt: "gumiday social preview image"
screenshots:
  - src: "../../../assets/works/gumiday/hero-en.webp"
    alt: "The gumiday.com landing page"
  - src: "../../../assets/works/gumiday/screens-en.webp"
    alt: "Dropping a gummy, a room, and the week in one picture"
featured: true
order: 1
---

## Overview

Got someone to say "good morning" to? gumiday is an app where a few close friends send each other a sign of life: drop one gummy for how you are doing right now, from "woke up" and "heading out" to "sleepy" and "worn out". No photos, no long messages, no replies. One gummy is enough to say "I'm here". Available in Japanese, English and Korean on iOS and Android.

## What it does

- **Drop a gummy**: six actions and six moods; pick the one closest to how you are, or make your own with a name, a color and an emoji
- **A room for each group**: friends from home, family, your club. Only the members you invited with a link can see what you drop; there is no way to meet strangers and no public posts
- **One tap to react**: Like, Love, Laughed, Surprised, Worried or Thanks
- **Your week in one picture**: the gummies you dropped this week become one image to save or share
- **Looking out for each other**: if you have not dropped anything for a while, the rooms you asked are told

## Technical notes

- The app is React Native (Expo) with i18next for the three languages, and the home-screen icon can be swapped between 12 gummies
- The API is a single Hono HTTP app on Lambda (arm64) behind an API Gateway HTTP API on a custom domain; DynamoDB runs as one on-demand table, so nothing in the backend has a fixed cost
- Sign-in verifies Apple and Google ID tokens inside Lambda and issues its own tokens; no passwords anywhere
- Notifications are scheduled with EventBridge Scheduler and SQS and delivered through Expo's push service; photos are stripped of location data and stored in Cloudflare R2 behind signed URLs
- AWS is managed with Terraform, with dev and prod kept apart; the landing page and waitlist run on Cloudflare Workers with D1
