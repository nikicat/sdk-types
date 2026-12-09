/**
 * A Tron contract call that the API sends to a client. Both of its addresses are in base58, the form that TronWeb's
 * triggerSmartContract takes. `A` is their type: `TronAddress` where they are parsed, and `string`, the default, where
 * they are not (README, "Addresses").
 */
export interface TronTransactionData<A extends string = string> {
    chain_id: number
    call_value: string
    contract_address: A
    fee_limit: number
    function_selector: string
    owner_address: A
    raw_parameter: string
    // raw_data.data bytes as hex without 0x; THORChain and Chainflip read the
    // swap instruction from there.
    memo?: string
    // Unix seconds; past it the vault may have churned.
    validUntil?: number
}
