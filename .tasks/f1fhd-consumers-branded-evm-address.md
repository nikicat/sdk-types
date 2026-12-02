---
status: todo
tags: [addresses, release]
---

# The other consumers build against the branded EvmAddress

## Goal

Part of Tazn2s. `EvmAddress` became a branded type in e9f6c49, and data refuses an EVM address without a checksum
(0a2217f). Done when web-app, explorer-private, intent-solver and tron-bridge-app have been checked against this
branch's build, as for 0.1.0's other breaks, and what they need is recorded or fixed.

## State

svc-symbiosis-api (feat/in-process-app) and depository (nb/solver-on-svc-symbiosis-api) already depend on this branch.
The four repos above have not been checked.

## Next

Build each one against `github:nikicat/sdk-types#feat/deployment-objects` and list its type errors.
