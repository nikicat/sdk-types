---
status: todo
tags: [unsmell-20261126-110432, configs]
---

# One contractless chain config

## Goal

Findings b7-8, cross-31 (run 2026-11-26); catalog row: repeated derivation.

Where: src/crosschain/config/mainnet.ts:123-143 and src/crosschain/config/beta.ts:112-132 (the `.map((id) => ({ … }))`
over the Changelly and THORChain chains); by hand for the perp venues at mainnet.ts:1109-1141.

Smell: The chain config with no contracts (every contract the zero address, `dexFee: 0`, `stables: []`) is written by
the same lambda in mainnet.ts and beta.ts, and again by hand for other contractless chains. (`configOf` in
deployment.ts, the third copy at the run, is gone since 88320cf.)

Fix: One exported `contractlessChainConfig(id)` beside `chainData`; each config calls it and overrides only what
differs. T01vef (who owns each partner's chain list) decides where the chain ids come from.

The run marked it ASK: the fix waits on the user's choice.

Done when the fix is in, or the smell is consciously dropped.
