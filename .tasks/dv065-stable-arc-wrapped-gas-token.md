---
status: todo
tags: [unsmell-20261126-110432, chains]
---

# Stable and Arc describe their gas token contract once

## Goal

Finding b6-9 (run 2026-11-26); catalog row: duplicated knowledge.

Where: src/crosschain/chainData.ts:2386-2417 (Stable) and :2418-2450 (Arc): `gasToken` and `wrappedGasToken`.

Smell: On Stable and Arc the wrapped gas token is the gas token's own contract (same address), described a second time
under another name ('USDT0' and 'Tether USD'; 'USDC' and 'USD Coin'). It is read only through `Chain.wrappedGasToken`
and the deprecated `WETH`.

Fix: Each chain describes the contract once: `wrappedGasToken` is dropped (an ERC-20 gas token has no wrapper), or it is
the same object as `gasToken`. Te74fp (the native coin on Stable and Arc) touches the same entries.

The run marked it ASK: the fix waits on the user's choice.

Done when the fix is in, or the smell is consciously dropped.
