---
status: todo
tags: [unsmell-20261130-141623, configs]
---

# fallbackReceiver and revertableAddress.default are one rule or two

## Goal

Findings b9-20, same as b9-10 (run 2026-11-30); catalog row: duplication.

Where: src/crosschain/config/mainnet.ts:85-89, beta.ts:77-81, testnet.ts:25-29, dev.ts:19-23.

Smell: `fallbackReceiver` equals `revertableAddress.default` in all four configs (0x67f9… in mainnet and beta, 0x1b5D…
in testnet and dev). Whether that is one rule (the fallback receiver is the default revert address) or a coincidence is
recorded nowhere.

Fix: If it is one rule, `Config` states the address once and derives the other; otherwise nothing changes. Needs the
user's answer.

Done when the fix is in, or the smell is consciously dropped.
