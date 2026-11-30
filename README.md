# @symbiosis/sdk-types

Web3-light shared layer for Symbiosis — the **types, configs, and entities** used by both the app client and the API. It deliberately bundles **no heavy chain libraries** (ethers / tronweb / @solana / @ton / @chainflip stay out), so it's a lightweight SDK that's safe to ship in the browser client.

## Layout (`src/`)

- **`entities/`** — core value objects: `Token`, `TokenAmount`, `Chain`, `Pair`, `Route`, `Trade`, plus the `fractions/` math (`Fraction`, `Percent`, `Price`).
- **`crosschain/config/`** — per-environment configs (`mainnet` / `testnet` / `dev` / `beta`) and their cached pool/token data.
- **`crosschain/chainData.ts`** — each chain's own data, the same in every deployment (`CHAIN_DATA`; `chainData(id)` for one).
- **`crosschain/deployment.ts`** — `Deployment` and `DeployedChain`.
- **`crosschain/deployedToken.ts`** — `DeployedToken`, `SyntheticToken` and `OmniPool`.
- **`crosschain/`** — shared API DTO types (`types.ts`), chain constants & labels, trade types/helpers, Tron types, and the deprecated `Symbiosis` client.
- **`crypto/`** — pure address helpers (e.g. `tronAddress`, base58 ↔ EVM).
- **root** — `constants.ts` (`ChainId`, …), `utils.ts`, `errors.ts`, and the `index.ts` barrel.

## Deployments and chains (0.1.0)

A deployment's data is plain: `Config` → `ChainConfig` (with the chain's own data in `chain: ChainData`), and the
config cache's tokens and pools. Objects are built from it: `Deployment.named(name)` for a shipped one (`mainnet`,
`beta`, `testnet`, `dev`), or `new Deployment(config, cacheData)` for one's own, such as a test's local chains or a
config with a consumer's own overrides. Its chains carry the behaviour that used to read global tables, such as
`chain.pairAddress(a, b)`. A `PairGraph` finds the best trades through Uniswap V2 pairs:
`new PairGraph(chain, pairs).bestTradesExactIn(amountIn, tokenOut)`, or `bestTradesExactOut`. A token carries its
chain (`new Token(chain, data)`, `token.chain`), so it wraps itself: `token.wrapped` and `amount.wrapped`.

A deployment's tokens (`DeployedToken`, `SyntheticToken`) and omni pools (`OmniPool`) are objects linked to each
other. A token holds its synthetics, and a synthetic holds its original. A token does not refer to its pool, so the
deployment finds the pool: `deployment.omniPoolOf(token)`. The class docs in `crosschain/deployedToken.ts` describe
their members, such as `OmniPool.transitTokens(chainId)` and `transitToken(chainId)`.

The objects give the data and the relations, not every consumer's rule. A deployment's chain (`DeployedChain`)
carries the deployment's setup as `config` (`chain.config.dexFee`, `chain.config.rpc`, …). Every `Chain` has its
kind (`chain.kind`). A deployment with other RPCs or limits is a `new Deployment` of that config.

