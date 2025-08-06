import useSWR from 'swr'
import { apiClient, swrKeys } from '@/lib/api'
import type { 
  StockSearchResult, 
  StockFilterResult, 
  SearchSuggestion 
} from '@/lib/api'

// SWR 설정
export const stockSearchSwrConfig = {
  revalidateOnFocus: false,
  revalidateOnReconnect: true,
  refreshInterval: 300000, // 5분마다 자동 새로고침
  errorRetryCount: 3,
  errorRetryInterval: 1000,
}

// 종목 검색 훅
export function useStockSearch(query: string, limit: number = 20, offset: number = 0) {
  return useSWR(
    query ? swrKeys.stocks.search(query, limit, offset) : null,
    () => apiClient.searchStocks(query, limit, offset),
    stockSearchSwrConfig
  )
}

// 종목 필터링 훅
export function useStockFilter(
  filters: {
    market?: string
    sector?: string
    sentiment_filter?: string
    min_posts?: number
    max_posts?: number
    min_sentiment?: number
    max_sentiment?: number
    sort_by?: string
    sort_order?: string
  },
  limit: number = 20,
  offset: number = 0
) {
  return useSWR(
    swrKeys.stocks.filter(filters, limit, offset),
    () => apiClient.filterStocks(filters, limit, offset),
    stockSearchSwrConfig
  )
}

// 업종 목록 훅
export function useSectors() {
  return useSWR(
    swrKeys.stocks.sectors(),
    () => apiClient.getSectors(),
    {
      ...stockSearchSwrConfig,
      refreshInterval: 600000, // 10분마다 새로고침 (업종은 자주 변경되지 않음)
    }
  )
}

// 시장 목록 훅
export function useMarkets() {
  return useSWR(
    swrKeys.stocks.markets(),
    () => apiClient.getMarkets(),
    {
      ...stockSearchSwrConfig,
      refreshInterval: 600000, // 10분마다 새로고침 (시장은 자주 변경되지 않음)
    }
  )
}

// 검색 자동완성 훅
export function useSearchSuggestions(query: string, limit: number = 10) {
  return useSWR(
    query.length >= 2 ? swrKeys.stocks.searchSuggestions(query, limit) : null,
    () => apiClient.getSearchSuggestions(query, limit),
    {
      ...stockSearchSwrConfig,
      refreshInterval: 0, // 자동완성은 자동 새로고침하지 않음
      dedupingInterval: 1000, // 1초 내 중복 요청 방지
    }
  )
}

// 종목 검색 및 필터링 통합 훅
export function useStockSearchAndFilter(
  searchQuery: string,
  filters: {
    market?: string
    sector?: string
    sentiment_filter?: string
    min_posts?: number
    max_posts?: number
    min_sentiment?: number
    max_sentiment?: number
    sort_by?: string
    sort_order?: string
  },
  limit: number = 20,
  offset: number = 0
) {
  const search = useStockSearch(searchQuery, limit, offset)
  const filter = useStockFilter(filters, limit, offset)
  
  // 검색어가 있으면 검색 결과를, 없으면 필터 결과를 사용
  const isSearchMode = searchQuery.trim().length > 0
  
  return {
    data: isSearchMode ? search.data : filter.data,
    isLoading: isSearchMode ? search.isLoading : filter.isLoading,
    isError: isSearchMode ? search.error : filter.error,
    error: isSearchMode ? search.error : filter.error,
    mutate: isSearchMode ? search.mutate : filter.mutate,
    isSearchMode,
  }
} 