---
status: todo
tags: [unsmell-20261126-110432, chains]
---

# Symbiosis testnet has no placeholder wrapped gas token

## Goal

Finding b6-8 (run 2026-11-26); catalog row: algebraic blindness.

Where: src/crosschain/chainData.ts:691-697 (Symbiosis testnet's `wrappedGasToken`, WTVT).

Smell: WTVT is at the zero address, a placeholder for "no wrapped gas token" where the field is already optional, so
`Token.wrapped` of TVT gives a token at the zero address instead of TVT itself.

Fix: The entry drops `wrappedGasToken`. The deprecated `WETH` then gives its placeholder for the chain, and
`isFakeWETH(SYMBIOSIS_TESTNET)` becomes true.

The run marked it ASK: the fix waits on the user's choice.

Done when the fix is in, or the smell is consciously dropped.
