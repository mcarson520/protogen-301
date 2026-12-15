import type { Market } from '../data/types'

export type MarketChoice = 'all' | Market

export const MARKET_LABELS: Record<MarketChoice, string> = {
  all: 'All',
  residential: 'Residential',
  commercial: 'Commercial',
}


