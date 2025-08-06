'use client'

import React from 'react'

interface ChartSkeletonProps {
  height?: number
  className?: string
  showTitle?: boolean
  showLegend?: boolean
}

export default function ChartSkeleton({
  height = 300,
  className = '',
  showTitle = true,
  showLegend = true,
}: ChartSkeletonProps) {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 ${className}`}>
      {/* 제목 스켈레톤 */}
      {showTitle && (
        <div className="mb-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3 animate-pulse"></div>
        </div>
      )}

      {/* 범례 스켈레톤 */}
      {showLegend && (
        <div className="mb-4 flex gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="w-3 h-3 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16 animate-pulse"></div>
            </div>
          ))}
        </div>
      )}

      {/* 차트 영역 스켈레톤 */}
      <div 
        className="relative bg-gray-50 dark:bg-gray-900 rounded-lg overflow-hidden"
        style={{ height: height - (showTitle ? 80 : 40) - (showLegend ? 40 : 0) }}
      >
        {/* 그리드 라인 */}
        <div className="absolute inset-0">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-full border-t border-gray-200 dark:border-gray-700"
              style={{ top: `${(i + 1) * 20}%` }}
            ></div>
          ))}
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="absolute h-full border-l border-gray-200 dark:border-gray-700"
              style={{ left: `${(i + 1) * 12.5}%` }}
            ></div>
          ))}
        </div>

        {/* 데이터 라인 스켈레톤 */}
        <div className="absolute inset-0 flex items-end justify-center">
          <div className="w-full h-full flex items-end justify-around px-4 pb-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="w-8 bg-gradient-to-t from-blue-200 to-blue-100 dark:from-blue-800 dark:to-blue-700 rounded-t animate-pulse"
                style={{ 
                  height: `${Math.random() * 60 + 20}%`,
                  animationDelay: `${i * 0.1}s`
                }}
              ></div>
            ))}
          </div>
        </div>

        {/* 로딩 오버레이 */}
        <div className="absolute inset-0 bg-white/50 dark:bg-gray-800/50 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">데이터 로딩 중...</div>
          </div>
        </div>
      </div>
    </div>
  )
} 