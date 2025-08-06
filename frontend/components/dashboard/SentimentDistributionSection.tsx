'use client'

import React from 'react'
import { SentimentDistributionChart, SentimentDistributionData } from '../charts'

interface SentimentDistributionSectionProps {
  data: SentimentDistributionData
  className?: string
}

export default function SentimentDistributionSection({ data, className = '' }: SentimentDistributionSectionProps) {
  const total = data.positive + data.negative + data.neutral

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 ${className}`}>
      {/* 섹션 헤더 */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          감정 분포
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          전체 게시글의 감정 분포를 한눈에 확인하세요
        </p>
      </div>

      {/* 차트 영역 */}
      <div className="relative h-80">
        <SentimentDistributionChart
          data={data}
          title=""
          height={320}
          className="w-full"
        />
      </div>

      {/* 상세 통계 */}
      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {total > 0 ? ((data.positive / total) * 100).toFixed(1) : '0'}%
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            긍정 ({data.positive.toLocaleString()}개)
          </div>
        </div>
        
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">
            {total > 0 ? ((data.negative / total) * 100).toFixed(1) : '0'}%
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            부정 ({data.negative.toLocaleString()}개)
          </div>
        </div>
        
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">
            {total > 0 ? ((data.neutral / total) * 100).toFixed(1) : '0'}%
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            중립 ({data.neutral.toLocaleString()}개)
          </div>
        </div>
      </div>

      {/* 추가 정보 */}
      <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
        <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
          분석 기준
        </h3>
        <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
          <p>• <strong>긍정</strong>: 감정 점수 0.3 이상</p>
          <p>• <strong>부정</strong>: 감정 점수 -0.3 이하</p>
          <p>• <strong>중립</strong>: 감정 점수 -0.3 ~ 0.3</p>
          <p>• GPT-3.5 Turbo 모델을 사용한 감정 분석</p>
        </div>
      </div>
    </div>
  )
} 