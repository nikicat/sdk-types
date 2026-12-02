---
status: todo
tags: [unsmell-20261126-110432, configs]
---

# revertableAddress has no entry equal to its default

## Goal

Finding b7-22 (run 2026-11-26); catalog row: speculative generality.

Where: src/crosschain/config/mainnet.ts:85-88, beta.ts:77-80, testnet.ts:25-28, dev.ts:19-22.

Smell: Each `revertableAddress` has a Tron entry equal to its `default`, so the entry changes nothing. In testnet.ts and
dev.ts it is keyed by `TRON_TESTNET`, a chain neither deployment configures.

Fix: Each `revertableAddress` keeps only `default`.

Done when the fix is in, or the smell is consciously dropped.
