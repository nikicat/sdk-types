---
status: todo
tags: [unsmell, types]
---

# TronTransactionData's chain id and amounts say what they hold

## Goal

Finding b2-11 (run 2026-12-09); catalog row: primitive obsession.

Where: src/crosschain/tronTypes.ts, the fields `chain_id`, `call_value` and `fee_limit` of `TronTransactionData`
(around lines 6-9).

Smell: `chain_id: number` holds a `ChainId`. `call_value: string` and `fee_limit: number` are amounts in sun, and
their unit is stated nowhere.

## Next

Type `chain_id` as `ChainId`, and give each amount a doc that states its unit (sun). The other option is a named
amount type, if the API's producer parses into one.
