---
status: todo
tags: [types, unsmell]
---

# Unsmell 2026-12-07: confirmed code smells in old code

Found by the unsmell run 20261207-200137 (`.git/unsmell/20261207-200137`, local only) on lines that the address-types
change did not touch, so the run planned them instead of fixing them.

## Goal

- src/entities/token.ts, `TokenConstructor.origin`: the constructor takes it but `Token` never stores or reads it, so a
  caller's origin is dropped silently, and it is a plain `string` where `TokenData.origin` is a `TokenOrigin`
  (speculative generality, finding b2-21). Fix: `Token` keeps `origin?: TokenOrigin`, or `TokenConstructor` drops the
  field.
- src/crosschain/types.ts: address fields outside the change are still `string` or `Address`. These are
  `VolumeFeeCollector.address`, `SwapLimit.address`, `RevertableAddress.address`, `BtcTransactionData.depositAddress`,
  `SwapExactInResult.approveTo` and `poolAddress`, and others the finding lists (primitive obsession, finding b3-21).
  Fix: each field takes the branded type of its kind (`EvmAddress` for contracts, `BtcAddress` for a deposit address),
  and svc-symbiosis-api's producers parse. Changelly's fields stay text, as another chain's addresses.
