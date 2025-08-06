import useSWR from 'swr'
import { apiClient, swrKeys } from '@/lib/api'
import type { 
  StockDetailData, 
  StockSummaryData, 
  SentimentTrendData, 
  PostData, 
  StockPriceData 
} from '@/lib/api'

// SWR 설정
export const stockSwrConfig = {
  revalidateOnFocus: false,
  revalidateOnReconnect: true,
  refreshInterval: 60000, // 1분마다 자동 새로고침
  errorRetryCount: 3,
  errorRetryInterval: 1000,
}

// 종목 목록 훅
export function useStocks(limit: number = 20, offset: number = 0, search?: string) {
  return useSWR(
    swrKeys.stocks.list(limit, offset, search),
    () => apiClient.getStocks(limit, offset, search),
    stockSwrConfig
  )
}

// 종목 상세 정보 훅
export function useStockDetail(stockCode: string) {
  return useSWR(
    swrKeys.stocks.detail(stockCode),
    () => apiClient.getStockDetail(stockCode),
    {
      ...stockSwrConfig,
      refreshInterval: 30000, // 30초마다 새로고침
    }
  )
}

// 종목 요약 정보 훅
export function useStockSummary(stockCode: string) {
  return useSWR(
    swrKeys.stocks.summary(stockCode),
    () => apiClient.getStockSummary(stockCode),
    stockSwrConfig
  )
}

// 종목별 감정 추이 훅
export function useStockSentimentTrend(stockCode: string, timeRange: string = '7d') {
  return useSWR(
    swrKeys.stocks.sentimentTrend(stockCode, timeRange),
    () => apiClient.getStockSentimentTrend(stockCode, timeRange),
    {
      ...stockSwrConfig,
      refreshInterval: 30000, // 30초마다 새로고침
    }
  )
}

// 종목별 게시글 목록 훅
export function useStockPosts(
  stockCode: string, 
  limit: number = 20, 
  offset: number = 0, 
  sortBy: string = 'latest'
) {
  return useSWR(
    swrKeys.stocks.posts(stockCode, limit, offset, sortBy),
    () => apiClient.getStockPosts(stockCode, limit, offset, sortBy),
    stockSwrConfig
  )
}

// 종목별 주가 데이터 훅
export function useStockPrices(stockCode: string, timeRange: string = '7d') {
  return useSWR(
    swrKeys.stocks.prices(stockCode, timeRange),
    () => apiClient.getStockPrices(stockCode, timeRange),
    {
      ...stockSwrConfig,
      refreshInterval: 300000, // 5분마다 새로고침 (주가는 자주 변하지 않음)
    }
  )
}

// 종목별 모든 데이터를 한번에 가져오는 훅
export function useStockData(stockCode: string, timeRange: string = '7d') {
  const detail = useStockDetail(stockCode)
  const summary = useStockSummary(stockCode)
  const sentimentTrend = useStockSentimentTrend(stockCode, timeRange)
  const posts = useStockPosts(stockCode, 10, 0, 'latest') // 최근 10개 게시글
  const prices = useStockPrices(stockCode, timeRange)

  return {
    detail,
    summary,
    sentimentTrend,
    posts,
    prices,
    isLoading: detail.isLoading || summary.isLoading || sentimentTrend.isLoading || posts.isLoading || prices.isLoading,
    isError: detail.error || summary.error || sentimentTrend.error || posts.error || prices.error,
    error: detail.error || summary.error || sentimentTrend.error || posts.error || prices.error,
  }
} 