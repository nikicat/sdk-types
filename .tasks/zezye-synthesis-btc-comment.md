---
status: todo
tags: [unsmell-20261126-110432, docs]
---

# The SynthesisBTC comment reads once

## Goal

Finding b7-26 (run 2026-11-26); catalog row: compressed doc.

Where: src/crosschain/config/mainnet.ts:99 and src/crosschain/config/beta.ts:88.

Smell: "SynthesisBTC of this portal; Ethereum's chain synthesis stays for QUAI" joins two ideas with a semicolon, and
the second has to be read twice: Ethereum's `ChainConfig.synthesis` remains the one QUAI routes use.

Fix: Write: "The SynthesisBTC contract of this portal. Ethereum's ChainConfig.synthesis is a different contract, which
QUAI routes use."

Done when the fix is in, or the smell is consciously dropped.
