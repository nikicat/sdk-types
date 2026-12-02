---
status: todo
tags: [unsmell-20261126-110432, docs]
---

# Testnet's config states no ordering rule

## Goal

Finding b7-15 (run 2026-11-26); catalog row: misleading name.

Where: src/crosschain/config/testnet.ts:33.

Smell: `// NOTE host chain is better to be first in the config` states an ordering rule that nothing reads; nothing in
the new API depends on the order of the data (user, 2026-11-25).

Fix: Delete the comment.

Done when the fix is in, or the smell is consciously dropped.
