'use client'

import React from 'react'
import Link from 'next/link'
import type { PostDetailData } from '@/lib/api'

interface PostsListProps {
  posts: PostDetailData[]
  pagination: {
    limit: number
    offset: number
  }
  onPageChange: (offset: number) => void
  isLoading: boolean
}

export default function PostsList({ posts, pagination, onPageChange, isLoading }: PostsListProps) {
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
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const truncateText = (text: string, maxLength: number = 150) => {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  if (!posts || posts.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        <div className="text-4xl mb-2">📝</div>
        <p>게시글이 없습니다</p>
        <p className="text-sm mt-1">필터 조건을 변경해보세요</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* 게시글 목록 */}
      <div className="grid gap-4">
        {posts.map((post) => (
          <div
            key={post.id}
            className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                {/* 제목 및 감정 라벨 */}
                <div className="flex items-center space-x-2 mb-2">
                  <Link
                    href={`/posts/${post.id}`}
                    className="text-lg font-medium text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 truncate"
                  >
                    {post.title}
                  </Link>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getSentimentColor(post.sentiment_score)} bg-opacity-10`}>
                    {getSentimentIcon(post.sentiment_score)} {getSentimentLabel(post.sentiment_score)}
                  </span>
                </div>
                
                {/* 내용 미리보기 */}
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  {truncateText(post.content)}
                </p>
                
                {/* 메타 정보 */}
                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center space-x-4">
                    <span>작성자: {post.author}</span>
                    <span>작성일: {formatDate(post.created_at)}</span>
                    {post.stock_name && (
                      <Link
                        href={`/stocks/${post.stock_code}`}
                        className="text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        📈 {post.stock_name}
                      </Link>
                    )}
                  </div>
                  <div className="flex items-center space-x-4">
                    <span>💬 {post.comment_count}</span>
                    <span>👍 {post.like_count}</span>
                    <span className={`font-medium ${getSentimentColor(post.sentiment_score)}`}>
                      감정: {post.sentiment_score.toFixed(3)}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* 액션 버튼 */}
              <div className="ml-4 flex-shrink-0 flex flex-col space-y-2">
                <Link
                  href={`/posts/${post.id}`}
                  className="inline-flex items-center px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  상세보기
                </Link>
                <a
                  href={post.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  원본보기
                  <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              </div>
            </div>
            
            {/* 감정 분석 상세 정보 */}
            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <div className="flex items-center space-x-4">
                  <span>감정 라벨: {post.sentiment_label}</span>
                  <span>신뢰도: {(post.confidence_score * 100).toFixed(1)}%</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        post.sentiment_score > 0.1 
                          ? 'bg-green-500' 
                          : post.sentiment_score < -0.1 
                          ? 'bg-red-500' 
                          : 'bg-gray-500'
                      }`}
                      style={{ width: `${Math.abs(post.sentiment_score) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-xs">
                    {Math.abs(post.sentiment_score * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 페이지네이션 */}
      <div className="flex items-center justify-between pt-6">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {pagination.offset + 1} - {pagination.offset + posts.length} / 총 {posts.length}개
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => onPageChange(Math.max(0, pagination.offset - pagination.limit))}
            disabled={pagination.offset === 0 || isLoading}
            className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            이전
          </button>
          <button
            onClick={() => onPageChange(pagination.offset + pagination.limit)}
            disabled={posts.length < pagination.limit || isLoading}
            className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            다음
          </button>
        </div>
      </div>
    </div>
  )
} 