---
title: "Stacky: an iOS clipboard app designed from the OS constraints"
description: "iOS does not let an app watch the clipboard in the background, so the answer is more ways to capture: a save-and-copy share action, back tap, a keyboard, and a Mac companion with iCloud sync. How Stacky is built from an Expo app and Swift extensions, and the holes the sync fell into."
pubDate: 2026-11-08T15:00:00+09:00
tags: ["ios", "macos", "swift", "react-native", "indie-dev"]
draft: false
---

## The premise: nobody can build "save on copy" on iOS

This is the first wall you hit when building a clipboard history app for iOS. There is no API for clipboard change events, no resident background execution, and no such trigger in Shortcuts. Apple closed all of it deliberately to protect sensitive data. The Mac experience of Clipy, where everything you copy piles up by itself, is impossible on iOS in principle.

There are other givens. Since iOS 16, reading the clipboard shows a "paste permission" banner, which goes away if the user sets the app to "Allow" in Settings. `UIPasteboard.detectPatterns` and `hasStrings` can tell the type of the content without reading it, so "looks like you copied a URL" is possible without a banner. And the Dynamic Island, keyboards and share extensions are all Swift App Extensions; React Native cannot write them.

Every competitor lives under the same constraints. The contest is about how little friction each way of capturing has.

## Ways to capture

| Capture point | How it works |
|---|---|
| Open the app | Read on return to the foreground; skip if identical to the last clip |
| Select → Share → "Save & copy" | A UI-less Action Extension. It saves the selected text to the history and also writes it to `UIPasteboard.general`. Writing needs no permission, so one action both saves and copies |
| Back tap | An App Intent, "Save clip", that the user assigns to Back Tap under Accessibility |
| Keyboard | A Keyboard Extension that inserts history and snippets. The app writes a snapshot and the keyboard only reads it, so Full Access is never requested |
| Dynamic Island | A Live Activity that shows a count and type tags, never the content |

![Three Stacky app screens](../../../assets/blog/stacky-clipboard-history-for-iphone-and-mac/screens-en.webp "From left: the history, saving with Back Tap, iPhone and Mac in sync")

Keeping clip contents out of the Dynamic Island is deliberate. Copied text visible on the lock screen makes no sense for an app whose selling point is privacy.

## The app in Expo, the extensions in Swift

The main app (history, snippets, settings, billing) is Expo with expo-router, and `@bacons/apple-targets` adds the widget, action and keyboard targets in Swift. The JS layer ships over the air with EAS Update; only changes to Swift go through a native build and review.

Data is shared between the app and the extensions through App Groups, but touching a SQLite database in the App Group container from an extension has a known failure: the extension gets suspended holding the lock and dies with `0xdead10cc`. So the database stays in the app's container, and the extensions talk to it only through an "inbox" (JSON / plist) and UserDefaults in the App Group. Save & copy appends to the inbox; the app drains it on launch, on return to the foreground and on pull to refresh.

