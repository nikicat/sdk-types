---
status: todo
tags: [unsmell-20261126-110432, configs, breaking]
---

# A missing contract is an absent field

## Goal

Finding b7-21 (run 2026-11-26); catalog row: algebraic blindness.

Where: src/crosschain/types.ts (`ChainConfigOf`: router, bridge, synthesis, portal, fabric, metaRouter, …); data such as
src/crosschain/config/mainnet.ts:134-142.

Smell: `ChainConfig` spells a missing contract two ways: the old fields hold the zero address (it appears 148 times in
mainnet.ts and 120 in beta.ts), while the newer ones (`unwrapper?`, `onchainSwapRouter?`, `legacyFeeCollector?`, …) are
left out. A reader must know which convention each field follows.

Fix: The old contract fields become optional, a missing contract is undefined everywhere, the data drops its
zero-address lines, and the consumers type-check against it.

Done when the fix is in, or the smell is consciously dropped.
