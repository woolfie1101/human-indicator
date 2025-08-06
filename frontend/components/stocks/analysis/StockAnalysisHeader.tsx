'use client'

import React from 'react'
import Link from 'next/link'
import type { StockDetailData } from '@/lib/api'

interface StockAnalysisHeaderProps {
  stockInfo: StockDetailData
  timeRange: '1d' | '7d' | '30d' | '90d'
  onTimeRangeChange: (timeRange: '1d' | '7d' | '30d' | '90d') => void
}

export default function StockAnalysisHeader({ 
  stockInfo, 
  timeRange, 
  onTimeRangeChange 
}: StockAnalysisHeaderProps) {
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

  const formatMarketCap = (marketCap: string) => {
    const num = parseFloat(marketCap)
    if (num >= 1000000000000) {
      return `${(num / 1000000000000).toFixed(1)}조원`
    } else if (num >= 100000000) {
      return `${(num / 100000000).toFixed(1)}억원`
    } else if (num >= 10000) {
      return `${(num / 10000).toFixed(1)}만원`
    }
    return `${num.toLocaleString()}원`
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* 종목 기본 정보 */}
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">📊</span>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stockInfo.name}
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400">
                  {stockInfo.code}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getSentimentColor(stockInfo.avg_sentiment)} bg-opacity-10`}>
                {getSentimentIcon(stockInfo.avg_sentiment)} {getSentimentLabel(stockInfo.avg_sentiment)}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                감정: {stockInfo.avg_sentiment.toFixed(3)}
              </span>
            </div>
          </div>

          {/* 종목 상세 정보 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="flex items-center space-x-2">
              <span className="text-gray-500 dark:text-gray-400">📈</span>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">시가총액</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {formatMarketCap(stockInfo.market_cap)}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-gray-500 dark:text-gray-400">🏢</span>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">섹터</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {stockInfo.sector || '정보 없음'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-gray-500 dark:text-gray-400">💬</span>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">분석된 게시글</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {stockInfo.post_count.toLocaleString()}개
                </p>
              </div>
            </div>
          </div>

          {/* 네비게이션 링크 */}
          <div className="flex items-center space-x-4">
            <Link
              href={`/stocks/${stockInfo.code}`}
              className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              📋 종목 상세
            </Link>
            <Link
              href={`/posts?stock_code=${stockInfo.code}`}
              className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              📝 관련 게시글
            </Link>
            <button
              onClick={() => window.open(`https://finance.naver.com/item/main.naver?code=${stockInfo.code}`, '_blank')}
              className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              🔗 네이버 금융
            </button>
          </div>
        </div>

        {/* 시간 범위 선택 */}
        <div className="flex-shrink-0 ml-6">
          <div className="flex flex-col space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              분석 기간
            </label>
            <select
              value={timeRange}
              onChange={(e) => onTimeRangeChange(e.target.value as typeof timeRange)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="1d">1일</option>
              <option value="7d">7일</option>
              <option value="30d">30일</option>
              <option value="90d">90일</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
} 