'use client'

import React from 'react'

interface ChartErrorProps {
  error?: string
  onRetry?: () => void
  height?: number
  className?: string
}

export default function ChartError({
  error = '데이터를 불러오는 중 오류가 발생했습니다.',
  onRetry,
  height = 300,
  className = '',
}: ChartErrorProps) {
  return (
    <div 
      className={`bg-white dark:bg-gray-800 rounded-lg border border-red-200 dark:border-red-800 p-4 ${className}`}
      style={{ height }}
    >
      <div className="h-full flex flex-col items-center justify-center text-center">
        {/* 오류 아이콘 */}
        <div className="mb-4">
          <svg 
            className="w-12 h-12 text-red-500 dark:text-red-400" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" 
            />
          </svg>
        </div>

        {/* 오류 메시지 */}
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            차트 로드 실패
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 max-w-md">
            {error}
          </p>
        </div>

        {/* 재시도 버튼 */}
        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
          >
            <svg 
              className="w-4 h-4 mr-2" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
              />
            </svg>
            다시 시도
          </button>
        )}

        {/* 추가 도움말 */}
        <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
          <p>문제가 지속되면 페이지를 새로고침하거나</p>
          <p>잠시 후 다시 시도해주세요.</p>
        </div>
      </div>
    </div>
  )
} 