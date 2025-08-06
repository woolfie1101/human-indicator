'use client'

import React, { Suspense, useState } from 'react'
import { useParams } from 'next/navigation'
import { SWRConfig } from 'swr'
import { useStockAnalysisData } from '@/hooks/useStockAnalysis'
import { stockAnalysisSwrConfig } from '@/hooks/useStockAnalysis'
import StockAnalysisHeader from '@/components/stocks/analysis/StockAnalysisHeader'
import StockAnalysisOverview from '@/components/stocks/analysis/StockAnalysisOverview'
import StockSentimentAnalysis from '@/components/stocks/analysis/StockSentimentAnalysis'
import StockTrendAnalysis from '@/components/stocks/analysis/StockTrendAnalysis'
import StockPostsAnalysis from '@/components/stocks/analysis/StockPostsAnalysis'
import StockAnalysisSkeleton from '@/components/stocks/analysis/StockAnalysisSkeleton'
import ThemeToggle from '@/components/common/ThemeToggle'

// 종목 상세 분석 페이지 컴포넌트
function StockAnalysisContent() {
  const params = useParams()
  const stockCode = params.code as string
  
  const [timeRange, setTimeRange] = useState<'1d' | '7d' | '30d' | '90d'>('7d')
  const [postsFilters, setPostsFilters] = useState({
    sortBy: 'latest' as 'latest' | 'sentiment' | 'comments' | 'likes',
    sentimentFilter: '' as string,
  })
  const [postsPagination, setPostsPagination] = useState({
    limit: 20,
    offset: 0,
  })
  
  const { 
    analysis, 
    sentimentDetails, 
    postsAnalysis, 
    trendAnalysis, 
    isLoading, 
    isError, 
    error 
  } = useStockAnalysisData(
    stockCode,
    timeRange,
    postsPagination.limit,
    postsPagination.offset,
    postsFilters.sortBy,
    postsFilters.sentimentFilter || undefined
  )

  const handleTimeRangeChange = (newTimeRange: typeof timeRange) => {
    setTimeRange(newTimeRange)
    setPostsPagination(prev => ({ ...prev, offset: 0 })) // 시간 범위 변경 시 첫 페이지로
  }

  const handlePostsFilterChange = (newFilters: Partial<typeof postsFilters>) => {
    setPostsFilters(prev => ({ ...prev, ...newFilters }))
    setPostsPagination(prev => ({ ...prev, offset: 0 })) // 필터 변경 시 첫 페이지로
  }

  const handlePostsPageChange = (newOffset: number) => {
    setPostsPagination(prev => ({ ...prev, offset: newOffset }))
  }

  if (isLoading) {
    return <StockAnalysisSkeleton />
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              종목 분석 정보를 불러올 수 없습니다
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
              <a href={`/stocks/${stockCode}`} className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                ← 종목 상세
              </a>
              <div className="h-6 w-px bg-gray-300 dark:bg-gray-600"></div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                  종목 상세 분석
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {stockCode} 종목의 심층 분석 정보
                </p>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* 메인 컨텐츠 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* 종목 헤더 */}
          {analysis.data && (
            <StockAnalysisHeader 
              stockInfo={analysis.data.stock_info}
              timeRange={timeRange}
              onTimeRangeChange={handleTimeRangeChange}
            />
          )}

          {/* 종목 개요 */}
          {analysis.data && (
            <StockAnalysisOverview 
              summary={analysis.data.summary}
              recentPosts={analysis.data.recent_posts}
            />
          )}

          {/* 감정 분석 상세 */}
          {sentimentDetails.data && (
            <StockSentimentAnalysis 
              sentimentDetails={sentimentDetails.data}
              timeRange={timeRange}
            />
          )}

          {/* 트렌드 분석 */}
          {trendAnalysis.data && (
            <StockTrendAnalysis 
              trendAnalysis={trendAnalysis.data}
              timeRange={timeRange}
            />
          )}

          {/* 게시글 분석 */}
          {postsAnalysis.data && (
            <StockPostsAnalysis 
              postsAnalysis={postsAnalysis.data}
              filters={postsFilters}
              pagination={postsPagination}
              onFilterChange={handlePostsFilterChange}
              onPageChange={handlePostsPageChange}
              isLoading={postsAnalysis.isLoading}
            />
          )}

          {/* 데이터 업데이트 정보 */}
          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            <p>
              마지막 업데이트: {analysis.data ? new Date().toLocaleString('ko-KR') : '로딩 중...'}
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
export default function StockAnalysisPage() {
  return (
    <SWRConfig value={stockAnalysisSwrConfig}>
      <Suspense fallback={<StockAnalysisSkeleton />}>
        <StockAnalysisContent />
      </Suspense>
    </SWRConfig>
  )
} 