A token's metadata (name, symbol, decimals, icons, origin, attributes) is written once, in its chain's data:
`ChainData.wrappedGasToken` and `ChainData.tokens` (the chain's other tokens), one entry per address. A chain gives them
as tokens on itself: `chain.knownTokens()`, `chain.token(address)`, which errors for an address its data does not list,
and `chain.findToken(address)`. A deployment refers to its tokens by address: `ChainConfig.stables` holds `{ address,
symbol, deprecated? }`, and whether a token is deprecated is the deployment's own. The symbol names the token for a
reader, and a Deployment errors when it is not the symbol in the chain's data. The config cache keeps only what its
builder learns on chain: each synthetic (`SyntheticTokenEntry`) with its name and symbol and its original by chain and
address, and the omni pools with their tokens by address. A synthetic's other metadata is its original's, or its chain's
when its chain's data lists it (symBTC on Ethereum). The `Deployment` numbers its tokens when it loads (the config's
real tokens, then the cache's synthetics) and its pools, so `info.id` and the deprecated lookups by id keep the ids the
cache used to hold (except on testnet, see below).

A deployment's token and pool data (`ConfigCacheData`) is parsed, not cast. `parseConfigCacheData(json)` errors on
data that does not fit. Its EVM addresses come out in EIP-55 form. It errors on a pool that lists a token twice, on a
synthetic without its original, and on an EVM address without a valid EIP-55 checksum, in lowercase included. It
takes no chain's own checksum, since the cache is generated. It drops the keys it does not know. A `Deployment` built of the data
errors, with the path, on a synthetic's original or a pool's token that the deployment does not have.

### Addresses

Each kind of address is its own type, and a value of it is always in that kind's one canonical form, so `===` compares
two addresses of a kind correctly, and the compiler refuses to compare or mix two kinds. The types are branded strings:
they stay strings for JSON, ABI encoding and logs, but only a parser makes one.

| Type                                        | Canonical form                | Parser                                                                                     |
| ------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------ |
| `EvmAddress`                                | 20 bytes in EIP-55 form       | `chain.parseAddress(text)`, or `parseEvmAddress(text)` for a chain sdk-types does not know |
| `TronAddress`                               | base58 with version byte 0x41 | `parseTronAddress(text)`; `tronToEvm` and `evmToTron` convert                              |
| `TonAddress`, `BtcAddress`, `SolanaAddress` | each chain's own form         | one parser each                                                                            |

A parser takes text from outside, such as a user's request, and errors when the text is not an address of its kind. An
EVM parser takes the address in lowercase, in uppercase, in EIP-55, or in the chain's own checksum
(`EvmChainData.addressChecksum`), because that chain's explorers and wallets show addresses in it. It always returns
EIP-55, so that a Rootstock address compares equal to itself in either spelling. `chain.formatAddress` gives the
chain's own spelling for display. Addresses are not simply lowercased, because that would drop the checksum's check
for typos.

A deployment's data is written with plain address strings (`EvmAddressText`, `` `0x${string}` ``) and parsed whole
once. Each data type is one generic type in its address type, such as `ChainConfigOf<A>`: the data as written is
`ChainConfigInput` (`ChainConfigOf<EvmAddressText>`), and the type code reads is `ChainConfig`
(`ChainConfigOf<EvmAddress>`, with branded addresses); likewise `Config`, `ChainData` and the rest. One zod schema per
data type parses the one into the other, and is checked against both (`satisfies z.ZodType<…>`). `CHAIN_DATA` is parsed when it loads, `new Deployment(config, cacheData)` parses its config,
and `chainDataSchema.parse(data)` parses a chain's data of one's own for `new Chain`. A chain's data and its chain
config take the chain's own checksum too. Data must give each address with a checksum: lowercase or uppercase text,
which a parser of outside text takes, is refused in data, since it has no checksum to catch a typo. So `chain.config.router`, `chain.data.multicall` and a token's address are
branded, and data with a bad address fails when it is loaded, with the zod issue's path. A cast to an address type
outside its parser is refused by lint. A token keeps a gas token's empty address (`TokenAddress` is
`EvmAddress | ''`). Code compares with the zero address that the data gives for a missing contract through
`ZeroEvmAddress`, a parsed constant, since a parsed address cannot be compared with a literal.

### Upgrading from 0.0.x

Most of 0.0.x keeps working. What 0.1.0 replaces stays as a deprecated wrapper over the shipped deployments' data.
It gives what it gave before, except where the sections below say otherwise. Each one's `@deprecated` doc names its
replacement. These are deprecated:

- The global tables: `WETH`, `GAS_TOKEN`, `MULTICALL_ADDRESSES`, `FACTORY_ADDRESS`, `INIT_CODE_HASH`,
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
- `normalizeRecipientAddress`.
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
  `chain.token(address)`. `ChainData.tokens` is new and optional, and `ChainData.gasToken` has no
  `chainId` (`GasTokenData`); `chain.wrappedGasToken` and `chain.gasToken` are tokens as before.
