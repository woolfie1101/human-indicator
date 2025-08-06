import useSWR from 'swr'
import { apiClient, swrKeys } from '@/lib/api'
import type { DashboardStatsData, SentimentTrendData, SentimentDistributionData } from '@/lib/api'

// SWR 설정
export const swrConfig = {
  revalidateOnFocus: false,
  revalidateOnReconnect: true,
  refreshInterval: 30000, // 30초마다 자동 새로고침
  errorRetryCount: 3,
  errorRetryInterval: 1000,
}

// 대시보드 통계 훅
export function useDashboardStats() {
  return useSWR(
    swrKeys.dashboard.stats(),
    () => apiClient.getDashboardStats(),
    swrConfig
  )
}

// 감정 트렌드 훅
export function useSentimentTrend(timeRange: string = '7d') {
  return useSWR(
    swrKeys.dashboard.sentimentTrend(timeRange),
    () => apiClient.getSentimentTrend(timeRange),
    {
      ...swrConfig,
      refreshInterval: 60000, // 트렌드 데이터는 1분마다 새로고침
    }
  )
}

// 감정 분포 훅
export function useSentimentDistribution() {
  return useSWR(
    swrKeys.dashboard.sentimentDistribution(),
    () => apiClient.getSentimentDistribution(),
    swrConfig
  )
}

// 헬스 체크 훅
export function useHealthCheck() {
  return useSWR(
    swrKeys.health(),
    () => apiClient.healthCheck(),
    {
      ...swrConfig,
      refreshInterval: 10000, // 헬스 체크는 10초마다
    }
  )
}

// 모든 대시보드 데이터를 한번에 가져오는 훅
export function useDashboardData(timeRange: string = '7d') {
  const stats = useDashboardStats()
  const trend = useSentimentTrend(timeRange)
  const distribution = useSentimentDistribution()
  const health = useHealthCheck()

  return {
    stats,
    trend,
    distribution,
    health,
    isLoading: stats.isLoading || trend.isLoading || distribution.isLoading,
    isError: stats.error || trend.error || distribution.error,
    error: stats.error || trend.error || distribution.error,
  }
} 