'use client'

import React from 'react'
import type { StockDetailData } from '@/lib/api'

interface StockDetailHeaderProps {
  stock: StockDetailData
}

export default function StockDetailHeader({ stock }: StockDetailHeaderProps) {
  const getSentimentColor = (sentiment: number) => {
    if (sentiment > 0.1) return 'text-green-600 dark:text-green-400'
    if (sentiment < -0.1) return 'text-red-600 dark:text-red-400'
    return 'text-gray-600 dark:text-gray-400'
  }

  const getSentimentLabel = (sentiment: number) => {
    if (sentiment > 0.1) return '긍정'
    if (sentiment < -0.1) return '부정'
    return '중립'
  }

  const getSentimentIcon = (sentiment: number) => {
    if (sentiment > 0.1) return '📈'
    if (sentiment < -0.1) return '📉'
    return '➡️'
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        {/* 종목 기본 정보 */}
        <div className="flex-1">
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                {stock.name}
              </span>
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm rounded">
                {stock.code}
              </span>
            </div>
            {stock.sector && (
              <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-sm rounded-full">
                {stock.sector}
              </span>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">시가총액</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {stock.market_cap ? `${parseInt(stock.market_cap).toLocaleString()}억원` : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">총 게시글</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {stock.post_count.toLocaleString()}개
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">평균 감정</p>
              <div className="flex items-center space-x-2">
                <span className="text-lg font-semibold text-gray-900 dark:text-white">
                  {stock.avg_sentiment.toFixed(2)}
                </span>
                <span className={`text-sm ${getSentimentColor(stock.avg_sentiment)}`}>
                  {getSentimentIcon(stock.avg_sentiment)} {getSentimentLabel(stock.avg_sentiment)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 감정 지표 요약 */}
        <div className="mt-6 lg:mt-0 lg:ml-8">
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
              감정 지표 요약
            </h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">감정 점수</span>
                <span className={`font-medium ${getSentimentColor(stock.avg_sentiment)}`}>
                  {stock.avg_sentiment.toFixed(3)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">활성도</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {stock.post_count > 100 ? '높음' : stock.post_count > 50 ? '보통' : '낮음'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">분석 상태</span>
                <span className="font-medium text-green-600 dark:text-green-400">
                  완료
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 