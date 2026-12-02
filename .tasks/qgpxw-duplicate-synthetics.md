---
status: todo
tags: [configs, bug]
---

# Mainnet's data lists sSIS and sUSDC once each

## Goal

Found by svc-symbiosis-api's task Trdyrn, step 2 (2026-11-26). src/crosschain/config/cache/mainnet.json lists sSIS
(`0xd747F3c877Eb2736c06DD9A852480058A24e01Ce`) and sUSDC (`0x66281EE570B0E59715eEb198C0921b0728459d09`) on chain
13863860 twice each, the second time with an original on Ethereum (`original.chainFromId: 1`), because SIS on BSC and
USDC on Telos are each listed as an original and as a synthetic. A lookup gives the first entry, and the API's route
map skips the second on purpose. Done when scripts/config-cache/builder.ts writes each synthetic once.
