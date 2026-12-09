---
status: todo
tags: [unsmell, docs]
---

# TronTransactionData's fields have docs, not `//` comments

## Goal

Finding b2-10 (run 2026-12-09); catalog row: compressed doc.

Where: src/crosschain/tronTypes.ts, the fields `memo` and `validUntil` of `TronTransactionData` (around lines 13-17).

Smell: Their docs are `//` comments, so editors do not show them. Each joins two ideas with a semicolon ("Unix
seconds; past it the vault may have churned."). Tdm86h covers the same smell in src/crosschain/types.ts only.

## Next

Write `/** */` docs in plain sentences, such as "Unix seconds. After this time the vault that the memo names may have
churned." It can be done together with Tdm86h.
