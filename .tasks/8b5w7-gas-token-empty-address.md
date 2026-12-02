---
status: todo
tags: [unsmell-20261126-110432, types]
---

# A gas token is not spelled as an empty address

## Goal

Finding b5-24 (run 2026-11-26); catalog row: algebraic blindness.

Where: src/crosschain/types.ts:69-73 (`TokenAddress = EvmAddress | EmptyAddress`); `Token.isNative` in
src/entities/token.ts:96.

Smell: `''` means "the chain's gas token". The type's doc explains the empty value, and `Token.isNative` adds conditions
on `attributes.ton` and `attributes.solana`.

Fix: A union (`{ kind: 'gas' } | { kind: 'contract'; address: EvmAddress }`), or one `Token.isGasToken` that owns the
rule, with `''` kept only at the serialized edge.

Done when the fix is in, or the smell is consciously dropped.
