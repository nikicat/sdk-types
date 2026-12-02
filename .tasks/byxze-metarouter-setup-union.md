---
status: todo
tags: [unsmell-20261126-110432, configs, types]
---

# The metaRouter setup cannot be in an impossible state

## Goal

Findings b7-7, b7-17 (run 2026-11-26); catalog row: algebraic blindness.

Where: src/crosschain/config/mainnet.ts:1590-1700 (Robinhood, Stable, Arc and X Layer; the copied comment at :1611 and
:1687); `ChainConfigOf.metaRouterExecutor` in src/crosschain/types.ts:356.

Smell: On the four new-metaRouter-only chains, `approvableMetaRouter` is `{ gateway: metaRouter, executor:
metaRouterExecutor }` of the same entry, so each address is written three times and the executor twice.
"New-metaRouter-only" has no name in the type; the cache builder re-derives it, and the same 3-line comment, which
restates `metaRouterExecutor`'s doc, is written on Robinhood and X Layer (b7-17) and missing on Stable and Arc.

Fix: Option (a): the metaRouter setup becomes a union of the legacy and the new-only setup, and the comments and the
builder's predicate go. Option (b): the data omits `approvableMetaRouter` where it equals the others, and
`DeployedChain` has one getter that gives it either way.

The run marked it ASK: the fix waits on the user's choice.

Done when the fix is in, or the smell is consciously dropped.
