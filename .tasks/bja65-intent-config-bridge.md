---
status: todo
tags: [unsmell-20261126-110432, configs]
---

# IntentConfig takes its chain's bridge

## Goal

Finding b7-19 (run 2026-11-26); catalog row: duplicated knowledge.

Where: src/crosschain/config/mainnet.ts:276, :524, :656, :689 (`intentConfig.bridge`), against the same entries'
`bridge` at :250, :499, :646, :679.

Smell: `intentConfig.bridge` equals its entry's own bridge in all four mainnet intent configs.

Fix: `IntentConfig` drops `bridge`, and readers take `chainConfig.bridge`. If an intent bridge can differ, it becomes
optional, meaning "the chain's bridge unless set".

Done when the fix is in, or the smell is consciously dropped.
