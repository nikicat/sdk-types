---
status: todo
tags: [types, breaking]
---

# PriceImpactCounterParams holds an OmniPool

## Goal

Found by svc-symbiosis-api, 2026-12-01, while it held the 2026-11-30 run's leftovers; not a finding of an unsmell run,
so it has no finding id or catalog row (it reads as primitive obsession).

Where: src/crosschain/types.ts:963-968 (`PriceImpactCounterParams.poolConfig`); its reader is svc-symbiosis-api's
src/core/crosschain/crosschainTxBuilder.ts:538.

Smell: `poolConfig` is an `OmniPoolConfig`, but every pool the API passes is the deployment's `OmniPool`.

Fix: the field is `pool: OmniPool`, as the API's own fields became in its task Trdyrn's step 2e.

Done when the fix is in, and the API reads the new field.
