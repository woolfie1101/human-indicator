import useSWR from 'swr'
import { apiClient, swrKeys } from '@/lib/api'
import type { 
  PostDetailData, 
  PostsSummaryData, 
  PostsTrendData 
} from '@/lib/api'

// SWR 설정
export const postsSwrConfig = {
  revalidateOnFocus: false,
  revalidateOnReconnect: true,
  refreshInterval: 60000, // 1분마다 자동 새로고침
  errorRetryCount: 3,
  errorRetryInterval: 1000,
}

// 게시글 목록 훅
export function usePosts(
  limit: number = 20,
  offset: number = 0,
  sortBy: string = 'latest',
  sentimentFilter?: string,
  stockCode?: string,
  search?: string,
  timeRange: string = '7d'
) {
  return useSWR(
    swrKeys.posts.list(limit, offset, sortBy, sentimentFilter, stockCode, search, timeRange),
    () => apiClient.getPosts(limit, offset, sortBy, sentimentFilter, stockCode, search, timeRange),
    postsSwrConfig
  )
}

// 게시글 상세 정보 훅
export function usePostDetail(postId: number) {
  return useSWR(
    swrKeys.posts.detail(postId),
    () => apiClient.getPostDetail(postId),
    {
      ...postsSwrConfig,
      refreshInterval: 30000, // 30초마다 새로고침
    }
  )
}

// 게시글 통계 요약 훅
export function usePostsSummary() {
  return useSWR(
    swrKeys.posts.summary(),
    () => apiClient.getPostsSummary(),
    postsSwrConfig
  )
}

// 게시글 트렌드 훅
export function usePostsTrend(timeRange: string = '7d') {
  return useSWR(
    swrKeys.posts.trend(timeRange),
    () => apiClient.getPostsTrend(timeRange),
    {
      ...postsSwrConfig,
      refreshInterval: 30000, // 30초마다 새로고침
    }
  )
}

// 게시글 관련 모든 데이터를 한번에 가져오는 훅
export function usePostsData(
  limit: number = 20,
  offset: number = 0,
  sortBy: string = 'latest',
  sentimentFilter?: string,
  stockCode?: string,
  search?: string,
  timeRange: string = '7d'
) {
  const posts = usePosts(limit, offset, sortBy, sentimentFilter, stockCode, search, timeRange)
  const summary = usePostsSummary()
  const trend = usePostsTrend(timeRange)

  return {
    posts,
    summary,
    trend,
    isLoading: posts.isLoading || summary.isLoading || trend.isLoading,
    isError: posts.error || summary.error || trend.error,
    error: posts.error || summary.error || trend.error,
  }
} 