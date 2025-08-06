'use client'

import { useState, useEffect } from 'react'

interface StatsData {
  totalPosts: number
  analyzedPosts: number
  positiveRatio: number
  negativeRatio: number
  neutralRatio: number
  avgSentimentScore: number
}

export default function DashboardStats() {
  const [stats, setStats] = useState<StatsData>({
    totalPosts: 0,
    analyzedPosts: 0,
    positiveRatio: 0,
    negativeRatio: 0,
    neutralRatio: 0,
    avgSentimentScore: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 실제 API 호출 대신 임시 데이터 사용
    const fetchStats = async () => {
      try {
        // TODO: 실제 API 엔드포인트로 교체
        const mockData: StatsData = {
          totalPosts: 1250,
          analyzedPosts: 1180,
          positiveRatio: 45.2,
          negativeRatio: 32.1,
          neutralRatio: 22.7,
          avgSentimentScore: 0.23
        }
        
        setStats(mockData)
      } catch (error) {
        console.error('통계 데이터 로딩 실패:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (loading) {
    return <StatsSkeleton />
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* 총 게시글 수 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center">
          <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
            <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">총 게시글</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalPosts.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* 분석된 게시글 수 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center">
          <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
            <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">분석 완료</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.analyzedPosts.toLocaleString()}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {((stats.analyzedPosts / stats.totalPosts) * 100).toFixed(1)}% 완료
            </p>
          </div>
        </div>
      </div>

      {/* 긍정 비율 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center">
          <div className="p-2 bg-emerald-100 dark:bg-emerald-900 rounded-lg">
            <svg className="w-6 h-6 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
            </svg>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">긍정 비율</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.positiveRatio}%</p>
          </div>
        </div>
      </div>

      {/* 평균 감정 점수 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center">
          <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
            <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">평균 감정</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.avgSentimentScore.toFixed(2)}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {stats.avgSentimentScore > 0 ? '긍정적' : stats.avgSentimentScore < 0 ? '부정적' : '중립'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="animate-pulse">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              <div className="ml-4">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20 mb-2"></div>
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
} 