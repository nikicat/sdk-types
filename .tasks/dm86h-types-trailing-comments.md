---
status: todo
tags: [unsmell-20261126-110432, docs]
---

# The config types' fields have docs, not trailing comments

## Goal

Finding b5-28 (run 2026-11-26); catalog row: compressed doc.

Where: src/crosschain/types.ts:90-91 (`PriceEstimationConfig`), :96-98 (`IntentConfig`), :113-115 (`DepositoryConfig`),
:786 (`origin`), :801 (`changellyExtraIdTo`).

Smell: Sentences sit in trailing comments on fields. The delay and slippage fields state no unit, and :91 has the typo
"immetiate".

Fix: Move each to a doc line above its field, state the unit (seconds, bps or fraction), and fix the typo.

Done when the fix is in, or the smell is consciously dropped.
