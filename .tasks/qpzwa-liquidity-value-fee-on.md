---
status: todo
tags: [unsmell-20261130-141623, trade]
---

# getLiquidityValue takes kLast as its fee switch

## Goal

Finding b5-22 (run 2026-11-30); catalog row: if-forest.

Where: src/entities/pair.ts:253-291 (`Pair.getLiquidityValue`).

Smell: `totalSupplyAdjusted = totalSupply` is assigned in three branches of a nested if, and `feeOn` plus `kLast` are a
boolean with a co-dependent optional.

Fix: Extract the fee-on supply adjustment into a function with early returns, and take `kLast` as the switch.

Done when the fix is in, or the smell is consciously dropped.
