---
title: "Stacky"
description: "Copies pile up. A clipboard history and snippet manager for iPhone and Mac that keeps everything on the device, with no ads."
date: 2026-07-26
type: "app"
kind: "iOS · macOS"
status: "iOS / macOS"
active: true
role: "Design, implementation, operations"
stack: ["React Native", "Expo", "Swift", "AppKit", "CloudKit", "Sparkle"]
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
order: 10
relatedPost: "stacky-clipboard-history-for-iphone-and-mac"
---

## Overview

"I want to see what I copied a moment ago." Stacky is a clipboard history and snippet app where copied text quietly stacks up the moment you open it. For iPhone and Mac: free for 50 clips and 10 snippets, and Pro makes both unlimited and links iPhone and Mac through iCloud sync.

## What it does

- **Auto capture**: copy in any app, open Stacky, and it is in the history. "Save Copy" in the share menu and the iPhone back tap stack clips too
- **Auto-sorting**: links, emails and phone numbers are detected and tagged; manual tags and filters make finding faster than searching
- **Snippets with variables**: `{date}` and `{name}` fill in right when you copy
- **Stacks on Mac too**: lives in the menu bar, and the ⇧⌘V Quick Paste palette puts history and snippets one number key away
- **Save on iPhone, ⌘V on Mac**: saved copies reach the Mac through your own iCloud

## Technical notes

- The iPhone app is React Native (Expo); the share, action and widget extensions are Swift targets in the same project, which is what makes saving and copying a single action
- The Mac app is native Swift on AppKit, distributed outside the App Store with Developer ID notarization and updated through Sparkle
- Sync goes through the user's own iCloud (a private CloudKit database), which nobody else, the developer included, can read. Image identity and the three-way merge of snippets use the same Swift sources on iPhone and Mac so the rules never drift
- Nothing is sent to a server and there are no ads; password-like text can be excluded
