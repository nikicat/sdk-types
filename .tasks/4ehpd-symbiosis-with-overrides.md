---
status: todo
tags: [unsmell-20261130-141623, deprecated]
---

# The deprecated Symbiosis constructor builds its config with one function

## Goal

Finding b6-13 (run 2026-11-30); catalog row: mixed altitude.

Where: src/crosschain/symbiosis.ts:26-59 (the `Symbiosis` constructor).

Smell: The constructor orders its steps with the override merge written inline between them. The merge mutates a
`structuredClone` of the shipped config, and the object holds a mutable runtime `cache` beside the immutable deployment.

Fix: A `withOverrides(config, overrideConfig): ConfigInput` that builds the result with spreads; the constructor calls
it. Tqrmch deletes the class later, which would make this moot.

Done when the fix is in, or the smell is consciously dropped.
