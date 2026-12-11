import { ref } from 'vue'
import type { Market } from '../data/types'

export type MarketChoice = 'all' | Market

export const MARKET_LABELS: Record<MarketChoice, string> = {
  all: 'All',
  residential: 'Residential',
  commercial: 'Commercial',
  automotive: 'Auto',
}

const market = ref<MarketChoice>('all')

// Items with no market (for example, film levels) always show.
export function inMarket(itemMarket: Market | null): boolean {
  return market.value === 'all' || itemMarket === null || itemMarket === market.value
}

export function useMarketFilter() {
  return { market }
}
