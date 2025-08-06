'use client'

import React, { useState } from 'react'

export interface FilterOptions {
  sentiment: 'all' | 'positive' | 'negative' | 'neutral'
  market: 'all' | 'KOSPI' | 'KOSDAQ'
  minPosts: number
  maxPosts: number
  dateRange: {
    start: string
    end: string
  }
}

interface DataFilterProps {
  filters: FilterOptions
  onFiltersChange: (filters: FilterOptions) => void
  className?: string
}

export default function DataFilter({
  filters,
  onFiltersChange,
  className = '',
}: DataFilterProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const handleFilterChange = (key: keyof FilterOptions, value: any) => {
    const newFilters = { ...filters, [key]: value }
    onFiltersChange(newFilters)
  }

  const handleDateRangeChange = (type: 'start' | 'end', value: string) => {
    const newDateRange = { ...filters.dateRange, [type]: value }
    handleFilterChange('dateRange', newDateRange)
  }

  const resetFilters = () => {
    const defaultFilters: FilterOptions = {
      sentiment: 'all',
      market: 'all',
      minPosts: 0,
      maxPosts: 10000,
      dateRange: {
        start: '',
        end: '',
      },
    }
    onFiltersChange(defaultFilters)
  }

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* 필터 헤더 */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">필터</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={resetFilters}
            className="px-3 py-1 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            초기화
          </button>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
          >
            <svg
              className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      {/* 필터 내용 */}
      {isExpanded && (
        <div className="p-4 space-y-4">
          {/* 감정 필터 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              감정
            </label>
            <select
              value={filters.sentiment}
              onChange={(e) => handleFilterChange('sentiment', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">전체</option>
              <option value="positive">긍정</option>
              <option value="negative">부정</option>
              <option value="neutral">중립</option>
            </select>
          </div>

          {/* 시장 필터 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              시장
            </label>
            <select
              value={filters.market}
              onChange={(e) => handleFilterChange('market', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">전체</option>
              <option value="KOSPI">KOSPI</option>
              <option value="KOSDAQ">KOSDAQ</option>
            </select>
          </div>

          {/* 게시글 수 범위 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              게시글 수 범위
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="최소"
                value={filters.minPosts}
                onChange={(e) => handleFilterChange('minPosts', parseInt(e.target.value) || 0)}
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <span className="flex items-center text-gray-500">~</span>
              <input
                type="number"
                placeholder="최대"
                value={filters.maxPosts}
                onChange={(e) => handleFilterChange('maxPosts', parseInt(e.target.value) || 10000)}
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* 날짜 범위 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              날짜 범위
            </label>
            <div className="flex gap-2">
              <input
                type="date"
                value={filters.dateRange.start}
                onChange={(e) => handleDateRangeChange('start', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <span className="flex items-center text-gray-500">~</span>
              <input
                type="date"
                value={filters.dateRange.end}
                onChange={(e) => handleDateRangeChange('end', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* 활성 필터 표시 */}
          <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              활성 필터:
              {filters.sentiment !== 'all' && (
                <span className="inline-block ml-2 px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs">
                  감정: {filters.sentiment === 'positive' ? '긍정' : filters.sentiment === 'negative' ? '부정' : '중립'}
                </span>
              )}
              {filters.market !== 'all' && (
                <span className="inline-block ml-2 px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded text-xs">
                  시장: {filters.market}
                </span>
              )}
              {(filters.minPosts > 0 || filters.maxPosts < 10000) && (
                <span className="inline-block ml-2 px-2 py-1 bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 rounded text-xs">
                  게시글: {filters.minPosts}~{filters.maxPosts}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 