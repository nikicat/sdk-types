---
status: todo
tags: [unsmell-20261126-110432, chains]
---

# ChainData says "none" by leaving multicall and gasTokenId out

## Goal

Findings cross-30, b6-5, b6-7 (run 2026-11-26); catalog row: split protocol.

Where: src/crosschain/chainData.ts:526, :578, :1642 (`multicall` of HECO, OKEX and Solana) and :2351 (Tempo's
`coinGecko.gasTokenId`); readers in src/crosschain/constants.ts:20 (`MULTICALL_ADDRESSES`) and :40
(`COINGECKO_GAS_TOKEN_IDS`).

Smell: The data spells "none" as the zero address for three multicalls and as `''` for Tempo's CoinGecko gas token id,
while both fields are optional and absent on other chains. The deprecated tables then list the zero address and `''` as
values: writer and reader agree on a sentinel that neither states.

Fix: The data leaves the field out. The deprecated tables keep 0.0.x's values only if the user wants them kept (one
named exception each).

The run marked it ASK: the fix waits on the user's choice.

Done when the fix is in, or the smell is consciously dropped.
