---
status: blocked
deps: [Tf1fhd]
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
- TON's canonical form is the raw `workchain:hex` (user, 2026-12-07): one spelling per account, so `===` is exact. The
  parser takes the raw form and the user-friendly forms (bounceable or not, url-safe or not), and a formatter gives the
  friendly form where an address is shown or sent. Rejected: the bounceable url-safe form, whose bounce flag is not
  part of the account.
- Checksums come from small libraries (user, 2026-12-07): `bech32` for BTC and `bs58` for Solana join `bs58check`;
  TON's crc16 is written here. Rejected: @ton/core and bitcoinjs-lib, which are whole SDKs.
- Tron's canonical form stays base58 (user, 2026-12-07). Its parser also takes the hex form a request sends (`41…`,
  `0x41…`, or the 0x EVM form of its 20 bytes), and `tronToEvmAddress` gives the EIP-55 form that calldata uses.
- `OtherAddress` is the one kind without a canonical form (user, 2026-12-07). It covers the chains that sdk-types has no
  parser for, such as Monero, XRP, Bitcoin Cash and Sui: the parser checks the chain's address format and no checksum,
  keeps the text as given, and takes any non-empty text on a chain with no known format. So `===` is exact for every
  other kind, and not for `OtherAddress`. Rejected: normalizing the formats sdk-types knows, which would still leave the
  other chains without one.
- One canonical form per kind: EIP-55 for EVM. A chain's own checksum (EIP-1191 on Rootstock,
  `EvmChainData.addressChecksum`) is taken by `chain.parseEvmAddress` and given only for display (`chain.formatAddress`, a
  plain string). Tron: base58, version byte 0x41 checked.
- It lands in sdk-types 0.1.0 (symbiosis-finance/sdk-types#31), before that release, so the change to `EvmAddress`
  ships with 0.1.0's other breaking changes; svc-symbiosis-api adapts in its PR #262, with its task Thtyxe (Rootstock
  addresses), which becomes a case of this one (user, 2026-11-27).
- Data literals stay plain and are branded when parsed (user, 2026-11-27, option 1): a deployment's data is written
  with `` `0x${string}` `` strings, and one zod schema per data type parses it whole when the `Deployment` or `Chain`
  is built, giving the written type (`z.input`) and the branded type code reads (`z.output`). Rejected: an `evm('0x…')`
  helper at each of the data's literals, which rewrites hundreds of lines.
- 0.1's address API stays, deprecated, beside 0.2's names (user, 2026-12-09). A consumer that upgrades to 0.2.0 late
  would otherwise need a branch on 0.1 and one on 0.2, and both would need maintenance. Removing the old names is
  Trg720.
- The piecemeal fixes that the unsmell run of 2026-11-27 proposed for `string`-typed address helpers are done here
  instead, in the final shape (user, 2026-11-27). The run's findings are in
  `.git/unsmell/20261127-125751/findings/sweep-1.yaml` (local only).

## State

Every kind is branded on branch `feat/address-types`, from 0.1.0: `TronAddress`, `TonAddress`, `BtcAddress`,
`SolanaAddress` and `OtherAddress` join `EvmAddress` in src/addresses.ts, each with one parser. `Chain` is generic over its
kind (`Chain<K>`, narrowed by `chain.isKind`). `chain.parseAccountAddress` picks the parser of the chain's kind and gives
that kind's type, and `chain.parseEvmAddress` parses a deployment's contracts. `tronToEvmAddress` takes a `TronAddress` and
gives an `EvmAddress`; the old src/crypto/tronAddress.ts is gone. `token.tonContract` gives a token's TON address in raw
form. A token's `attributes.ton` and `attributes.solana` are parsed when the token is built and checked when the data
loads. `TronTransactionData`'s fields stay `string`. README ("Addresses") has the table of kinds.

0.1's names stay, deprecated, and README ("Upgrading from 0.1") says which of them differ from 0.1, and how.

Left: checking the other consumers (Tf1fhd), and svc-symbiosis-api moving to these types, its own `SolanaAddress`
included, once this is released.
