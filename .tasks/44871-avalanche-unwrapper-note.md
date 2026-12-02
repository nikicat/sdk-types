---
status: todo
tags: [configs, docs]
---

# The Avalanche Unwrapper keeps its note

## Goal

Found by svc-symbiosis-api's task Trdyrn, step 2 (2026-11-26). The API's `UNWRAP_ADDRESSES` said of Avalanche's
Unwrapper `0xBC04d4F87B1d5c83AC8a05748Bc4cc5F893B8621`: "The CREATE2 factory owns this Unwrapper and cannot call
setWrapper on it (ENG-1945)". The API now reads `ChainConfig.unwrapper`, so the note is gone. Done when it sits next
to that address in src/crosschain/config/mainnet.ts:292.
