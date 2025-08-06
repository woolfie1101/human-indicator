'use client'

import React from 'react'
import { SentimentTrendChart, SentimentTrendData } from '../charts'
import { ChartControls, TimeRange } from '../charts'

interface SentimentTrendSectionProps {
  data: SentimentTrendData[]
  className?: string
}

export default function SentimentTrendSection({ data, className = '' }: SentimentTrendSectionProps) {
  const [timeRange, setTimeRange] = React.useState<TimeRange>('7d')

  // 시간 범위에 따른 데이터 필터링
  const getFilteredData = () => {
    if (!data || data.length === 0) return []
    
    const now = new Date()
    const daysToSubtract = {
      '1d': 1,
      '7d': 7,
      '30d': 30,
      '90d': 90,
    }
    
    const cutoffDate = new Date(now.getTime() - daysToSubtract[timeRange] * 24 * 60 * 60 * 1000)
    
    return data.filter(item => {
      const itemDate = new Date(item.date)
      return itemDate >= cutoffDate
    })
  }

  const filteredData = getFilteredData()

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 ${className}`}>
      {/* 섹션 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            감정 트렌드
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            시간에 따른 감정 변화를 확인하세요
          </p>
        </div>
        
        {/* 차트 컨트롤 */}
        <ChartControls
          timeRange={timeRange}
          onTimeRangeChange={setTimeRange}
          className="flex-shrink-0"
        />
      </div>

      {/* 차트 영역 */}
      <div className="h-80">
        <SentimentTrendChart
          data={filteredData}
          title=""
          height={320}
          className="w-full"
        />
      </div>

      {/* 차트 설명 */}
      <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
        <p>
          • <span className="text-green-600 dark:text-green-400 font-medium">긍정</span>: 
          긍정적인 감정을 나타내는 게시글 비율
        </p>
        <p>
          • <span className="text-red-600 dark:text-red-400 font-medium">부정</span>: 
          부정적인 감정을 나타내는 게시글 비율
        </p>
        <p>
          • <span className="text-gray-600 dark:text-gray-400 font-medium">중립</span>: 
          중립적인 감정을 나타내는 게시글 비율
        </p>
        <p>
          • <span className="text-blue-600 dark:text-blue-400 font-medium">평균 감정 점수</span>: 
          전체 게시글의 평균 감정 점수 (-1 ~ 1)
        </p>
      </div>
    </div>
  )
} 