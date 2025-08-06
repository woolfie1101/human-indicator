'use client'

import React, { useState } from 'react'

interface PostsFilterProps {
  filters: {
    sortBy: 'latest' | 'sentiment' | 'comments' | 'likes'
    sentimentFilter: string
    stockCode: string
    search: string
    timeRange: '1d' | '7d' | '30d' | '90d'
  }
  onFilterChange: (filters: Partial<PostsFilterProps['filters']>) => void
}

export default function PostsFilter({ filters, onFilterChange }: PostsFilterProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const handleInputChange = (field: keyof typeof filters, value: string) => {
    onFilterChange({ [field]: value })
  }

  const clearFilters = () => {
    onFilterChange({
      sortBy: 'latest',
      sentimentFilter: '',
      stockCode: '',
      search: '',
      timeRange: '7d',
    })
  }

  const hasActiveFilters = filters.sentimentFilter || filters.stockCode || filters.search || filters.sortBy !== 'latest' || filters.timeRange !== '7d'

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          필터
        </h2>
        <div className="flex items-center space-x-2">
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="px-3 py-1 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
            >
              필터 초기화
            </button>
          )}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="px-3 py-1 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md transition-colors"
          >
            {isExpanded ? '접기' : '펼치기'}
          </button>
        </div>
      </div>

      {/* 기본 필터 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {/* 정렬 기준 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            정렬 기준
          </label>
          <select
            value={filters.sortBy}
            onChange={(e) => handleInputChange('sortBy', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="latest">최신순</option>
            <option value="sentiment">감정순</option>
            <option value="comments">댓글순</option>
            <option value="likes">좋아요순</option>
          </select>
        </div>

        {/* 기간 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            기간
          </label>
          <select
            value={filters.timeRange}
            onChange={(e) => handleInputChange('timeRange', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="1d">1일</option>
            <option value="7d">7일</option>
            <option value="30d">30일</option>
            <option value="90d">90일</option>
          </select>
        </div>

        {/* 감정 필터 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            감정
          </label>
          <select
            value={filters.sentimentFilter}
            onChange={(e) => handleInputChange('sentimentFilter', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">전체</option>
            <option value="positive">긍정</option>
            <option value="negative">부정</option>
            <option value="neutral">중립</option>
          </select>
        </div>

        {/* 종목 코드 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            종목 코드
          </label>
          <input
            type="text"
            value={filters.stockCode}
            onChange={(e) => handleInputChange('stockCode', e.target.value)}
            placeholder="예: 005930"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* 확장된 필터 */}
      {isExpanded && (
        <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 검색 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                검색
              </label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleInputChange('search', e.target.value)}
                placeholder="제목 또는 내용에서 검색..."
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* 활성 필터 표시 */}
      {hasActiveFilters && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">활성 필터:</span>
            <div className="flex flex-wrap gap-2">
              {filters.sortBy !== 'latest' && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                  정렬: {filters.sortBy === 'sentiment' ? '감정순' : filters.sortBy === 'comments' ? '댓글순' : '좋아요순'}
                </span>
              )}
              {filters.timeRange !== '7d' && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                  기간: {filters.timeRange === '1d' ? '1일' : filters.timeRange === '30d' ? '30일' : '90일'}
                </span>
              )}
              {filters.sentimentFilter && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
                  감정: {filters.sentimentFilter === 'positive' ? '긍정' : filters.sentimentFilter === 'negative' ? '부정' : '중립'}
                </span>
              )}
              {filters.stockCode && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200">
                  종목: {filters.stockCode}
                </span>
              )}
              {filters.search && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200">
                  검색: {filters.search}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 