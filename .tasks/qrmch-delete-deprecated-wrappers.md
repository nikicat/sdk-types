---
status: blocked
tags: [deployment, breaking]
---

# Delete the deprecated wrappers over the shipped deployments

## Goal

0.1.0 keeps the old tables and the functions over them (`WETH`, `GAS_TOKEN`, `MULTICALL_ADDRESSES`, `MULTICALL_ROUTER_V2`,
the router getters, `chains`, `getChainById`, `wrappedToken`, `isFakeWETH`, `Pair.getAddress`,
`Trade.bestTradeExactIn/Out`, `computeTradePriceBreakdown`, `ConfigCache`, `Symbiosis`, the chainless `new Token(data)`,
the chain-id kind functions) as deprecated wrappers over the shipped deployments. Done when they are gone in a major
release.

With `new Token(data)` gone, `Token`'s chain parameter loses `undefined`: its bound and default become `Chain`, and the
cast in `Token.wrapped` goes. Code typed plain `Token` gets `chain: Chain` instead of `Chain | undefined`.

## State

Blocked until the other repos stop using them: svc-symbiosis-api (its task Trdyrn), and web-app, tron-bridge-app,
tma-web-app, intent-solver, explorer-private, explorer, configs-generator, rewards-app, staking, symbiosis-bot (the org
survey of 2026-11-25 in svc-symbiosis-api's Trdyrn history).
