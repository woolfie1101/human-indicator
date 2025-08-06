'use client'

import React from 'react'

export type DashboardTimeRange = '1d' | '7d' | '30d' | '90d'
export type DashboardSentimentFilter = 'all' | 'positive' | 'negative' | 'neutral'

interface DashboardFilterProps {
  timeRange: DashboardTimeRange
  onTimeRangeChange: (range: DashboardTimeRange) => void
  sentimentFilter: DashboardSentimentFilter
  onSentimentFilterChange: (filter: DashboardSentimentFilter) => void
  className?: string
}

export default function DashboardFilter({
  timeRange,
  onTimeRangeChange,
  sentimentFilter,
  onSentimentFilterChange,
  className = '',
}: DashboardFilterProps) {
  const timeRangeOptions = [
    { value: '1d', label: '1일' },
    { value: '7d', label: '7일' },
    { value: '30d', label: '30일' },
    { value: '90d', label: '90일' },
  ]

  const sentimentOptions = [
    { value: 'all', label: '전체', color: 'text-gray-600 dark:text-gray-400' },
    { value: 'positive', label: '긍정', color: 'text-green-600 dark:text-green-400' },
    { value: 'negative', label: '부정', color: 'text-red-600 dark:text-red-400' },
    { value: 'neutral', label: '중립', color: 'text-gray-600 dark:text-gray-400' },
  ]

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* 필터 제목 */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            필터
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            데이터를 원하는 조건으로 필터링하세요
          </p>
        </div>

        {/* 필터 컨트롤 */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* 기간 선택 */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
              기간:
            </label>
            <select
              value={timeRange}
              onChange={(e) => onTimeRangeChange(e.target.value as DashboardTimeRange)}
              className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {timeRangeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* 감정 필터 */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
              감정:
            </label>
            <select
              value={sentimentFilter}
              onChange={(e) => onSentimentFilterChange(e.target.value as DashboardSentimentFilter)}
              className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {sentimentOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 활성 필터 표시 */}
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
            기간: {timeRangeOptions.find(opt => opt.value === timeRange)?.label}
          </span>
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
            감정: {sentimentOptions.find(opt => opt.value === sentimentFilter)?.label}
          </span>
        </div>
      </div>
    </div>
  )
} 