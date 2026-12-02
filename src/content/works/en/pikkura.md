---
title: "Pikkura"
description: "Scan a product's barcode and get the one sticker that number always gives. Collect them and share with friends: a barcode sticker book."
date: 2026-12-01
type: "app"
kind: "MOBILE"
status: "iOS / Android"
active: true
role: "Design, implementation, operations"
stack: ["React Native", "Expo", "Skia", "AWS Lambda", "DynamoDB", "AWS CDK"]
links:
  website: "https://pikkura.app"
  appStore: "https://apps.apple.com/app/id6839737089"
  playStore: "https://play.google.com/store/apps/details?id=app.pikkura.mobile"
cover: "../../../assets/works/pikkura/og-en.webp"
coverAlt: "Pikkura social preview image"
screenshots:
  - src: "../../../assets/works/pikkura/hero-en.webp"
    alt: "The pikkura.app landing page"
  - src: "../../../assets/works/pikkura/screens-en.webp"
    alt: "Scan, open and share screens (App Store screenshots)"
featured: true
order: 2
---

## Overview

Pikkura (the "Pitto Club") is an app that gives you a sticker when you scan the barcode on something you bought. The same number gives the same sticker to anyone in the world, and you can hand stickers to friends you meet by showing a QR code (yours stays with you). There are no photos or posts, and it works fine solo. Free with ads on iPhone and Android, in Japanese, Korean and English.

## What it does

- **Scan**: read a product barcode (EAN, JAN or UPC, books and magazines too) with the camera. Three new stickers a day; watching an ad adds one more, and rescanning a sticker you already have costs nothing
- **Open**: four rarities, N, R, SR and UR (70 / 20 / 8 / 2%), fixed per number, with the odds shown inside the app. The rarer the sticker, the more its shine shifts as you tilt the phone
- **Share**: show a QR code to a friend to hand over a sticker. The code expires after 30 seconds and you can give three a day. The first person in the world to scan a number stays on record as its "discoverer"
- **Missions and rankings**: goals such as scanning seven days in a row unlock backing sheets, and daily, weekly, monthly and all-time rankings update every hour
- **Your book as pictures**: save or share your stickers on their backing sheet, 20 to a page, with no ads in the image

## Technical notes

- The app is React Native (Expo). Sticker frames, color schemes and rarity effects are drawn with Skia with the character art layered on top; tilt comes from the device sensors
- Rarity is derived from the barcode number on the server with a keyed hash, because anything computable on the device would let people brute-force the rare numbers
- "Only the first scanner becomes the discoverer" is a DynamoDB conditional write; the API runs on Lambda behind an API Gateway HTTP API, all managed with AWS CDK
- Character art is generated ahead of time, reviewed, and kept in a pool that is assigned the first time a number is scanned
- The site is a static Astro build served from Cloudflare Workers in Japanese, Korean and English
