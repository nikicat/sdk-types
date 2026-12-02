---
status: todo
tags: [unsmell-20261126-110432, configs]
---

# The pauser and the depository timings are written once per deployment

## Goal

Finding b7-20 (run 2026-11-26); catalog row: duplication.

Where: src/crosschain/config/mainnet.ts: `pauser` (41 times the same address, the first at :189) and the `depository`
blocks at :192, :256, :310, :505, :849, :1522.

Smell: Per-deployment values are repeated on each chain: one pauser address 41 times, and the depository's
`priceEstimation` and delays (300, 600, 900, each with a trailing `// 5 mins`-style comment) identical on all 6
depository chains.

Fix: Each config names its depository defaults once (for example `const depositoryTimings = { … }`) and spreads them
with each chain's addresses; the delays' unit (seconds) moves to `DepositoryConfig`'s docs, and the trailing comments
go.

Done when the fix is in, or the smell is consciously dropped.
