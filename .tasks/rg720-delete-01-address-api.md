---
status: blocked
deps: [Tf1fhd]
tags: [unsmell, addresses, breaking]
---

# Delete 0.1's deprecated address API in a major release

## Goal

Finding b1-7 (run 2026-12-09); catalog row: speculative generality.

Where: 0.2 keeps 0.1's address API beside its own names, deprecated:

- `tronAddressToEvm` in src/addresses.ts (string in, lowercase 0x string out). Its replacement is
  `tronToEvmAddress(parseTronAddress(text))`.
- `chain.parseAddress` in src/entities/chain.ts, which is `chain.parseEvmAddress`. The replacements are
  `chain.parseEvmAddress` and `chain.parseAccountAddress`.
- `token.tonAddress` in src/entities/token.ts (the bounceable user-friendly form). The replacement is
  `token.tonContract`, with `formatTonAddress` for display.
- The types `NonEmptyAddress`, `TonBounceableAddress` and `TonNonbounceableAddress` at the end of src/addresses.ts.

Smell: Nothing plans their removal. Tqrmch lists only 0.0.x's wrappers, so these would stay for good.

Done when they are gone in a major release, with README's "Upgrading from 0.1" section.

## Next

Wait until the consumers use 0.2's names (Tf1fhd, and svc-symbiosis-api). Then delete the items above, their tests
and their README entries in one breaking release.
