---
status: todo
tags: [unsmell-20261126-110432, docs]
---

# ChainConfig.dexFee owns its unit

## Goal

Findings b7-14, cross-7 (run 2026-11-26); catalog row: duplicated knowledge (b7-14: misleading name).

Where: src/crosschain/config/testnet.ts:101 (`dexFee: 30, // 0.03%`), src/crosschain/types.ts:347 (`dexFee`, no doc).

Smell: The testnet comment is false: `dexFee` is in basis points, so 30 is 0.3%. The unit is stated on
`Trade.priceBreakdown` and `basisPointsToPercent`, but not on `ChainConfig.dexFee`, where the value lives.

Fix: `ChainConfig.dexFee`'s doc owns "basis points, charged per hop"; the testnet comment goes. Tdaz9z may move the fee
elsewhere; the doc goes with it.

Done when the fix is in, or the smell is consciously dropped.
