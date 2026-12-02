---
status: todo
tags: [addresses, types]
---

# Tron addresses are a branded type

## Goal

Part of Tazn2s. `TronAddress` (src/crosschain/types.ts) is the template string `` `T${string}` ``. Done when it is a
branded type whose only constructor is `parseTronAddress` (base58, version byte 0x41 checked), the Tron fields are
typed with it, lint bans casts to it outside its parser, and `tronAddressToEvm`'s bugs are fixed.

## State

Found by the unsmell run of 2026-11-27 (`.git/unsmell/20261127-125751/findings/sweep-1.yaml`, local only; ids below),
still true at 8d1dba4:

- **Bugs in `tronAddressToEvm`** (src/crypto/tronAddress.ts): it does not check the 0x41 version byte, so a Bitcoin
  address `1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa` gives `0062e9…8f18`, 42 hex digits without `0x` (sweep1-2); its `0x`
  check has the `i` flag, so `0X…` comes back unchanged (sweep1-3). That regex is also a third copy of the EVM-address
  check, which src/addresses.ts owns. Only the API's coingecko code calls sdk-types' copy; the API's other Tron callers
  use its own TronWeb copy (chainUtils/tron.ts).
- **`string`-typed Tron addresses**: `tronAddressToEvm` returns `string` (sweep1-1); `contract_address` and
  `owner_address` in src/crosschain/tronTypes.ts are Tron addresses (sweep1-9). Parameters that take raw text stay
  `string` (sweep1-7).
- **tronAddress.ts's comments**: a false one ("hexlify (already a dep, used in pair.ts)"), history narration, and a
  copy of the empty-address fact that `TokenAddress` owns (sweep1-6); the file and its test are not formatted by
  .prettierrc (sweep1-14).

## Next

Add the brand and `parseTronAddress` to src/addresses.ts, rewrite `tronAddressToEvm` on it with both bugs fixed, type
tronTypes.ts's fields, extend the cast ban, and update README ("Addresses").