- `ConfigCacheData` holds only synthetics (`SyntheticTokenEntry`, with `original: { address, chainFromId? }`) and
  omni pools whose tokens are named by address (`OmniPoolEntry`), with no ids. A token's full data with its id is its
  `DeployedToken`'s `info` (`TokenInfo`), and a pool's is `OmniPool.info` (`OmniPoolInfo`), which the `Deployment`
  builds.
- `DeployedChain.token(token)`, which was internal, is `deployedToken(token)`: `chain.token(address)` is the chain's
  token at an address.
- `new Route` takes its output token: it is no longer the last token of the path by default.
- A deployment's ids are typed: `TokenId`, `OmniPoolId` and `OmniPoolTokenIndex`, not `number`. Data written by
  hand goes through `parseConfigCacheData`.
- An omni pool's `address` and `oracle` are `EvmAddress`es (`oracle` was a `string`).
- An `ApprovableMetaRouter`'s `gateway` and `executor` are `EvmAddress`es, not `Address`es.
- `token.address` is a `TokenAddress` (`EvmAddress | ''`: the contract's address, or empty for a gas token), not an
  `Address`. A variable that holds a token's address and later another kind of address needs its type written out
  (`let address: Address = token.address`).
- `pair.getOutputAmount(amount)` and `pair.getInputAmount(amount)` give a `PairSwap` (`{ amount, pairAfter }`), not a
  tuple `[amount, pair]`.
- `EvmAddress` is a branded string (see "Addresses"): a string literal or a `` `0x${string}` `` is no longer one.
  Parse text with `chain.parseAddress` or `parseEvmAddress`. The text as written is an `EvmAddressText`, which is also
  the EVM member of `Address`.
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
- The deprecated `Symbiosis` and `ConfigCache` run the same checks on data they are given. For `ConfigCache`, every
  chain must also be one that sdk-types knows.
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
- Some error messages changed. For instance, `Could not config by given chainId: …` is now
  `The deployment has no chain …`. Do not match on an error's text: tell errors apart by their class (`InputError`,
  `RoutingError`, `AmountTooLowError` and the other `SdkError`s), and where a lookup may find nothing, use the one that
  returns `undefined` (`deployment.findChain(id)`, `chain.findToken(address)`) instead of catching its error.
- `Pair.getAddress` gives the pair of the tokens' own chain. 0.0.x cached pair addresses by the tokens' addresses
  alone, so a chain whose tokens have the same addresses as another chain's, such as WETH at `0x4200…0006` on OP,
  Base and Unichain, could get the other chain's pair: it gave wrong addresses on Unichain and Boba Rinkeby.
- The data schemas (`chainDataSchema`, `chainConfigSchema`, `configSchema`, `parseConfigCacheData`, and
  `new Deployment`) error on an EVM address in lowercase or in uppercase: data gives each address with its EIP-55
  checksum, or with its chain's own. `parseEvmAddress` and `chain.parseAddress` still take such text from outside.
- A chain's wrapped gas token has the metadata of the deployments' configs, which matches the contract's `name()`:
  12 change their name, such as WETH on Ethereum from "Wrapped ETH" to "Wrapped Ether", and 4 their icons (Ethereum's
  WETH, Rootstock's WRBTC, Arc's USDC, GOAT's wrapped BTC). So do the deprecated `WETH` and `WETH_ONLY`. On Cronos, beta's
  USDC.e (`0xc21223249CA28397B4B6541dfFaEcC539BfF0c59`) is `USDC.e`, as on mainnet, not `USDC`. A real token's `info`
  has its `origin`.
- The testnet deployment's token ids no longer have gaps: 3, 4, 8, 9 and 10 are 1, 2, 3, 4 and 5.
- The deprecated router and fee collector tables and their getters give checksummed addresses. 0.0.x gave some of them
  in lowercase, such as those on Tron. Compare such addresses case-insensitively.

**Dependencies.** 0.1.0 adds `zod` (^4) and `@ethersproject/constants`. The published `.d.ts` use zod's types: the
deployment's ids, such as `TokenId`, are zod brands. So a consumer needs TypeScript 5.5 or newer: older TypeScript
cannot parse zod 4's types, and `skipLibCheck` does not hide a parse error.
