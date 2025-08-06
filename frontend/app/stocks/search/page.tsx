'use client'

import React, { Suspense, useState, useCallback } from 'react'
import { SWRConfig } from 'swr'
import { useStockSearchAndFilter, useSectors, useMarkets, useSearchSuggestions } from '@/hooks/useStockSearch'
import { stockSearchSwrConfig } from '@/hooks/useStockSearch'
import StockSearchHeader from '@/components/stocks/search/StockSearchHeader'
import StockSearchFilters from '@/components/stocks/search/StockSearchFilters'
import StockSearchResults from '@/components/stocks/search/StockSearchResults'
import StockSearchSkeleton from '@/components/stocks/search/StockSearchSkeleton'
import ThemeToggle from '@/components/common/ThemeToggle'

// 종목 검색 페이지 컴포넌트
function StockSearchContent() {
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState({
    market: '',
    sector: '',
    sentiment_filter: '',
    min_posts: undefined as number | undefined,
    max_posts: undefined as number | undefined,
    min_sentiment: undefined as number | undefined,
    max_sentiment: undefined as number | undefined,
    sort_by: 'name' as 'name' | 'code' | 'sentiment' | 'posts' | 'market_cap',
    sort_order: 'asc' as 'asc' | 'desc',
  })
  const [pagination, setPagination] = useState({
    limit: 20,
    offset: 0,
  })

  // 검색 및 필터링 데이터 조회
  const { data, isLoading, isError, error, isSearchMode } = useStockSearchAndFilter(
    searchQuery,
    filters,
    pagination.limit,
    pagination.offset
  )

  // 업종 및 시장 목록 조회
  const { data: sectors } = useSectors()
  const { data: markets } = useMarkets()

  // 검색 자동완성
  const { data: suggestions } = useSearchSuggestions(searchQuery, 10)

  // 검색어 변경 핸들러
  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query)
    setPagination(prev => ({ ...prev, offset: 0 })) // 검색어 변경 시 첫 페이지로
  }, [])

  // 필터 변경 핸들러
  const handleFilterChange = useCallback((newFilters: Partial<typeof filters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
    setPagination(prev => ({ ...prev, offset: 0 })) // 필터 변경 시 첫 페이지로
  }, [])

  // 페이지 변경 핸들러
  const handlePageChange = useCallback((newOffset: number) => {
    setPagination(prev => ({ ...prev, offset: newOffset }))
  }, [])

  // 필터 초기화 핸들러
  const handleResetFilters = useCallback(() => {
    setFilters({
      market: '',
      sector: '',
      sentiment_filter: '',
      min_posts: undefined,
      max_posts: undefined,
      min_sentiment: undefined,
      max_sentiment: undefined,
      sort_by: 'name',
      sort_order: 'asc',
    })
    setPagination(prev => ({ ...prev, offset: 0 }))
  }, [])

  if (isLoading) {
    return <StockSearchSkeleton />
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              종목 검색 중 오류가 발생했습니다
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
                  종목 검색
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  종목명, 종목코드로 검색하고 필터링하세요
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
          {/* 검색 헤더 */}
          <StockSearchHeader 
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            suggestions={suggestions || []}
            totalResults={data?.total || 0}
            isSearchMode={isSearchMode}
          />

          {/* 검색 필터 */}
          <StockSearchFilters 
            filters={filters}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
            sectors={sectors || []}
            markets={markets || []}
          />

          {/* 검색 결과 */}
          {data && (
            <StockSearchResults 
              data={data}
              pagination={pagination}
              onPageChange={handlePageChange}
              isLoading={isLoading}
            />
          )}

          {/* 데이터 업데이트 정보 */}
          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            <p>
              마지막 업데이트: {data ? new Date().toLocaleString('ko-KR') : '로딩 중...'}
            </p>
            <p className="mt-1">
              데이터는 5분마다 자동으로 새로고침됩니다
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

// 메인 페이지 컴포넌트
export default function StockSearchPage() {
  return (
    <SWRConfig value={stockSearchSwrConfig}>
      <Suspense fallback={<StockSearchSkeleton />}>
        <StockSearchContent />
      </Suspense>
    </SWRConfig>
  )
} 