---
status: todo
tags: [unsmell-20261126-110432, docs]
---

# The perp venues' comment names no deprecated table

## Goal

Finding b7-16 (run 2026-11-26); catalog row: ambiguous noun.

Where: src/crosschain/config/mainnet.ts:1106-1108.

Smell: The comment says "USDC token comes from GAS_TOKEN", which is deprecated; the perp chains' USDC is chainData's gas
token. "balances will be read from the venue API" is a plan, not a fact about the data.

Fix: Write: "// Perp venues: deposit destinations with no contracts. Their USDC is the chain's gas token (chainData)."
and delete the routing and balances clauses.

Done when the fix is in, or the smell is consciously dropped.
