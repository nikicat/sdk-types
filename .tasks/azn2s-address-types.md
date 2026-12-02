---
status: blocked
deps: [T540ny, Tvevwv, Tk5q30, Tggqzt, Tf1fhd]
tags: [addresses, types]
---

# Address types that the compiler enforces

## Goal

Every address kind is a type that holds one canonical form, so that comparing two addresses with `===` is always right
and an address that was not parsed cannot reach code that needs one. Done when each address kind is a branded type
with one parser as its only constructor, the data and the config cache are parsed into those types, casts to them are
banned outside the parsers, and svc-symbiosis-api builds on them.

## Decisions

- Solana (2026-12-01): svc-symbiosis-api's Changelly keys (its commit for task Trdyrn's step 2e) brand a
  `SolanaAddress` (`parseSolanaAddress`: a 32-byte key in canonical base58) and parse `token.solAddress` and
  `token.tonAddress` where it needs them, since both are `string` here. The brand moves here with the other kinds.
- Branded strings (user, 2026-11-27): `EvmAddress = Brand<`0x${string}`, 'evm'>`, and so on for each kind. They cost
  nothing at runtime and stay strings for JSON, ABI encoding and logs. A check with TypeScript 5.9 showed that the
  compiler rejects comparing two kinds (TS2367), assigning a literal or a template-typed string without parsing, and
  passing one kind where another is required. It still allows comparing with a plain `string`, which only exists
  before parsing; a typed lint rule can forbid that too.
- One canonical form per kind: EIP-55 for EVM. A chain's own checksum (EIP-1191 on Rootstock,
  `EvmChainData.addressChecksum`) is taken by `chain.parseAddress` and given only for display (`chain.formatAddress`, a
  plain string). Tron: base58, version byte 0x41 checked.
- It lands in sdk-types 0.1.0 (symbiosis-finance/sdk-types#31), before that release, so the change to `EvmAddress`
  ships with 0.1.0's other breaking changes; svc-symbiosis-api adapts in its PR #262, with its task Thtyxe (Rootstock
  addresses), which becomes a case of this one (user, 2026-11-27).
- Data literals stay plain and are branded when parsed (user, 2026-11-27, option 1): a deployment's data is written
  with `` `0x${string}` `` strings, and one zod schema per data type parses it whole when the `Deployment` or `Chain`
  is built, giving the written type (`z.input`) and the branded type code reads (`z.output`). Rejected: an `evm('0x…')`
  helper at each of the data's literals, which rewrites hundreds of lines.
- The piecemeal fixes that the unsmell run of 2026-11-27 proposed for `string`-typed address helpers are done here
  instead, in the final shape (user, 2026-11-27). The run's findings are in
  `.git/unsmell/20261127-125751/findings/sweep-1.yaml` (local only).

## State

The EVM kind is done: e9f6c49 brands `EvmAddress` (src/addresses.ts: the brand, `EvmAddressText`, `parseEvmAddress`,
`evmAddressSchema`, `withChainChecksum`), parses `CHAIN_DATA` and `new Deployment`'s data once, adds
`Chain.formatAddress`, and has ESLint ban casts outside src/addresses.ts; 0a2217f makes data refuse an EVM address
without a checksum. The design is in README ("Addresses"). The EVM sweep findings are fixed: pairAddresses.ts has no
casts, and the EVM check lives once, in src/addresses.ts. The published `.d.ts` keeps its field docs: the data types
are written by hand and the schemas `satisfies` them (dist/esm/crosschain/types.d.ts, 790 lines at 8d1dba4).

Left, one subtask each: Tron (T540ny), TON (Tvevwv), BTC (Tk5q30), Solana (Tggqzt), and checking the other consumers
against the branded `EvmAddress` (Tf1fhd).
