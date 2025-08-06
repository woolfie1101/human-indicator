import useSWR from 'swr'
import { apiClient, swrKeys } from '@/lib/api'
import type { 
  StockAnalysisData, 
  StockSentimentDetailsData, 
  StockPostsAnalysisData,
  StockTrendAnalysisData,
  StockComparisonData
} from '@/lib/api'

// SWR 설정
export const stockAnalysisSwrConfig = {
  revalidateOnFocus: false,
  revalidateOnReconnect: true,
  refreshInterval: 60000, // 1분마다 자동 새로고침
  errorRetryCount: 3,
  errorRetryInterval: 1000,
}

// 종목 상세 분석 훅
export function useStockAnalysis(stockCode: string) {
  return useSWR(
    swrKeys.stocks.analysis(stockCode),
    () => apiClient.getStockAnalysis(stockCode),
    stockAnalysisSwrConfig
  )
}

// 종목 감정 분석 상세 훅
export function useStockSentimentDetails(stockCode: string, timeRange: string = '7d') {
  return useSWR(
    swrKeys.stocks.sentimentDetails(stockCode, timeRange),
    () => apiClient.getStockSentimentDetails(stockCode, timeRange),
    {
      ...stockAnalysisSwrConfig,
      refreshInterval: 30000, // 30초마다 새로고침
    }
  )
}

// 종목 게시글 분석 훅
export function useStockPostsAnalysis(
  stockCode: string,
  limit: number = 20,
  offset: number = 0,
  sortBy: string = 'latest',
  sentimentFilter?: string
) {
  return useSWR(
    swrKeys.stocks.postsAnalysis(stockCode, limit, offset, sortBy, sentimentFilter),
    () => apiClient.getStockPostsAnalysis(stockCode, limit, offset, sortBy, sentimentFilter),
    stockAnalysisSwrConfig
  )
}

// 종목 트렌드 분석 훅
export function useStockTrendAnalysis(stockCode: string, timeRange: string = '7d') {
  return useSWR(
    swrKeys.stocks.trendAnalysis(stockCode, timeRange),
    () => apiClient.getStockTrendAnalysis(stockCode, timeRange),
    {
      ...stockAnalysisSwrConfig,
      refreshInterval: 30000, // 30초마다 새로고침
    }
  )
}

// 종목 비교 분석 훅
export function useStockComparison(stockCode: string, compareWith: string) {
  return useSWR(
    swrKeys.stocks.comparison(stockCode, compareWith),
    () => apiClient.getStockComparison(stockCode, compareWith),
    stockAnalysisSwrConfig
  )
}

// 종목 분석 관련 모든 데이터를 한번에 가져오는 훅
export function useStockAnalysisData(
  stockCode: string,
  timeRange: string = '7d',
  postsLimit: number = 20,
  postsOffset: number = 0,
  postsSortBy: string = 'latest',
  postsSentimentFilter?: string
) {
  const analysis = useStockAnalysis(stockCode)
  const sentimentDetails = useStockSentimentDetails(stockCode, timeRange)
  const postsAnalysis = useStockPostsAnalysis(stockCode, postsLimit, postsOffset, postsSortBy, postsSentimentFilter)
  const trendAnalysis = useStockTrendAnalysis(stockCode, timeRange)

  return {
    analysis,
    sentimentDetails,
    postsAnalysis,
    trendAnalysis,
    isLoading: analysis.isLoading || sentimentDetails.isLoading || postsAnalysis.isLoading || trendAnalysis.isLoading,
    isError: analysis.error || sentimentDetails.error || postsAnalysis.error || trendAnalysis.error,
    error: analysis.error || sentimentDetails.error || postsAnalysis.error || trendAnalysis.error,
  }
} 