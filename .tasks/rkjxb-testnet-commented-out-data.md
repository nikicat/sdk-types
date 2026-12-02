---
status: todo
tags: [unsmell-20261126-110432, configs]
---

# No commented-out data in the configs

## Goal

Finding b7-18 (run 2026-11-26); catalog row: speculative generality.

Where: src/crosschain/config/testnet.ts:18-23 (a second pool) and :77-98 (two Fuji stables);
src/crosschain/config/beta.ts:848 (`// deprecated: true,`).

Smell: Data is commented out. The 0.1.0 commit removed the dead Mutiny data from the same file and left these in place.

Fix: Delete them; git history keeps them.

Done when the fix is in, or the smell is consciously dropped.
