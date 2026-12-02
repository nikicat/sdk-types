---
status: todo
tags: [unsmell-20261130-141623, types, breaking]
---

# SwapLimit holds a parsed address and raw amounts

## Goal

Finding c10, the user's note of 2026-11-30 (run 2026-11-30; not in its findings files, so no catalog row is
recorded; it reads as primitive obsession).

Where: src/crosschain/types.ts:436-441 (`SwapLimit`).

Smell: `SwapLimit` is all strings: `address` should be a parsed `EvmAddress` and `min`/`max` raw integer amounts.

Fix: `SwapLimitOf<A>` like the other data types, with raw integer amounts. svc-symbiosis-api builds limits and passes
them through `overrideConfig.limits`, so it moves with the type.

Done when the fix is in, or the smell is consciously dropped.
