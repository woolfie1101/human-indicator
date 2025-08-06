'use client'

import React from 'react'

export type TimeRange = '1d' | '7d' | '30d' | '90d'
export type ChartType = 'line' | 'bar' | 'area' | 'doughnut'

interface ChartControlsProps {
  timeRange: TimeRange
  onTimeRangeChange: (range: TimeRange) => void
  chartType?: ChartType
  onChartTypeChange?: (type: ChartType) => void
  showLegend?: boolean
  onShowLegendChange?: (show: boolean) => void
  className?: string
}

export default function ChartControls({
  timeRange,
  onTimeRangeChange,
  chartType,
  onChartTypeChange,
  showLegend = true,
  onShowLegendChange,
  className = '',
}: ChartControlsProps) {
  const timeRangeOptions = [
    { value: '1d', label: '1일' },
    { value: '7d', label: '7일' },
    { value: '30d', label: '30일' },
    { value: '90d', label: '90일' },
  ]

  const chartTypeOptions = [
    { value: 'line', label: '선형' },
    { value: 'bar', label: '막대' },
    { value: 'area', label: '영역' },
    { value: 'doughnut', label: '도넛' },
  ]

  return (
    <div className={`flex flex-wrap items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* 기간 선택 */}
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          기간:
        </label>
        <select
          value={timeRange}
          onChange={(e) => onTimeRangeChange(e.target.value as TimeRange)}
          className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {timeRangeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* 차트 타입 선택 (선택적) */}
      {chartType && onChartTypeChange && (
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            차트 타입:
          </label>
          <select
            value={chartType}
            onChange={(e) => onChartTypeChange(e.target.value as ChartType)}
            className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {chartTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* 범례 표시 토글 (선택적) */}
      {onShowLegendChange && (
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            범례:
          </label>
          <button
            onClick={() => onShowLegendChange(!showLegend)}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              showLegend
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
            }`}
          >
            {showLegend ? '표시' : '숨김'}
          </button>
        </div>
      )}

      {/* 새로고침 버튼 */}
      <button
        onClick={() => window.location.reload()}
        className="ml-auto px-3 py-1 text-sm bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-500 transition-colors"
        title="새로고침"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      </button>
    </div>
  )
} 