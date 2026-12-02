---
status: todo
tags: [unsmell-20261126-110432, docs]
---

# The @ethersproject re-exports carry no consumer notes

## Goal

Finding b5-31 (run 2026-11-26); catalog row: restated code.

Where: src/index.ts:21-22.

Smell: The comment on the `getAddress` and `formatBytes32String` re-exports names what the consumers use them for.

Fix: Delete the comment.

Done when the fix is in, or the smell is consciously dropped.
