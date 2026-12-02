---
status: todo
tags: [unsmell-20261130-141623, configs]
---

# A chain with no RPC leaves rpc out

## Goal

Findings b9-6, same as b9-4 (run 2026-11-30); catalog row: algebraic blindness.

Where: src/crosschain/config/mainnet.ts:131, :1112, :1129 and beta.ts:120 (`rpc: ''`); src/crosschain/types.ts:344
(`rpc: string`).

Smell: `rpc: ''` means "this chain has no RPC" on the Changelly/THORChain chains and the perp venues, but
`ChainConfig.rpc` is a required string, so every reader must know that `''` is not a URL.

Fix: `rpc` becomes optional (absent means none), or the contractless config (T6j4xb) carries none.

Done when the fix is in, or the smell is consciously dropped.
