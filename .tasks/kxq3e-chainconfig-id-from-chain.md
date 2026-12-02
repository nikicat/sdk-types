---
status: todo
tags: [unsmell-20261126-110432, configs, breaking]
---

# ChainConfig reads its id from its chain

## Goal

Finding cross-32 (run 2026-11-26); catalog row: duplicated knowledge.

Where: src/crosschain/types.ts:343 (`ChainConfigOf.id`), src/crosschain/deployment.ts:54 (the runtime check),
src/crosschain/chainData.test.ts, every chain entry of the configs, README.

Smell: "`ChainConfig.id` equals `chain.id`" is spread over the type, a runtime check, a test, every config entry (which
spells the id twice: `id` and `chain: chainData(id)`) and README.

Fix: A config no longer writes `id`; it is read as `chain.id`, and the check, the test and the copies go.

The run marked it ASK: the fix waits on the user's choice.

Done when the fix is in, or the smell is consciously dropped.
