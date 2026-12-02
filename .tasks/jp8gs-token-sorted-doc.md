---
status: todo
tags: [unsmell-20261127-125751, docs]
---

# Token.sorted names its errors by sortsBefore

## Goal

Finding recheck2-6 (run 2026-11-27); catalog row: duplicated knowledge.

Where: src/entities/token.ts:139-140 (`Token.sorted`'s doc), against `sortsBefore`'s doc above :132.

Smell: `Token.sorted`'s doc repeats the error contract of the method it calls ("Errors when the tokens have the same
address or are on different chains"). `sortsBefore` owns it, because its invariants raise those errors.

Fix: `sorted`'s doc keeps its own fact and says "Errors as `sortsBefore` does."

Done when the fix is in, or the smell is consciously dropped.
