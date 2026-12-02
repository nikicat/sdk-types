---
status: todo
tags: [addresses, types]
---

# BTC addresses are a branded type

## Goal

Part of Tazn2s. `BtcAddress` (src/crosschain/types.ts) is the template string union
`` `bc1${string}` | `1${string}` | `3${string}` ``. Done when it is a branded type whose only constructor is its
parser (checksum checked), the fields that hold BTC addresses use it, and lint bans casts to it outside the parser.

## Next

Find the fields and functions that hold BTC addresses, then write the parser in src/addresses.ts.
