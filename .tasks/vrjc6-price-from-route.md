---
status: todo
tags: [unsmell-20261130-141623, trade]
---

# Price.fromRoute multiplies the pairs' prices

## Goal

Finding b5-20 (run 2026-11-30); catalog row: repeated derivation.

Where: src/entities/fractions/price.ts:16-26 (`Price.fromRoute`).

Smell: `Price.fromRoute` rebuilds each pair's price by hand with the token0 test that `Pair.priceOf` makes.

Fix: Map `route.pairs` to `pair.priceOf(route.path[i])` and multiply them.

Done when the fix is in, or the smell is consciously dropped.
