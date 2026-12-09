# @symbiosis/sdk-types

Web3-light shared layer for Symbiosis — the **types, configs, and entities** used by both the app client and the API. It deliberately bundles **no heavy chain libraries** (ethers / tronweb / @solana / @ton / @chainflip stay out), so it's a lightweight SDK that's safe to ship in the browser client.

## Layout (`src/`)

- **`entities/`** — core value objects: `Token`, `TokenAmount`, `Chain`, `ChainCatalogue` (every chain sdk-types knows), `Pair`, `Route`, `Trade`, plus the `fractions/` math (`Fraction`, `Percent`, `Price`).
- **`crosschain/config/`** — per-environment configs (`mainnet` / `testnet` / `dev` / `beta`) and their cached pool/token data.
- **`crosschain/chainData.ts`** — each chain's own data, the same in every deployment (`CHAIN_DATA`; `chainData(id)` for one).
- **`crosschain/deployment.ts`** — `Deployment` and `DeployedChain`.
- **`crosschain/deployedToken.ts`** — `DeployedToken`, `SyntheticToken` and `OmniPool`.
- **`crosschain/`** — shared API DTO types (`types.ts`), chain constants & labels, trade types/helpers, Tron types, and the deprecated `Symbiosis` client.
- **root** — `addresses.ts` (the address types of every kind and their parsers, see "Addresses"), `constants.ts`
  (`ChainId`, …), `utils.ts`, `errors.ts`, and the `index.ts` barrel.

## Deployments and chains (0.1.0)

A deployment's data is plain: `Config` → `ChainConfig` (with the chain's own data in `chain: ChainData`), and the config
cache's tokens and pools. Objects are built from this data. `Deployment.named(name)` builds a shipped deployment
(`mainnet`, `beta`, `testnet`, `dev`). `new Deployment(config, cacheData)` builds one's own, such as a deployment of a
test's local chains, or one with a consumer's own RPCs, limits or other overrides. The deployment's chains carry the
behaviour that used to read global tables, such as `chain.pairAddress(a, b)`. A `PairGraph` finds the best trades
through Uniswap V2 pairs: `new PairGraph(chain, pairs).bestTradesExactIn(amountIn, tokenOut)`, or `bestTradesExactOut`.
Its trades keep the type of the tokens they are given, such as `Token<DeployedChain>`, in their amounts and route ends.
A token carries its chain (`new Token(chain, data)`, `token.chain`), so it finds its own wrapped token without a global
table: `token.wrapped`, and `amount.wrapped` for an amount.
A token on a deployment's chain is a `TokenOnDeployedChain`, whose `chain.config` holds the deployment's setup, and
`AmountOnDeployedChain` is an amount of one.

A deployment's tokens (`DeployedToken`, `SyntheticToken`) and omni pools (`OmniPool`) are objects linked to each other.
A token holds its synthetics, and a synthetic holds its original. A token does not refer to its pool, so the deployment
finds the pool: `deployment.omniPoolOf(token)`. A pool holds its chain (`pool.chain`, a `DeployedChain`). The class docs in `crosschain/deployedToken.ts` describe their members,
such as `OmniPool.transitTokens(chainId)` and `transitToken(chainId)`.

The chain catalogue holds every chain that sdk-types has data for, including partner chains and testnets that no
deployment lists. Its chains are plain `Chain`s, without a deployment's setup. Code that covers every known chain, such
as a list of all gas tokens, reads the catalogue (`ChainCatalogue.shipped()`). Code that works with one deployment takes
its chains from that deployment (svc-symbiosis-api task cxhbd, Decisions).

The objects give the data and the relations between them. A rule that only some consumers need stays with those
consumers. A deployment's chain (`DeployedChain`) carries the deployment's setup as `config` (`chain.config.dexFee`,
`chain.config.rpc`, …). Every `Chain` has its kind (`chain.kind`).

