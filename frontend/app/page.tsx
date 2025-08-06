'use client'

import React, { Suspense } from 'react'
import { SWRConfig } from 'swr'
import { useDashboardData } from '@/hooks/useDashboard'
import {
  StatsSection,
  SentimentTrendSection,
  SentimentDistributionSection,
  DashboardFilter,
  DashboardSkeleton,
} from '@/components/dashboard'
import { DashboardTimeRange, DashboardSentimentFilter } from '@/components/dashboard'
import ThemeToggle from '@/components/common/ThemeToggle'

// SWR 설정
const swrConfig = {
  revalidateOnFocus: false,
  revalidateOnReconnect: true,
  refreshInterval: 30000,
  errorRetryCount: 3,
  errorRetryInterval: 1000,
}

// 대시보드 컨텐츠 컴포넌트
function DashboardContent() {
  const [timeRange, setTimeRange] = React.useState<DashboardTimeRange>('7d')
  const [sentimentFilter, setSentimentFilter] = React.useState<DashboardSentimentFilter>('all')
  
  const { stats, trend, distribution, isLoading, isError, error } = useDashboardData(timeRange)

  if (isLoading) {
    return <DashboardSkeleton />
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              데이터를 불러올 수 없습니다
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
            <div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                Human Sentiment Index
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                주식 커뮤니티 감정 분석 대시보드
              </p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* 메인 컨텐츠 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* 필터 섹션 */}
          <DashboardFilter
            timeRange={timeRange}
            onTimeRangeChange={setTimeRange}
            sentimentFilter={sentimentFilter}
            onSentimentFilterChange={setSentimentFilter}
          />

          {/* 통계 섹션 */}
          {stats.data && (
            <StatsSection stats={stats.data} />
          )}

          {/* 차트 섹션 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 감정 트렌드 차트 */}
            {trend.data && (
              <div className="lg:col-span-2">
                <SentimentTrendSection data={trend.data} />
              </div>
            )}

            {/* 감정 분포 차트 */}
            {distribution.data && (
              <div>
                <SentimentDistributionSection data={distribution.data} />
              </div>
            )}
          </div>

          {/* 데이터 업데이트 정보 */}
          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            <p>
              마지막 업데이트: {stats.data ? new Date().toLocaleString('ko-KR') : '로딩 중...'}
            </p>
            <p className="mt-1">
              데이터는 30초마다 자동으로 새로고침됩니다
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

// 메인 페이지 컴포넌트
export default function HomePage() {
  return (
    <SWRConfig value={swrConfig}>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </SWRConfig>
  )
} 