<figure class="diagram" data-pagefind-ignore>
<svg viewBox="0 0 720 355" width="720" height="355" role="img" aria-label="Stacky: how clips move between extensions, the app and the Mac" xmlns="http://www.w3.org/2000/svg"><title>Stacky: how clips move between extensions, the app and the Mac</title><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--fg-3)"/></marker><marker id="ah-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--accent)"/></marker></defs><rect x="20" y="20" width="360" height="160" rx="4" fill="none" stroke="var(--rule)" stroke-dasharray="3 3"/><text x="30" y="34" font-size="10" letter-spacing="0.08em" fill="var(--fg-3)" font-family="var(--ff-mono)">IOS APP EXTENSIONS · SWIFT</text><rect x="35" y="45" width="160" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="115.0" y="70" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">Action Extension</text><text x="115.0" y="85" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">Share → Save copy</text><rect x="205" y="45" width="160" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="285.0" y="70" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">App Intent</text><text x="285.0" y="85" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">Back Tap</text><rect x="35" y="110" width="160" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="115.0" y="135" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">Keyboard Extension</text><text x="115.0" y="150" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">reads a snapshot</text><rect x="205" y="110" width="160" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="285.0" y="135" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">Live Activity</text><text x="285.0" y="150" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">count + type only</text><path d="M380,72 L420,72" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><rect x="420" y="42" width="170" height="60" rx="3" fill="var(--bg)" stroke="var(--rule)" stroke-dasharray="4 3"/><text x="505.0" y="61" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">App Group inbox</text><text x="505.0" y="78" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">JSON / plist</text><text x="505.0" y="93" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">appended by extensions</text><path d="M590,72 L610,72" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)"/><rect x="610" y="42" width="90" height="60" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="655.0" y="70" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">widget</text><text x="655.0" y="84" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">snapshot</text><path d="M505,102 L505,200" fill="none" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#ah-accent)"/><text x="575" y="155" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">import on open</text><rect x="420" y="200" width="280" height="75" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="560.0" y="226" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">Stacky app · Expo + expo-router</text><text x="560.0" y="244" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">SQLite in the app container</text><text x="560.0" y="258" text-anchor="middle" font-size="11" fill="var(--fg-3)" font-family="var(--ff-mono)">OTA for JS · native builds for Swift</text><rect x="20" y="205" width="360" height="55" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="200.0" y="228" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">iCloud · CloudKit private DB</text><text x="200.0" y="246" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">base + tombstones · batches of 100 / 400</text><path d="M420,237 L380,237" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)" marker-start="url(#ah)"/><path d="M200,260 L200,295" fill="none" stroke="var(--fg-3)" stroke-width="1.5" marker-end="url(#ah)" marker-start="url(#ah)"/><rect x="20" y="295" width="360" height="50" rx="3" fill="var(--bg-2)" stroke="var(--rule-2)"/><text x="200.0" y="316" text-anchor="middle" font-size="13" font-weight="600" fill="var(--fg)" font-family="var(--ff-mono)">Mac companion · Swift / AppKit</text><text x="200.0" y="333" text-anchor="middle" font-size="13" font-weight="400" fill="var(--fg)" font-family="var(--ff-mono)">menu bar · auto-capture · ⇧⌘V quick paste</text></svg>
<figcaption>Extensions only append to the App Group inbox. The database stays in the app and syncs to the Mac through iCloud</figcaption>
</figure>

## The Mac companion

On macOS, resident monitoring and automatic writing are both legitimate. The Mac app is native Swift on AppKit: it sits in the menu bar, captures every copy automatically, and ⇧⌘V opens a quick-paste panel where history and snippets paste by number. What you save & copy on the iPhone arrives on the Mac through iCloud, ready for ⌘V when you sit down.

Quick paste sends ⌘V through CGEvent, which requires turning the App Sandbox off, so the Mac App Store is out. It ships notarized under a Developer ID instead. The Mac app has no billing of its own: the iOS app writes the Pro state as one record in the CloudKit private database, and the Mac reads it to gate sync and the automatic ⌘V. One Pro covers every device, still with no account.

![The stacky.tools landing page](../../../assets/blog/stacky-clipboard-history-for-iphone-and-mac/site-en.webp "stacky.tools: the iPhone history and the Mac quick paste on ⇧⌘V")

## Where sync went wrong

Sync is CloudKit, with no server of mine. Two design holes showed up.

**Deleted clips came back.** The first sync took the union of local and iCloud and pushed whatever was only local as new. Delete a clip on the iPhone and it disappears from iCloud, but the Mac still has it locally, pushes it as new, and it reappears on the iPhone. No device could tell "they deleted it" from "I added it". The fix is for each device to remember, at the end of a sync, what iCloud held (ids and `savedAt` only) as a base. Anything that is in the base, missing from iCloud now, and unchanged locally was deleted elsewhere; the device fetches it by id, and if it really is gone, drops it instead of re-pushing. Local deletions still travel as tombstones.

**The 400-record wall.** A CloudKit modify operation accepts at most 400 records and rejects the whole call beyond that. Clear-all and the first sync of a device with a long history failed every time. Saves now go in batches of 100 and deletes in 400, halving on rejection.

Further guards went in: fetching by id before dropping, since list queries can lag behind recent changes, and discarding the base on an account switch. Thirty cases were checked with a Swift script that never touches CloudKit before the release shipped.

## Billing and privacy

The line is "capturing is free; accumulation and crossing devices are paid". Every capture point, 50 clips and 10 snippets are free; unlimited history, full-text search, custom variables, iCloud sync and the Mac link are Pro. A one-time purchase sits beside the subscription. There are no ads. A clipboard is a pile of sensitive data, and putting an ad SDK next to it would break the trust the app is built on. Contents live only on the device and in your own iCloud; nothing is sent to any server.

For iPhone and Mac. [stacky.tools](https://stacky.tools)