A token's metadata (name, symbol, decimals, icons, origin, attributes) is written once, in its chain's data. It is in
`ChainData.wrappedGasToken` and in `ChainData.tokens` (the chain's other tokens), with one entry per address. A chain
gives these as tokens on itself. `chain.knownTokens()` lists them. `chain.token(address)` returns one, and errors when
the chain's data does not list the address. `chain.findToken(address)` returns `undefined` instead.

A TON or Solana token's `address` is an EVM-shaped stand-in, because the Symbiosis contracts key a token by an EVM
address and a chain id (js-sdk commit be9dd23a: "we choose this for create map in contracts"). The token's real address
on its chain is in `attributes` (`TokenAttributes`). js-sdk first kept it in lookup tables keyed by the stand-in, and
moved it onto the token in PRs #129 and #130 (WEB-2506).

A deployment refers to its tokens by address. `ChainConfig.stables` holds `{ address, symbol, deprecated? }`. Each
deployment decides for itself whether a token is deprecated. A BTC config names its token the same way, with its chain:
`BtcConfig.btc` holds `{ chainId, address, symbol }`. The symbol names the token for a reader, and a `Deployment`
errors when the symbol differs from the one in the chain's data.

The config cache keeps only what its builder learns on chain. It holds each synthetic (`SyntheticTokenEntry`) with its
name, its symbol, and its original by chain and address. It also holds the omni pools, with their tokens by address. A
synthetic's other metadata is its original's. When the synthetic's own chain lists it in its data, as Ethereum lists
symBTC, the metadata comes from that chain's data instead.

The `Deployment` numbers its tokens and its pools when it loads. It numbers the config's real tokens first, and then the
cache's synthetics. So `info.id` and the deprecated lookups by id keep the ids that the cache used to hold, except on
testnet (see below).

A deployment's token and pool data (`ConfigCacheData`) is parsed, not cast. `parseConfigCacheData(json)` returns the
data with its EVM addresses in EIP-55 form, and drops the keys it does not know. It errors on data that does not fit,
such as a pool listed twice, a pool that lists a token twice, or a synthetic without its original. Its EVM addresses
follow the rule for all data in "Addresses", except that the cache does not take a chain's own checksum, because the
cache is generated. A `Deployment` built from the data errors on a synthetic's original or a pool's token that the
deployment does not have. The error names the path in the data.

### Addresses

An EVM address has its own type, `EvmAddress`, and a value of it is always in one canonical form: 20 bytes in EIP-55
form. So `===` compares two EVM addresses correctly. `EvmAddress` is a branded string. It stays a string for JSON, ABI
encoding and logs, but only a parser makes one, so the compiler refuses plain text where an `EvmAddress` is expected.
The parsers are `chain.parseEvmAddress(text)`, and `parseEvmAddress(text)` for a chain that sdk-types does not know.

Every other kind of address is branded the same way, each with one parser. Each parser's doc lists the forms that it
takes.

| Type            | Canonical form                                          | Parser                             |
| --------------- | ------------------------------------------------------- | ---------------------------------- |
| `TronAddress`   | base58 (`T…`)                                           | `parseTronAddress`                 |
| `TonAddress`    | raw: the workchain, a colon and 64 lowercase hex digits | `parseTonAddress`                  |
| `BtcAddress`    | bech32 in lowercase, or base58check as given            | `parseBtcAddress(text, network)`   |
| `SolanaAddress` | a 32-byte key in canonical base58                       | `parseSolanaAddress`               |
| `OtherAddress`  | none, the text as given                                 | `parseOtherAddress(text, chainId)` |

So `===` is exact for every kind but `OtherAddress`.

A Tron address is in base58. `parseTronAddress` also takes the hex forms that a request sends. `TronTransactionData`'s
addresses are in base58 too, which is the form that TronWeb's triggerSmartContract takes. The encodings and their
checksums come from small libraries: `bech32` for BTC, `bs58` for Solana, and `bs58check` for Tron and for BTC's
base58check addresses.
TON's crc16 is written here. @ton/core and bitcoinjs-lib are not used, because they are whole SDKs.

`chain.parseAccountAddress(text)` parses an account's address with the parser of the chain's kind. `Chain` is generic
over its kind, `Chain<K>`, so that `chain.parseAccountAddress` gives the address type of that kind. On a chain whose
kind is not known, it gives the union of all kinds (`ChainAccountAddress`). A deployment's contracts are in EVM form on
every chain, a Tron chain included, and `chain.parseEvmAddress` parses them. The one exception is the TON portal
(`ChainConfig.tonPortal`), which is a TON address in the user-friendly form. A token's address is in EVM form too, and
`chain.parseTokenAddress` parses it. On a Tron chain, it takes a Tron address and gives its EVM form. `tronToEvmAddress`
gives the EVM form of a Tron address's 20 bytes, because Tron's contracts and calldata name an address by it.

A TON address is raw, so that one account has one spelling. The user-friendly form also carries a bounce flag, which
is not part of the account. `formatTonAddress` gives the user-friendly form where an address is shown or sent. It is
bounceable for a contract, which returns a transfer that it cannot take. It is non-bounceable for a wallet, which may
not be deployed yet.

A token's `attributes.ton` and `attributes.solana` are parsed with the rest of its chain's data. `new Token` parses the
attributes that it is given with the same schema, `tokenAttributesSchema`.

`Address` is still the text of any kind before it is parsed, as a request sends it.

A parser takes text from outside, such as a user's request, and errors with InputError when the text is not an
address of its kind. The EVM parsers take an address in lowercase, in uppercase or in EIP-55, and they always return
EIP-55, so that a Rootstock address compares equal to itself in either spelling. `chain.parseEvmAddress` also takes
the chain's own checksum (`EvmChainData.addressChecksum`), because that chain's explorers and wallets show addresses
in it. `chain.formatAddress` gives the chain's own spelling for display. Addresses are not simply lowercased, because
that would drop the checksum's check for typos.

A deployment's data is written with plain address strings (`EvmAddressText`, `` `0x${string}` ``) and parsed whole once.
Each data type is a generic over its address type, such as `ChainConfigOf<A>`. The data as written is a
`ChainConfigInput` (`ChainConfigOf<EvmAddressText>`). The type that code reads is `ChainConfig`
(`ChainConfigOf<EvmAddress>`), whose addresses are branded. `Config`, `ChainData` and the other data types follow the
same pattern. One zod schema per data type parses the written form into the parsed form, and it is checked against both
(`satisfies z.ZodType<…>`). `CHAIN_DATA` is parsed when it loads, and `new Deployment(config, cacheData)` parses its
config and its cache data. `chainDataSchema.parse(data)` parses one's own chain data for `new Chain`.

Data must give each EVM address with a checksum. That is EIP-55, or the chain's own checksum in a chain's data and in
its chain config. An address in lowercase or in uppercase is refused in data, because such text has no checksum to catch
a typo. A parser still takes such text from outside. So `chain.config.router`, `chain.data.multicall` and a token's
address are branded, and data with a bad address fails when it is loaded, with the zod issue's path. Lint refuses a cast
to an address type outside its parser.

A gas token's address stays empty (`TokenAddress` is `EvmAddress | ''`). The data gives the zero address for a missing
contract. Code compares an address with it through `ZeroEvmAddress`, a parsed constant, because a parsed address cannot
be compared with a literal.

### Upgrading from 0.1

0.2 gives every other kind of address a branded type and a parser, as 0.1 did for EVM addresses (see "Addresses").
The names that 0.2 replaces stay in 0.2 beside their replacements, and they are deprecated. So a consumer can upgrade
to 0.2 first and move to the new names later. Without them, a consumer could not upgrade until its code used the new
names. Until then, it would keep one branch on 0.1 and one on 0.2, and both would need maintenance.

Each deprecated item's doc says what it gives and names its replacement. `chain.parseAddress`, `NonEmptyAddress`,
`TonBounceableAddress` and `TonNonbounceableAddress` are as in 0.1. The other two differ from 0.1:

- `tronAddressToEvm` now takes `0x41…` hex, which 0.1 refused. It errors with InputError on a base58check address
  that is not Tron's, such as a BTC address. 0.1 turned such an address into 42 hex digits without `0x`. It also
  errors with InputError on other text that is not a Tron address, where 0.1 threw a plain `Error`.
- `token.tonAddress` now computes the bounceable user-friendly form (`EQ…`) from `token.tonContract`. 0.1 gave the
  text that the data had. The two are the same for the shipped tokens.

**The compiler reports these.**

- `TronAddress`, `TonAddress` and `BtcAddress` are branded strings, not template strings, so a string literal is no
  longer one. Parse text with the kind's parser.
- A `TonAddress` or a `BtcAddress` is no longer a `NonEmptyAddress`. A `TonAddress` is in raw form, and a `BtcAddress`
  also covers the testnet and regtest forms.
- `Address` is `string`, not a union of the address kinds.

**Behaviour that changed without a type error.**

- `token.attributes.ton` is in raw form (`0:…`), not in a user-friendly form (`EQ…` or `UQ…`). 0.1 gave the text
  that the data had. `formatTonAddress` gives the user-friendly form.
- `token.attributes.solana` is in canonical base58. 0.1 gave the text that the data had.
- `new Token` errors with InputError on an `attributes.ton` or `attributes.solana` that is not an address of its kind.
  0.1 took any text there. A chain's data or a deployment's config with such an attribute fails when it is parsed, with
  a ZodError, as other bad data does (see "Addresses").
- On a Tron chain, `new Token` now takes a token address in `0x41…` hex, which 0.1 refused. It errors with InputError
  on a Tron address that does not decode, where 0.1 threw a plain `Error`.

**Dependencies.** 0.2 adds `bech32` (^2) and `bs58` (^6).

### Upgrading from 0.0.x

To upgrade from 0.0.x straight to 0.2, read "Upgrading from 0.1" too.

Most of 0.0.x keeps working. What 0.1.0 replaces stays as a deprecated wrapper over the shipped data. The global
tables read the catalogue of every known chain, and the router tables read the shipped deployments. Each wrapper gives
what it gave before, except where the sections below say otherwise. Each one's `@deprecated` doc names its replacement.
These are deprecated:

- The global tables: `WETH`, `WETH_ONLY`, `GAS_TOKEN`, `MULTICALL_ADDRESSES`, `FACTORY_ADDRESS`, `INIT_CODE_HASH`,
  `COINGECKO_PLATFORMS`, `COINGECKO_GAS_TOKEN_IDS` and `chains`.
- The functions that read them: `getChainById`, `isFakeWETH`, `wrappedToken`, `wrappedAmount` and `Pair.getAddress`.
- The router and fee collector tables: `ONCHAIN_SWAP_ROUTERS`, `ONCHAIN_ZERO_FEE_SWAP_ROUTERS`, `MULTICALL_ROUTER_V2`,
  `LEGACY_FEE_COLLECTOR_ADDRESSES` and `LEGACY_ZERO_FEE_COLLECTOR_ADDRESSES`. Their getters are deprecated too:
  `getOnchainSwapRouter`, `getOnchainZeroFeeSwapRouter`, `getLegacyFeeCollector` and `getApprovableMetaRouter`.
  Also the types `ApprovableMetaRouter` and `OnchainSwapRouter`, whose replacement is `GatewayRouter`.
- The chain-id functions: `isEvmChainId`, `isTronChainId`, `isBtcChainId`, `isTonChainId`, `isSolanaChainId`,
  `isQuaiChainId` and `isPerpChainId`. Also `isTronToken`.
- `new Token(data)` without its chain, `new Route(pairs, input, output)` without its chain, and `new Pair(a, b)`
  without its address. Also `token.chainFrom`.
- `Trade.bestTradeExactIn`, `Trade.bestTradeExactOut` and `computeTradePriceBreakdown`.
- `ConfigCache`, `Symbiosis` and the `Id` type (a `number`).
- `normalizeRecipientAddress`, which nothing called. It has no replacement.
- `tokenEquals`.
- `MapWithDefault`, which nothing in the package uses any more. It has no replacement.
- `chain.disabled` (always false) and `chain.swappable` (always true).

`isValidRecipientAddress` is not deprecated.

**The compiler reports these.** Each is fixed where it is reported:

- `new Chain(data)` takes a parsed `ChainData` (`chainData(ChainId.X)` for a shipped chain, else
  `chainDataSchema.parse(data)`), not an object of id, name, explorer, icons and flags. A plain object with a chain's
  fields (`{ ...chain, disabled: true }`) is no longer a `Chain`: type it as `ChainMetadata`.
- `chain.evm` is gone: it said true for Solana and Quai. Use `chain.kind === 'evm'`, and decide what Solana and Quai
  should do where `evm` was read.
- A `ChainConfig` needs its chain's data in `chain`. For a shipped chain, write `chain: chainData(ChainId.X)`.
- A token's metadata is its chain's (`ChainData.tokens`, `TokenData`). `ChainConfig.stables` holds references
  (`TokenReference`: `{ address, symbol, deprecated? }`), not `TokenConstructor`s: read a stable's metadata from
  `chain.token(address)`. `ChainData.tokens` is new and optional. `ChainData.gasToken` (`GasTokenData`) has no
  `chainId`. `chain.wrappedGasToken` and `chain.gasToken` are tokens as before.
- `BtcConfig.btc` is a reference (`{ chainId, address, symbol }`), not a `Token`, in a config written by hand and in
  `deployment.config` and `Symbiosis.config` alike. Get the token from its chain:
  `deployment.chain(btc.chainId).token(btc.address)`.
- `ConfigCacheData` holds only synthetics (`SyntheticTokenEntry`, with `original: { address, chainFromId? }`) and
  omni pools whose tokens are named by address (`OmniPoolEntry`), with no ids. A token's full data with its id is its
  `DeployedToken`'s `info` (`TokenInfo`), and a pool's is `OmniPool.info` (`OmniPoolInfo`), which the `Deployment`
  builds.
- `DeployedChain.token(token)`, which was internal, is `deployedToken(token)`: `chain.token(address)` is the chain's
  token at an address.
- `new Route` takes its output token: it is no longer the last token of the path by default.
- The deprecated `new ConfigCache(data)` takes the data's config too: `new ConfigCache(data, config)`. The data no
  longer holds the real tokens, so the config is what gives them.
- A deployment's ids are typed: `TokenId`, `OmniPoolId` and `OmniPoolTokenIndex`, not `number`. Data written by
  hand goes through `parseConfigCacheData`, or straight into `new Deployment`, which parses it.
- An omni pool's `address` and `oracle` are `EvmAddress`es (`oracle` was a `string`).
- An `ApprovableMetaRouter`'s `gateway` and `executor` are `EvmAddress`es, not `Address`es.
- `token.address` is a `TokenAddress` (`EvmAddress | ''`: the contract's address, or empty for a gas token), not an
  `Address`. A variable that holds a token's address and later another kind of address needs its type written out
  (`let address: Address = token.address`).
- `pair.getOutputAmount(amount)` and `pair.getInputAmount(amount)` give a `PairSwap` (`{ amount, pairAfter }`), not a
  tuple `[amount, pair]`.
- `EvmAddress` is a branded string (see "Addresses"): a string literal or a `` `0x${string}` `` is no longer one.
  Parse text with `chain.parseEvmAddress` or `parseEvmAddress`. The text as written is an `EvmAddressText`.
- A config is written as a `ConfigInput` (with `ChainConfigInput`s), whose addresses are `EvmAddressText`s.
  `new Deployment` takes a `ConfigInput` and parses it, so `deployment.config` and `chain.config` are parsed. The
  exported `mainnet`, `beta`, `testnet` and `dev` are `ConfigInput`s; their parsed form is
  `Deployment.named(name).config`.
- `ChainConfig`'s contract fields (`metaRouter`, `metaRouterGateway`, `metaRouterExecutor`, `multicallRouter`,
  `router`, `bridge`, `synthesis`, `portal`, `pauser`, `fabric`) are `EvmAddress`es, not `Address`es, and
  `partnerFeeCollector` is one, not a `string`.
- `PAIR_ADDRESS_CACHE` is gone: a pair's address is its chain's (`chain.pairAddress(a, b)`), or passed to
  `new Pair(a, b, address)`.

**Behaviour that changed without a type error.** Check these where they apply:

- A token on a Tron chain, such as WTRX or USDT on Tron, now has a checksummed address, as every other token already
  had. Before, it kept the case it was given, or was lowercase when given in base58. Compare such addresses
  case-insensitively, or compare tokens with `equals`.
- `isEvmChainId` says false for Stellar, Cardano, Sui and Canton, which it counted as EVM because they were on no
  other list.
- A `Deployment` checks its data when it is built, and errors on data that does not fit. For instance: an address
  that does not parse, a token on a chain the config lacks, an omni pool listed twice, a token or one original's
  synthetics in two pools, or a config whose pools are not the data's in the data's order.
- The deprecated `Symbiosis` and `ConfigCache` run the same checks on data they are given. They still find a pool by
  its address in any case. `Deployment.omniPool` and `findOmniPool` compare addresses exactly, so they find no pool
  for an address that is not in EIP-55 form.
- `getZkCreate2Address` now derives the address of any zkSync Era pair. 0.0.x knew three pairs of one factory: it
  gave `undefined` for another pair of that factory, and threw for another factory.
- The testnet deployment no longer has the Bitcoin Mutiny chain, its BTC config, or the Mutiny and testnet4 BTC tokens
  (mutSymBtc, t4SymBtc, muBTC, and their synthetics), all out of service; its pool's `coinGeckoId` is `bitcoin`, as
  its config says. `ChainId.BTC_MUTINY` and `ChainId.BTC_TESTNET4` stay.
- The deprecated `chains` is read-only: writing to it, such as with `push` or `sort`, throws. In 0.0.x it was a plain
  array.
- A chain's data gives its addresses in EIP-55 form, such as a multicall or a Uniswap V2 factory that it gave in
  lowercase, and so do the deprecated `MULTICALL_ADDRESSES` and `FACTORY_ADDRESS`.
- A chain config gives every EVM address in EIP-55 form, its `stables` too. 0.0.x gave some in lowercase: Rootstock's
  contracts (`metaRouter`, `metaRouterGateway`, `bridge`, `synthesis`, `portal`, `fabric`, `multicallRouter`) and
  stables, Tron's contracts (`metaRouter`, `metaRouterGateway`, `portal`, `pauser`, `multicallRouter`, `router`), the
  `router` on Unichain and Cronos zkEVM, and the stables on about 15 other chains, such as Ethereum, BSC, Polygon,
  Arbitrum and Base. Compare such addresses as parsed `EvmAddress`es, or case-insensitively.
- A chain's `explorer` is a base URL with no trailing slash. Soneium's had one.
- An EVM address that does not parse errors with `InputError`, in `validateAndParseAddress` and in `new Token`.
  0.0.x threw a plain `Error` (`Invariant failed: …`).
- Some error messages changed. For instance, `Could not config by given chainId: …` is now
  `The deployment has no chain …`. Do not match on an error's text: tell errors apart by their class (`InputError`,
  `RoutingError`, `AmountTooLowError` and the other `SdkError`s), and where a lookup may find nothing, use the one that
  returns `undefined` (`deployment.findChain(id)`, `chain.findToken(address)`) instead of catching its error.
