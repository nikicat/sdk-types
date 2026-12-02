---
status: todo
tags: [unsmell-20261130-141623, chains, breaking]
---

# Chain holds its data's fields once

## Goal

Finding b4-5 (run 2026-11-30); catalog row: duplication.

Where: src/entities/chain.ts:15-20 (own fields `id`, `name`, `explorer`, `icons`, `kind`) and :40 (`data`).

Smell: `Chain` holds these fields twice: as its own fields and in its public `data` (`chain.id` and `chain.data.id` are
two names for one value).

Fix: The run decided KEEP for 0.1.0: getters would drop them from `{ ...chain }`, which `ChainMetadata` supports
(README, "Upgrading from 0.0.x"). Done when a later breaking release reads them from `chain.data` only, or the copies
get a Keep comment.

Done when the fix is in, or the smell is consciously dropped.
