---
status: todo
tags: [trade, bug]
---

# A pair charges its chain's DEX fee, not always 0.3%

## Goal

`Pair.getOutputAmount` and `getInputAmount` charge 0.3% on every chain (997/1000, `Pair.fee`), but a Uniswap V2 fork
can charge another fee. BSC's router (`0x10ED43C718714eb63d5aA57B78B54704E256024E`, PancakeSwap V2) takes 0.25%,
which the mainnet and beta configs record as `dexFee: 25`. So on BSC, sdk-types quotes about 0.05% per hop less output
than the pool gives, the `amountOutMin` built from that quote is that much looser, and svc-symbiosis-api's price
breakdown subtracts a 0.25% fee from an impact computed at 0.3%. Nobody loses funds: the user gets slightly more than
quoted. The bug is in 0.0.69 too. Done when a pair simulates the fee of its chain's DEX, and the breakdown uses the
same fee.

## Decisions

- Found in the review of 0.1.0 (symbiosis-finance/sdk-types#31, 2026-11-30). 0.1.0 keeps one owner of the fee:
  `Trade.priceBreakdown()` takes `Pair.fee`, and the deprecated `computeTradePriceBreakdown(trade, dexFee)` keeps
  0.0.69's `dexFee || 30`.
- svc-symbiosis-api's task Th75nt is the same bug seen from the API, and `Pair`'s class doc points to it. Whichever
  closes first carries the decision of where the fee lives.

## State

Callers: svc-symbiosis-api routes BSC swaps through `Trade.bestTradeExactIn` (src/core/crosschain/trade/uniV2Trade.ts),
and builds its pairs in uniV2PairCache.ts. Configs: 65 chains have `dexFee: 0`, 33 have 30, and BSC has 25 (mainnet and
beta). What 0 means is not recorded: no UniV2 DEX, or a fee never set.

## Next

Decide where the fee lives: on the chain's data next to `uniswapV2` (the DEX's own fact), or in `ChainConfig.dexFee`.
Then `Pair` takes its chain's fee, `dexFee: 0` gets a meaning or real values, and `Pair.fee` becomes per chain.
