---
title: "Pikkura"
description: "Scan a product's barcode and get the one sticker that number always gives. Collect them and share with friends: a barcode sticker book."
date: 2026-11-26
type: "app"
kind: "MOBILE"
status: "IN DEVELOPMENT"
active: false
role: "Design, implementation, operations"
stack: ["React Native", "Expo", "Skia", "AWS Lambda", "DynamoDB", "AWS CDK"]
links:
  website: "https://pikkura.app"
cover: "../../../assets/works/pikkura/og-en.webp"
coverAlt: "Pikkura social preview image"
screenshots:
  - src: "../../../assets/works/pikkura/hero-en.webp"
    alt: "The pikkura.app landing page"
  - src: "../../../assets/works/pikkura/screens-ja.webp"
    alt: "Scan, open and sticker book screens (design mockups, in Japanese)"
featured: true
order: 2
---

## Overview

Pikkura (the "Pitto Club") is an app that gives you a sticker when you scan the barcode on something you bought. The same number gives the same sticker to anyone in the world, and you can hand stickers to friends you meet by showing a QR code (yours stays with you). There are no photos or posts, and it works fine solo. Being prepared for release on iPhone and Android.

## What it does

- **Scan**: read a barcode with the camera. Three free opens a day; watching an ad adds more
- **Open**: the sticker is revealed on a backing sheet, and the rarer it is, the more its shine shifts as you tilt the phone
- **Share**: show a QR code to a friend to hand over a sticker. The first person in the world to scan a number stays on record as its "discoverer"
- **Missions and backing sheets**: daily missions unlock new sheets for your sticker book

## Technical notes

- The app is React Native (Expo). Sticker frames, color schemes and rarity effects are drawn with Skia with the character art layered on top; tilt comes from the device sensors
- Rarity is derived from the barcode number on the server with a keyed hash, because anything computable on the device would let people brute-force the rare numbers
- "Only the first scanner becomes the discoverer" is a DynamoDB conditional write; the API runs on Lambda behind an API Gateway HTTP API, all managed with AWS CDK
- Character art is generated ahead of time, reviewed, and kept in a pool that is assigned the first time a number is scanned
- The site is a static Astro build served from Cloudflare Workers in Japanese, Korean and English
