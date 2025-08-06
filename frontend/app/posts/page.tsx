'use client'

import React, { Suspense, useState } from 'react'
import { SWRConfig } from 'swr'
import { usePostsData } from '@/hooks/usePosts'
import { postsSwrConfig } from '@/hooks/usePosts'
import PostsList from '@/components/posts/PostsList'
import PostsFilter from '@/components/posts/PostsFilter'
import PostsSummary from '@/components/posts/PostsSummary'
import PostsSkeleton from '@/components/posts/PostsSkeleton'
import ThemeToggle from '@/components/common/ThemeToggle'

// 게시글 목록 페이지 컴포넌트
function PostsListContent() {
  const [filters, setFilters] = useState({
    sortBy: 'latest' as 'latest' | 'sentiment' | 'comments' | 'likes',
    sentimentFilter: '' as string,
    stockCode: '' as string,
    search: '' as string,
    timeRange: '7d' as '1d' | '7d' | '30d' | '90d',
  })
  
  const [pagination, setPagination] = useState({
    limit: 20,
    offset: 0,
  })
  
  const { posts, summary, isLoading, isError, error } = usePostsData(
    pagination.limit,
    pagination.offset,
    filters.sortBy,
    filters.sentimentFilter || undefined,
    filters.stockCode || undefined,
    filters.search || undefined,
    filters.timeRange
  )

  const handleFilterChange = (newFilters: Partial<typeof filters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
    setPagination(prev => ({ ...prev, offset: 0 })) // 필터 변경 시 첫 페이지로
  }

  const handlePageChange = (newOffset: number) => {
    setPagination(prev => ({ ...prev, offset: newOffset }))
  }

  if (isLoading) {
    return <PostsSkeleton />
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              게시글을 불러올 수 없습니다
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {error?.message || '알 수 없는 오류가 발생했습니다.'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              다시 시도
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* 헤더 */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <a href="/" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                ← 대시보드
              </a>
              <div className="h-6 w-px bg-gray-300 dark:bg-gray-600"></div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                  게시글 목록
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  커뮤니티 게시글 및 감정 분석 결과
                </p>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* 메인 컨텐츠 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* 통계 요약 */}
          {summary.data && (
            <PostsSummary summary={summary.data} />
          )}

          {/* 필터 */}
          <PostsFilter
            filters={filters}
            onFilterChange={handleFilterChange}
          />

          {/* 게시글 목록 */}
          {posts.data && (
            <PostsList
              posts={posts.data}
              pagination={pagination}
              onPageChange={handlePageChange}
              isLoading={posts.isLoading}
            />
          )}

          {/* 데이터 업데이트 정보 */}
          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            <p>
              마지막 업데이트: {posts.data ? new Date().toLocaleString('ko-KR') : '로딩 중...'}
            </p>
            <p className="mt-1">
              데이터는 1분마다 자동으로 새로고침됩니다
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

// 메인 페이지 컴포넌트
export default function PostsPage() {
  return (
    <SWRConfig value={postsSwrConfig}>
      <Suspense fallback={<PostsSkeleton />}>
        <PostsListContent />
      </Suspense>
    </SWRConfig>
  )
} 