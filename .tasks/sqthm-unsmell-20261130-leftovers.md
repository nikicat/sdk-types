---
status: todo
tags: [unsmell]
---

# Leftovers from the unsmell run of 2026-11-30 (the whole 0.1.0 PR)

## Goal

The smells that the run over the whole PR #31 diff found but did not fix: they are on lines the PR did not change,
or they change published API. Done when each item below is fixed or consciously dropped. The run's findings,
decisions and patches are in `.git/unsmell/20261130-141623/` (local only); the ids below are its finding ids.

## API

- **`Chain` holds its data's fields twice** (b4-5). `chain.id`, `name`, `explorer`, `icons` and `kind` are own fields
  and also `chain.data.id` and so on. Getters would drop them from `{ ...chain }`, which `ChainMetadata` supports
  (README, "Upgrading from 0.0.x"), so removing the copies is a breaking change for a later release.
- **`TokenConstructor.origin` is accepted but never stored** (b4-17), and the `attributes` type literal is written twice
  (TokenConstructor and Token). Drop `origin` from TokenConstructor, or store it if consumers read it, and name the
  attributes type once.
- **`SwapLimit` is all strings** (user, 2026-11-30, from c10). `address` should be a parsed `EvmAddress`
  (`SwapLimitOf<A>`) and `min`/`max` raw integer amounts. svc-symbiosis-api builds limits and passes them through
  `overrideConfig.limits`, so it moves with the type. Tgaqz6 holds the string-typed fields in general.

- **`PriceImpactCounterParams.poolConfig` holds an `OmniPool`** (svc-symbiosis-api, 2026-12-01): every pool the API
  passes is the deployment's, so the field is `pool: OmniPool`, as the API's own fields became in its step 2e.

## Code

- **`Price.fromRoute` rebuilds each pair's price by hand** (b5-20, src/entities/fractions/price.ts) with the token0
  test that `Pair.priceOf` makes. Map `route.pairs` to `pair.priceOf(route.path[i])` and multiply.
- **`getLiquidityValue`** (b5-22, src/entities/pair.ts) assigns `totalSupplyAdjusted = totalSupply` in three branches
  of a nested if, and `feeOn` plus `kLast` are a boolean with a co-dependent optional. Extract the fee-on adjustment
  with early returns, and take `kLast` as the switch.
- **The deprecated `Symbiosis` constructor** (b6-13, src/crosschain/symbiosis.ts) merges overrides inline into a
  `structuredClone` of the shipped config, and holds a mutable runtime `cache` beside the immutable deployment. A
  `withOverrides(config, overrideConfig): ConfigInput` built with spreads, called by the constructor.
- **A lowercase-address helper written twice in tests** (recheck3-1): `lower` in src/crosschain/deployment.test.ts and
  an inline conversion in src/crosschain/symbiosis.test.ts. Share it from src/testing/.

## Docs

- **The Uniswap-era docs restate their signatures** (b5-21, src/entities/pair.ts, trade.ts, fractions/price.ts):
  "@param token to check", "Constructs an exact in trade with the given amount in and route", "Get …" and "must"
  forms, sentences in trailing field comments. Keep only the facts the signature lacks (rounding of slippage amounts,
  the sign of the price impact). Overlaps Td40mp's trade.ts and price.ts entries.

## Configs

- **Beta copies more of mainnet than Tgaqz6 says** (b9-2). Besides the contracts, beta repeats mainnet's top-level
  blocks (advisor, limits, revertableAddress, fallbackReceiver, btcConfigs; omniPools but for DROPEE), stables on 46 of
  49 shared chains and rpc on 39, and has no pauser on any chain while mainnet has 41, so `ENV=beta` pauser checks see
  nothing. Widen Tgaqz6's entry: beta is mainnet with overrides.
- **`rpc: ''` means "no RPC"** (b9-6) on the Changelly/THORChain chains and the perp venues (8 in mainnet, 6 in beta),
  while `ChainConfig.rpc` is a required string. Make it optional, or let Tgaqz6's contractless config carry none.
- **`fallbackReceiver` equals `revertableAddress.default`** (b9-20) in all four configs. Whether that is one rule is
  recorded nowhere; if it is, state the address once.
