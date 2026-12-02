---
status: todo
tags: [unsmell-20261126-110432, chains]
---

# A chain without Uniswap V2 leaves uniswapV2 out

## Goal

Findings b5-14, b6-4, cross-27 (run 2026-11-26); catalog row: algebraic blindness.

Where: src/crosschain/types.ts:197-204 (`ChainDataBaseOf.uniswapV2`, required), src/crosschain/chainData.ts (53 entries,
the first at :84 and :103), src/testing/localChain.fixture.ts:29, src/entities/pairAddresses.ts:28 (`pairAddressesOf`).

Smell: "No Uniswap V2" has three spellings: 53 CHAIN_DATA entries give a zero factory and a zero init code hash, the
test fixture gives `{ pairs: [] }`, and the type makes the field required. `pairAddressesOf` then derives CREATE2
addresses from the zero factory instead of reporting that the chain has no pairs.

Fix: `uniswapV2` becomes optional (absent means none), the 53 sentinels go, and `Chain.pairAddress` errors for a chain
without one. The deprecated `FACTORY_ADDRESS` and `INIT_CODE_HASH` keep giving the zero values for such a chain.

The run marked it ASK: the fix waits on the user's choice.

Done when the fix is in, or the smell is consciously dropped.
