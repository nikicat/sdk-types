---
status: todo
tags: [unsmell-20261130-141623, docs]
---

# pair.ts's docs state only what the signatures lack

## Goal

Finding b5-21 (run 2026-11-30); catalog row: restated code.

Where: src/entities/pair.ts:100-125 (`involvesToken`, `priceOf`).

Smell: The Uniswap-era docs restate their signatures ("@param token to check", "@param token token to return price of").

Fix: Delete the restating lines and keep only facts the signature lacks, in the house style.

Done when the fix is in, or the smell is consciously dropped.
