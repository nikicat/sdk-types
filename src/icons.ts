import type { Icons } from './constants'

/** One image at both sizes. */
export function icon(url: string): Icons {
    return { small: url, large: url }
}

/** CoinMarketCap's 128×128 image of the coin with the id. */
export function cmcIcon(coinMarketCapId: number): Icons {
    return icon(`https://s2.coinmarketcap.com/static/img/coins/128x128/${coinMarketCapId}.png`)
}
