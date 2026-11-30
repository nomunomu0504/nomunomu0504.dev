---
title: "minnama.beer"
description: "Find the bars pouring the draft beer you want, by brand. A beer map that grows with its users."
date: 2026-04-29
type: "app"
kind: "WEB · MAP"
status: "LIVE"
active: true
role: "Design, implementation, operations"
stack: ["Next.js", "Supabase", "PostGIS", "MapLibre", "Vercel"]
links:
  website: "https://minnama.beer"
cover: "../../../assets/works/minnama/og-en.webp"
coverAlt: "minnama.beer social preview image"
screenshots:
  - src: "../../../assets/works/minnama/hero-en.webp"
    alt: "The minnama.beer landing page"
  - src: "../../../assets/works/minnama/screens-en.webp"
    alt: "Map, area page and place page"
featured: false
order: 9
relatedPost: "minnama-draft-beer-map"
---

## Overview

A map that finds "a bar pouring Sapporo Black Label draft within five minutes of Shinjuku Station" in seconds. Users grow it by posting bars and brands with menu photos as evidence. No social features; it stays a search tool. In Japanese and English.

## What it does

- **Search by brand**: start from the beer you want and an area such as a station, and see how many brands and places are confirmed there
- **Check with photos**: posts carry menu and beer photos, so you can see what was actually confirmed
- **Post**: a photo, a place and several brands in one post. Anonymous posting works; signing in with Google adds favorites, editing your own posts and a public profile page
- **Brand columns**: a write-up for each brand, linked to the places that pour it

## Technical notes

- Next.js (App Router) on Vercel, with no native app. The map is MapLibre GL JS over OpenStreetMap
- Supabase holds the data; places are PostGIS geography points, and "places in this area" and "places in the map view" are nearest-neighbor RPCs. RLS and the rate limit on anonymous posts live in the database too
- Japanese and English, with brand names localized as well. Errors go to Sentry; AdSense follows the cookie consent
