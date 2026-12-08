import type { TronAddress } from '../addresses'

/**
 * A Tron contract call that the API sends to a client. Both of its addresses are in base58, the form that TronWeb's
 * triggerSmartContract takes (README, "Addresses").
 */
export interface TronTransactionData {
    chain_id: number
    call_value: string
    contract_address: TronAddress
    fee_limit: number
    function_selector: string
    owner_address: TronAddress
    raw_parameter: string
    // raw_data.data bytes as hex without 0x; THORChain and Chainflip read the
    // swap instruction from there.
    memo?: string
    // Unix seconds; past it the vault may have churned.
    validUntil?: number
}
