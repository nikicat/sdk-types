import { describe, expect, expectTypeOf, it } from 'vitest'

import type {
    BtcAddress,
    ChainAccountAddress,
    EvmAddress,
    OtherAddress,
    SolanaAddress,
    TonAddress,
    TronAddress,
} from '../addresses'
import { ChainId } from '../constants'
import type { DeployedChain } from '../crosschain/deployment'
import { InputError } from '../errors'
import { ChainCatalogue } from './chainCatalogue'

const catalogue = ChainCatalogue.shipped()
const EVM = '0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed'
const BTC = 'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4'

describe('Chain.parseAccountAddress', () => {
    it("parses with the parser of the chain's kind", () => {
        // An address in Rootstock's EIP-1191 spelling parses to its EIP-55 form.
        expect(
            catalogue.chain(ChainId.RSK_MAINNET).parseAccountAddress('0x5aaEB6053f3e94c9b9a09f33669435E7ef1bEAeD')
        ).toBe(EVM)
        expect(
            catalogue.chain(ChainId.TRON_MAINNET).parseAccountAddress('0x891cdb91d149f23b1a45d9c5ca78a88d0cb44c18')
        ).toBe('TNUC9Qb1rRpS5CbWLmNMxXBjyFoydXjWFR')
        expect(
            catalogue.chain(ChainId.TON_MAINNET).parseAccountAddress('EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs')
        ).toMatch(/^0:[0-9a-f]{64}$/)
        expect(
            catalogue.chain(ChainId.BTC_MAINNET).parseAccountAddress('BC1QW508D6QEJXTDG4Y5R3ZARVARY0C5XW7KV8F3T4')
        ).toBe(BTC)
        expect(
            catalogue.chain(ChainId.SOLANA_MAINNET).parseAccountAddress('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v')
        ).toBe('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v')
        expect(catalogue.chain(ChainId.XRP_MAINNET).parseAccountAddress('rHb9CJAWyB4rj91VRWn96DkukG4bwdtyTh')).toBe(
            'rHb9CJAWyB4rj91VRWn96DkukG4bwdtyTh'
        )
        // A perp venue's account is an EVM address.
        expect(
            catalogue
                .chain(ChainId.HYPERLIQUID_PERP_MAINNET)
                .parseAccountAddress('0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed')
        ).toBe(EVM)
    })

    it("refuses an address of another kind than the chain's", () => {
        expect(() => catalogue.chain(ChainId.BTC_MAINNET).parseAccountAddress(EVM)).toThrow(InputError)
        expect(() => catalogue.chain(ChainId.ETH_MAINNET).parseAccountAddress(BTC)).toThrow(InputError)
        expect(() => catalogue.chain(ChainId.XRP_MAINNET).parseAccountAddress('not an XRP address')).toThrow(InputError)
    })

    it('refuses on Tron the 0x form of an address with a case flipped, which breaks its EIP-55 checksum', () => {
        const tron = catalogue.chain(ChainId.TRON_MAINNET)
        expect(tron.parseAccountAddress('0x891cdb91d149f23B1a45D9c5Ca78a88d0cB44C18')).toBe(
            'TNUC9Qb1rRpS5CbWLmNMxXBjyFoydXjWFR'
        )
        expect(() => tron.parseAccountAddress('0x891cdb91d149f23b1a45D9c5Ca78a88d0cB44C18')).toThrow(InputError)
        expect(() => tron.parseTokenAddress('0x891cdb91d149f23b1a45D9c5Ca78a88d0cB44C18')).toThrow(InputError)
    })

    it("gives the kind's address type once isKind narrows the chain, and the union before", () => {
        const bitcoin = catalogue.chain(ChainId.BTC_MAINNET)
        expectTypeOf(bitcoin.parseAccountAddress(BTC)).toEqualTypeOf<ChainAccountAddress>()
        if (bitcoin.isKind('btc')) expectTypeOf(bitcoin.parseAccountAddress(BTC)).toEqualTypeOf<BtcAddress>()
        const ethereum = catalogue.chain(ChainId.ETH_MAINNET)
        expect(ethereum.isKind('evm', 'quai', 'perp')).toBe(true)
        expect(ethereum.isKind('btc')).toBe(false)
        if (ethereum.isKind('evm')) expectTypeOf(ethereum.parseAccountAddress(EVM)).toEqualTypeOf<EvmAddress>()
    })

    it('narrows a DeployedChain the same way, keeping its deployment setup', () => {
        const parseOnEvm = (deployed: DeployedChain) =>
            deployed.isKind('evm') ? { address: deployed.parseAccountAddress(''), config: deployed.config } : undefined
        expectTypeOf(parseOnEvm).returns.toEqualTypeOf<
            { address: EvmAddress; config: DeployedChain['config'] } | undefined
        >()
    })

    it("gives each kind's address type", () => {
        // Only the types are checked: no address is parsed.
        const c = catalogue.chain(ChainId.ETH_MAINNET)
        if (c.isKind('evm')) expectTypeOf(() => c.parseAccountAddress('')).returns.toEqualTypeOf<EvmAddress>()
        if (c.isKind('quai')) expectTypeOf(() => c.parseAccountAddress('')).returns.toEqualTypeOf<EvmAddress>()
        if (c.isKind('perp')) expectTypeOf(() => c.parseAccountAddress('')).returns.toEqualTypeOf<EvmAddress>()
        if (c.isKind('evm', 'quai', 'perp'))
            expectTypeOf(() => c.parseAccountAddress('')).returns.toEqualTypeOf<EvmAddress>()
        if (c.isKind('tron')) expectTypeOf(() => c.parseAccountAddress('')).returns.toEqualTypeOf<TronAddress>()
        if (c.isKind('ton')) expectTypeOf(() => c.parseAccountAddress('')).returns.toEqualTypeOf<TonAddress>()
        if (c.isKind('btc')) expectTypeOf(() => c.parseAccountAddress('')).returns.toEqualTypeOf<BtcAddress>()
        if (c.isKind('solana')) expectTypeOf(() => c.parseAccountAddress('')).returns.toEqualTypeOf<SolanaAddress>()
        if (c.isKind('other')) expectTypeOf(() => c.parseAccountAddress('')).returns.toEqualTypeOf<OtherAddress>()
        if (c.isKind('tron', 'ton')) {
            expectTypeOf(() => c.parseAccountAddress('')).returns.toEqualTypeOf<TronAddress | TonAddress>()
        }
    })
})

describe('Chain.parseAddress (deprecated)', () => {
    it("parses an EVM address with the chain's checksum, as 0.1 did", () => {
        expect(catalogue.chain(ChainId.RSK_MAINNET).parseAddress('0x5aaEB6053f3e94c9b9a09f33669435E7ef1bEAeD')).toBe(
            catalogue.chain(ChainId.RSK_MAINNET).parseEvmAddress('0x5aaEB6053f3e94c9b9a09f33669435E7ef1bEAeD')
        )
        expectTypeOf(catalogue.chain(ChainId.BTC_MAINNET).parseAddress).returns.toEqualTypeOf<EvmAddress>()
    })
})
