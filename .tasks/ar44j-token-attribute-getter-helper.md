---
status: todo
tags: [unsmell, tokens]
---

# Token's TON and Solana getters share one helper

## Goal

Finding b2-9 (run 2026-12-09); catalog row: duplication.

Where: src/entities/token.ts, the getters `tonContract` and `solAddress` (around lines 172-200).

Smell: Both getters write the same shape: read an attribute, or throw. Each throws a plain `Error`, not the project's
`SdkError`. The message names the token by `${this.name}`, so a token without a name gives "undefined has no ton
address".

## Next

Add one private helper that returns the attribute of the given kind, or throws `SdkError` naming the token by
`toString()`. Both getters call it.
