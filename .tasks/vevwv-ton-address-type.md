---
status: todo
tags: [addresses, types]
---

# TON addresses are a branded type

## Goal

Part of Tazn2s. `TonAddress` (src/crosschain/types.ts) is a union of template strings, and `Token.tonAddress` and
`attributes.ton` are `string` (sweep1-8 of the unsmell run of 2026-11-27). Done when `TonAddress` is a branded type
whose only constructor is its parser, those fields hold it, and lint bans casts to it outside the parser.

## Next

Decide the canonical form (bounceable or not, url-safe base64) and write the parser in src/addresses.ts.
