---
title: "Stacky"
description: "Copies pile up. A clipboard history and snippet manager for iPhone and Mac that keeps everything on the device, with no ads."
date: 2026-07-26
type: "app"
kind: "iOS · macOS"
status: "iOS / macOS"
active: true
role: "Design, implementation, operations"
stack: ["React Native", "Expo", "Swift", "AppKit"]
links:
  website: "https://stacky.tools"
  appStore: "https://apps.apple.com/app/id6794009964"
cover: "../../../assets/works/stacky/og-en.webp"
coverAlt: "Stacky social preview image"
screenshots:
  - src: "../../../assets/works/stacky/hero-en.webp"
    alt: "The stacky.tools landing page"
  - src: "../../../assets/works/stacky/screens-en.webp"
    alt: "History, Back Tap and iPhone–Mac sync"
featured: false
order: 8
relatedPost: "stacky-clipboard-history-for-iphone-and-mac"
---

## Overview

"I want to see what I copied a moment ago." Stacky is a clipboard history and snippet app where copied text quietly stacks up the moment you open it. For iPhone and Mac.

## What it does

- **Auto capture**: copy in any app, open Stacky, and it is in the history
- **Save & copy**: one action from the share sheet saves the text and copies it
- **Back tap**: assign "save clip" to the iPhone back tap
- **Snippets**: keep frequently used text ready to paste

## Technical notes

- The iPhone app is React Native (Expo); the Mac app is native Swift on AppKit
- Everything stays on the device; nothing is sent to a server, and there are no ads
