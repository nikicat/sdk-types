---
status: todo
tags: [chains, tokens]
---

# A chain's native coin is a token of its own (Chain.nativeToken)

## Goal

On most chains the gas token is the address-less native coin, and `Token.unwrapped` (the reverse of `wrapped`) gives
it. On Metis (1088), Stable (988) and Arc (5042) the chain data's `gasToken` is a contract (METIS at `0xDead…0000`,
USDT0 at `0x779D…3736`, USDC at `0x3600…0000`), so `unwrapped` gives that contract, while unwrapping pays out the
address-less native coin that requests name (`address: ''`). svc-symbiosis-api therefore keeps its two unwrap sites
(`swapExactIn/unwrap.ts`, `trade/wrapTrade.ts`) explicit. Done when `Chain.nativeToken` is the chain's native coin with
no address, `unwrapped` returns it, and the API's unwrap sites use `amount.unwrapped`.

## State

The native coin's own data is not in the chain data, and it may differ from the contract's: Arc's native USDC is
reported to use 18 decimals as gas while its ERC-20 interface uses 6; Stable's is unknown; Metis's is 18 for both.
Copying the contract's data would misstate amounts (by 10¹² on Arc).

## Next

Verify each chain's native-coin decimals (and symbol and name) from its documentation and a live RPC check: compare
`eth_getBalance` with the gas-token contract's `balanceOf` for one account. Then add an optional `nativeToken` entry to
`ChainData` for chains whose gas token is a contract, and build `Chain.nativeToken` from it (the gas token itself
elsewhere).
