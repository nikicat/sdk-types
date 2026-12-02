---
status: todo
tags: [addresses, types]
---

# Solana addresses are a branded type

## Goal

Part of Tazn2s. sdk-types has no `SolanaAddress`, and `Token.solAddress` and `attributes.solana` are `string`.
svc-symbiosis-api brands its own (`parseSolanaAddress`: a 32-byte key in canonical base58) and parses `token.solAddress`
where it needs it. Done when the brand and its parser live in sdk-types' src/addresses.ts, the token's Solana fields
hold it, lint bans casts to it outside the parser, and the API imports it instead of its own.

## Next

Move the API's `SolanaAddress` and `parseSolanaAddress` here, with their tests.
