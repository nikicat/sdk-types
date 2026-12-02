---
status: todo
tags: [unsmell-20261126-110432, configs]
---

# The cache builder does not skip symBTC by its address

## Goal

Finding b7-25 (run 2026-11-26); catalog row: split protocol.

Where: scripts/config-cache/builder.ts:41-42 and :120 (`SYM_BTC_ON_ETHEREUM`); the stable at
src/crosschain/config/mainnet.ts:178 and beta.ts:166.

Smell: The builder skips the portal whitelist check for one literal address, symBTC on Ethereum, which the configs
already list as a stable. The rule about a config token lives in the generator, keyed by a copy of its address.

Fix: The stable carries the fact (for example a synthetic flag or a dedicated origin), and the builder skips by that
field.

Done when the fix is in, or the smell is consciously dropped.