- `Pair.getAddress` gives the pair of the tokens' own chain. 0.0.x cached pair addresses by the tokens' addresses
  alone, so a chain whose tokens have the same addresses as another chain's, such as WETH at `0x4200…0006` on OP,
  Base and Unichain, could get the other chain's pair: it gave wrong addresses on Unichain and Boba Rinkeby.
- The data schemas (`chainDataSchema`, `chainConfigSchema`, `configSchema`, `parseConfigCacheData`, and
  `new Deployment`) error on an EVM address in lowercase or in uppercase (see "Addresses"). `parseEvmAddress` and
  `chain.parseEvmAddress` still take such text from outside.
- A chain's wrapped gas token now has the metadata from the deployments' configs, which matches the contract's `name()`.
  Twelve wrapped gas tokens get a new name, such as WETH on Ethereum, which changes from "Wrapped ETH" to "Wrapped
  Ether". Four get new icons: Ethereum's WETH, Rootstock's WRBTC, Arc's USDC and GOAT's wrapped BTC. The deprecated
  `WETH` and `WETH_ONLY` change in the same way.
- On Cronos, beta's USDC.e (`0xc21223249CA28397B4B6541dfFaEcC539BfF0c59`) has the symbol `USDC.e`, as on mainnet, not
  `USDC`.
- A real token's `info` now has its `origin`.
- The testnet deployment's token ids no longer have gaps: 3, 4, 8, 9 and 10 are 1, 2, 3, 4 and 5.
- The deprecated router and fee collector tables and their getters give checksummed addresses. 0.0.x gave some of them
  in lowercase, such as those on Tron. Compare such addresses case-insensitively.

**Dependencies.** 0.1.0 adds `zod` (^4). The published `.d.ts` use zod's types: the deployment's ids, such as
`TokenId`, are zod brands. So a consumer needs TypeScript 5.5 or newer: older TypeScript cannot parse zod 4's types,
and `skipLibCheck` does not hide a parse error.
