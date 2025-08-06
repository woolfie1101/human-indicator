'use client'

import React, { Suspense } from 'react'
import { useParams } from 'next/navigation'
import { SWRConfig } from 'swr'
import { useStockData } from '@/hooks/useStocks'
import { stockSwrConfig } from '@/hooks/useStocks'
import StockDetailHeader from '@/components/stocks/StockDetailHeader'
import StockSentimentChart from '@/components/stocks/StockSentimentChart'
import StockPostsList from '@/components/stocks/StockPostsList'
import StockSummaryCards from '@/components/stocks/StockSummaryCards'
import StockSkeleton from '@/components/stocks/StockSkeleton'
import ThemeToggle from '@/components/common/ThemeToggle'

// 종목 상세 페이지 컴포넌트
function StockDetailContent() {
  const params = useParams()
  const stockCode = params.code as string
  const [timeRange, setTimeRange] = React.useState<'1d' | '7d' | '30d' | '90d'>('7d')
  
  const { detail, summary, sentimentTrend, posts, isLoading, isError, error } = useStockData(stockCode, timeRange)

  if (isLoading) {
    return <StockSkeleton />
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              종목 정보를 불러올 수 없습니다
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

  if (!detail.data) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="text-gray-500 text-6xl mb-4">🔍</div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              종목을 찾을 수 없습니다
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              종목 코드 "{stockCode}"에 해당하는 정보가 없습니다.
            </p>
            <a
              href="/"
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              대시보드로 돌아가기
            </a>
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
                  종목별 감정 분석
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {detail.data.name} ({detail.data.code})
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
          {/* 종목 상세 헤더 */}
          {detail.data && (
            <StockDetailHeader stock={detail.data} />
          )}

          {/* 요약 카드 */}
          {summary.data && (
            <StockSummaryCards summary={summary.data} />
          )}

          {/* 감정 추이 차트 */}
          {sentimentTrend.data && (
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    감정 추이
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    시간에 따른 커뮤니티 감정 변화
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <label className="text-sm text-gray-600 dark:text-gray-400">기간:</label>
                  <select
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value as any)}
                    className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                  >
                    <option value="1d">1일</option>
                    <option value="7d">7일</option>
                    <option value="30d">30일</option>
                    <option value="90d">90일</option>
                  </select>
                </div>
              </div>
              <StockSentimentChart data={sentimentTrend.data} />
            </div>
          )}

          {/* 관련 게시글 */}
          {posts.data && (
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  관련 게시글
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  최근 커뮤니티에서 언급된 게시글들
                </p>
              </div>
              <StockPostsList posts={posts.data} />
            </div>
          )}

          {/* 데이터 업데이트 정보 */}
          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            <p>
              마지막 업데이트: {detail.data ? new Date().toLocaleString('ko-KR') : '로딩 중...'}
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
export default function StockDetailPage() {
  return (
    <SWRConfig value={stockSwrConfig}>
      <Suspense fallback={<StockSkeleton />}>
        <StockDetailContent />
      </Suspense>
    </SWRConfig>
  )
} 