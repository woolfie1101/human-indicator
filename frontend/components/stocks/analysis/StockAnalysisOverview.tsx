'use client'

import React from 'react'
import Link from 'next/link'
import type { StockSummaryData, PostDetailData } from '@/lib/api'

interface StockAnalysisOverviewProps {
  summary: StockSummaryData
  recentPosts: PostDetailData[]
}

export default function StockAnalysisOverview({ summary, recentPosts }: StockAnalysisOverviewProps) {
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
    if (sentiment > 0.1) return '😊'
    if (sentiment < -0.1) return '😞'
    return '😐'
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ko-KR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const truncateText = (text: string, maxLength: number = 100) => {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  const totalPosts = summary.sentiment_summary.total_posts
  const positiveRatio = totalPosts > 0 ? (summary.sentiment_summary.positive_count / totalPosts * 100) : 0
  const negativeRatio = totalPosts > 0 ? (summary.sentiment_summary.negative_count / totalPosts * 100) : 0
  const neutralRatio = totalPosts > 0 ? (summary.sentiment_summary.neutral_count / totalPosts * 100) : 0

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 감정 분석 요약 */}
      <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          감정 분석 요약
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {totalPosts.toLocaleString()}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">총 게시글</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {positiveRatio.toFixed(1)}%
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">긍정</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {negativeRatio.toFixed(1)}%
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">부정</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">
              {neutralRatio.toFixed(1)}%
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">중립</div>
          </div>
        </div>

        {/* 감정 점수 게이지 */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              평균 감정 점수
            </span>
            <span className={`text-sm font-bold ${getSentimentColor(summary.sentiment_summary.avg_sentiment)}`}>
              {summary.sentiment_summary.avg_sentiment.toFixed(3)}
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all duration-300 ${
                summary.sentiment_summary.avg_sentiment > 0.1 
                  ? 'bg-green-500' 
                  : summary.sentiment_summary.avg_sentiment < -0.1 
                  ? 'bg-red-500' 
                  : 'bg-gray-500'
              }`}
              style={{ 
                width: `${Math.min(Math.max((summary.sentiment_summary.avg_sentiment + 1) * 50, 0), 100)}%` 
              }}
            ></div>
          </div>
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
            <span>-1.0 (매우 부정적)</span>
            <span>0.0 (중립)</span>
            <span>+1.0 (매우 긍정적)</span>
          </div>
        </div>

        {/* 최근 트렌드 */}
        {summary.recent_trend.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              최근 트렌드
            </h3>
            <div className="space-y-2">
              {summary.recent_trend.slice(-3).map((trend, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">
                    {new Date(trend.date).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                  </span>
                  <div className="flex items-center space-x-4">
                    <span className="text-gray-600 dark:text-gray-400">
                      {trend.post_count}개 게시글
                    </span>
                    <span className={`font-medium ${getSentimentColor(trend.avg_sentiment)}`}>
                      {trend.avg_sentiment.toFixed(3)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 최근 게시글 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            최근 게시글
          </h2>
          <Link
            href={`/posts?stock_code=${summary.stock.code}`}
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            모두 보기 →
          </Link>
        </div>

        {recentPosts.length > 0 ? (
          <div className="space-y-3">
            {recentPosts.map((post) => (
              <div key={post.id} className="border-b border-gray-200 dark:border-gray-700 pb-3 last:border-b-0">
                <div className="flex items-start justify-between mb-1">
                  <Link
                    href={`/posts/${post.id}`}
                    className="text-sm font-medium text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 line-clamp-2"
                  >
                    {post.title}
                  </Link>
                  <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium ${getSentimentColor(post.sentiment_score)} bg-opacity-10 ml-2 flex-shrink-0`}>
                    {getSentimentIcon(post.sentiment_score)}
                  </span>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                  {truncateText(post.content)}
                </p>
                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>{post.author}</span>
                  <span>{formatDate(post.created_at)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <div className="text-2xl mb-2">📝</div>
            <p>최근 게시글이 없습니다</p>
          </div>
        )}
      </div>
    </div>
  )
} 