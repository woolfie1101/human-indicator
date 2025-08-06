'use client'

import React from 'react'
import type { PostsSummaryData } from '@/lib/api'

interface PostsSummaryProps {
  summary: PostsSummaryData
}

export default function PostsSummary({ summary }: PostsSummaryProps) {
  const totalPosts = summary.total_posts
  const positiveRatio = totalPosts > 0 ? (summary.positive_count / totalPosts * 100) : 0
  const negativeRatio = totalPosts > 0 ? (summary.negative_count / totalPosts * 100) : 0
  const neutralRatio = totalPosts > 0 ? (summary.neutral_count / totalPosts * 100) : 0

  const cards = [
    {
      title: '총 게시글',
      value: totalPosts.toLocaleString(),
      unit: '개',
      icon: '📝',
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    },
    {
      title: '긍정 게시글',
      value: summary.positive_count.toLocaleString(),
      unit: '개',
      percentage: positiveRatio.toFixed(1) + '%',
      icon: '😊',
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-50 dark:bg-green-900/20',
    },
    {
      title: '부정 게시글',
      value: summary.negative_count.toLocaleString(),
      unit: '개',
      percentage: negativeRatio.toFixed(1) + '%',
      icon: '😞',
      color: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-50 dark:bg-red-900/20',
    },
    {
      title: '중립 게시글',
      value: summary.neutral_count.toLocaleString(),
      unit: '개',
      percentage: neutralRatio.toFixed(1) + '%',
      icon: '😐',
      color: 'text-gray-600 dark:text-gray-400',
      bgColor: 'bg-gray-50 dark:bg-gray-700',
    },
    {
      title: '평균 감정',
      value: summary.avg_sentiment.toFixed(3),
      unit: '',
      icon: '📊',
      color: summary.avg_sentiment > 0.1 
        ? 'text-green-600 dark:text-green-400' 
        : summary.avg_sentiment < -0.1 
        ? 'text-red-600 dark:text-red-400' 
        : 'text-gray-600 dark:text-gray-400',
      bgColor: summary.avg_sentiment > 0.1 
        ? 'bg-green-50 dark:bg-green-900/20' 
        : summary.avg_sentiment < -0.1 
        ? 'bg-red-50 dark:bg-red-900/20' 
        : 'bg-gray-50 dark:bg-gray-700',
    },
    {
      title: '언급 종목',
      value: summary.unique_stocks.toLocaleString(),
      unit: '개',
      icon: '📈',
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20',
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {cards.map((card, index) => (
        <div
          key={index}
          className={`${card.bgColor} rounded-lg border border-gray-200 dark:border-gray-700 p-6`}
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                {card.title}
              </p>
              <div className="flex items-baseline space-x-1">
                <span className={`text-2xl font-bold ${card.color}`}>
                  {card.value}
                </span>
                {card.unit && (
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {card.unit}
                  </span>
                )}
                {card.percentage && (
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    ({card.percentage})
                  </span>
                )}
              </div>
            </div>
            <div className={`text-2xl ${card.color}`}>
              {card.icon}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
} 