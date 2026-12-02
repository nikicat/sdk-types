---
status: todo
tags: [partners, unsmell]
---

# Each partner's chain list has one owner

## Goal

Which chains a swap partner serves (Changelly's trade chains and its native-only chains, THORChain's L1 destinations)
is written in sdk-types' `src/crosschain/constants.ts` (id sets, `CHANGELLY_NATIVE_CHAINS`, `THORCHAIN_L1_DEST_CHAIN_IDS`
and four free predicates) and again in svc-symbiosis-api's `src/core/crosschain/swapExactIn/changellySwap/constants.ts`.
Done when each partner's list has one owner and the other copy is gone.

## Decisions

- Partner coverage is the partner integration's knowledge, not the chain's (user, 2026-12-01, unsmell run
  20261201-095519, finding b2-8): it stays out of the shared chain data (`ChainData`), which every chain carries. A
  patch that put it there as `ChainData.partners` was rejected.

## State

Readers (survey of 2026-12-01): web-app and tron-bridge-app import `isChangellyNativeChainId`, `isChangellyTradeChainId`
and `isThorChainL1DestChainId` for recipient and refund-address hints, the swap button and the private-swap page;
svc-symbiosis-api imports only `isThorChainL1DestChainId` and keeps its own Changelly copies; sdk-types itself reads the
lists in the mainnet and beta configs (the contractless partner chains) and in `scripts/config-cache/builder.ts`.

## Next

Decide the owner: a partner module per partner in sdk-types (e.g. `crosschain/partners/changelly.ts`) that the consumers
import, or each consumer's own partner module, with sdk-types keeping only what its configs need.
