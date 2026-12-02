---
status: todo
tags: [unsmell-20261126-110432, unsmell-20261130-141623, configs]
---

# Beta is mainnet with overrides

## Goal

Findings b7-3, b7-4 (run 2026-11-26) and b9-2 (run 2026-11-30); catalog row: duplication.

Where: src/crosschain/config/beta.ts (chains from :95, top-level blocks at :7-94) against
src/crosschain/config/mainnet.ts (chains from :106).

Smell: On the 49 shared chains, beta.ts repeats mainnet.ts's periphery and core contracts by hand, and nothing checks
that they stay equal. b9-2 adds that beta also copies mainnet's top-level blocks (advisor, limits, revertableAddress,
fallbackReceiver, btcConfigs; omniPools but for DROPEE), stables on 46 of the 49 chains and rpc on 39. Beta has no
pauser on any chain, while mainnet gives the same pauser on 41, so `ENV=beta` pauser checks see nothing.

Fix: Beta is written as mainnet with overrides (its rpc, spareRpcs, filterBlockOffset, depository settings, the chains
it adds or leaves out): option (a) `...peripheryOf(mainnet, id)`, or (b) a shared data module both configs spread. The
pauser gap is decided with it.

The run marked it ASK: the fix waits on the user's choice.

Done when the fix is in, or the smell is consciously dropped.
