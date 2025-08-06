'use client'

import { useState, useEffect } from 'react'

interface ChartData {
  date: string
  positive: number
  negative: number
  neutral: number
  avgSentiment: number
}

export default function SentimentTrendChart() {
  const [data, setData] = useState<ChartData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 실제 API 호출 대신 임시 데이터 사용
    const fetchChartData = async () => {
      try {
        // TODO: 실제 API 엔드포인트로 교체
        const mockData: ChartData[] = [
          { date: '2024-01-01', positive: 45, negative: 30, neutral: 25, avgSentiment: 0.15 },
          { date: '2024-01-02', positive: 52, negative: 28, neutral: 20, avgSentiment: 0.24 },
          { date: '2024-01-03', positive: 38, negative: 35, neutral: 27, avgSentiment: 0.03 },
          { date: '2024-01-04', positive: 48, negative: 25, neutral: 27, avgSentiment: 0.23 },
          { date: '2024-01-05', positive: 55, negative: 22, neutral: 23, avgSentiment: 0.33 },
          { date: '2024-01-06', positive: 42, negative: 33, neutral: 25, avgSentiment: 0.09 },
          { date: '2024-01-07', positive: 50, negative: 28, neutral: 22, avgSentiment: 0.22 },
        ]
        
        setData(mockData)
      } catch (error) {
        console.error('차트 데이터 로딩 실패:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchChartData()
  }, [])

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* 차트 헤더 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
            <span className="text-sm text-gray-600 dark:text-gray-400">긍정</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span className="text-sm text-gray-600 dark:text-gray-400">부정</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
            <span className="text-sm text-gray-600 dark:text-gray-400">중립</span>
          </div>
        </div>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          최근 7일
        </div>
      </div>

      {/* 차트 영역 */}
      <div className="relative h-64 bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
        <div className="flex items-end justify-between h-full space-x-2">
          {data.map((item, index) => (
            <div key={index} className="flex-1 flex flex-col items-center space-y-2">
              {/* 감정 분포 바 */}
              <div className="w-full flex flex-col space-y-1">
                <div 
                  className="bg-emerald-500 rounded-t"
                  style={{ height: `${(item.positive / 100) * 120}px` }}
                ></div>
                <div 
                  className="bg-red-500"
                  style={{ height: `${(item.negative / 100) * 120}px` }}
                ></div>
                <div 
                  className="bg-gray-500 rounded-b"
                  style={{ height: `${(item.neutral / 100) * 120}px` }}
                ></div>
              </div>
              
              {/* 평균 감정 점수 */}
              <div className="text-xs text-gray-600 dark:text-gray-400">
                {item.avgSentiment.toFixed(2)}
              </div>
              
              {/* 날짜 */}
              <div className="text-xs text-gray-500 dark:text-gray-500">
                {new Date(item.date).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
              </div>
            </div>
          ))}
        </div>
        
        {/* Y축 라벨 */}
        <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-gray-500 dark:text-gray-500 py-4">
          <span>100%</span>
          <span>75%</span>
          <span>50%</span>
          <span>25%</span>
          <span>0%</span>
        </div>
      </div>

      {/* 요약 통계 */}
      <div className="grid grid-cols-3 gap-4 text-center">
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400">평균 긍정률</p>
          <p className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
            {(data.reduce((sum, item) => sum + item.positive, 0) / data.length).toFixed(1)}%
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400">평균 부정률</p>
          <p className="text-lg font-semibold text-red-600 dark:text-red-400">
            {(data.reduce((sum, item) => sum + item.negative, 0) / data.length).toFixed(1)}%
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400">평균 감정 점수</p>
          <p className="text-lg font-semibold text-purple-600 dark:text-purple-400">
            {(data.reduce((sum, item) => sum + item.avgSentiment, 0) / data.length).toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  )
} 