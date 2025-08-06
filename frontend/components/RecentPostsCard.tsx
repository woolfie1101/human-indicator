'use client'

import { useState, useEffect } from 'react'
import SentimentBadge from './SentimentBadge'

interface PostData {
  id: number
  title: string
  content: string
  author: string
  stockCode: string
  stockName: string
  sentimentLabel: string
  sentimentScore: number
  commentsCount: number
  likesCount: number
  createdAt: string
}

export default function RecentPostsCard() {
  const [posts, setPosts] = useState<PostData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 실제 API 호출 대신 임시 데이터 사용
    const fetchRecentPosts = async () => {
      try {
        // TODO: 실제 API 엔드포인트로 교체
        const mockData: PostData[] = [
          {
            id: 1,
            title: '삼성전자 실적 발표 후 주가 전망',
            content: '삼성전자가 예상보다 좋은 실적을 발표했는데, 주가가 상승할 것 같습니다...',
            author: '투자자A',
            stockCode: '005930',
            stockName: '삼성전자',
            sentimentLabel: 'positive',
            sentimentScore: 0.45,
            commentsCount: 23,
            likesCount: 45,
            createdAt: '2024-01-07T10:30:00Z'
          },
          {
            id: 2,
            title: 'LG화학 배터리 부문 실적 부진',
            content: 'LG화학의 배터리 부문 실적이 예상보다 부진해서 걱정입니다...',
            author: '분석가B',
            stockCode: '051910',
            stockName: 'LG화학',
            sentimentLabel: 'negative',
            sentimentScore: -0.32,
            commentsCount: 15,
            likesCount: 8,
            createdAt: '2024-01-07T09:15:00Z'
          },
          {
            id: 3,
            title: 'SK하이닉스 반도체 수요 전망',
            content: 'SK하이닉스의 반도체 수요가 점차 회복되고 있다는 소식이 있습니다...',
            author: '전문가C',
            stockCode: '000660',
            stockName: 'SK하이닉스',
            sentimentLabel: 'positive',
            sentimentScore: 0.28,
            commentsCount: 31,
            likesCount: 67,
            createdAt: '2024-01-07T08:45:00Z'
          },
          {
            id: 4,
            title: 'NAVER 검색 시장 점유율 변화',
            content: 'NAVER의 검색 시장 점유율에 대한 다양한 의견이 나오고 있습니다...',
            author: '관찰자D',
            stockCode: '035420',
            stockName: 'NAVER',
            sentimentLabel: 'neutral',
            sentimentScore: 0.05,
            commentsCount: 12,
            likesCount: 19,
            createdAt: '2024-01-07T07:20:00Z'
          },
          {
            id: 5,
            title: '삼성SDI 전기차 배터리 기술 혁신',
            content: '삼성SDI가 새로운 전기차 배터리 기술을 개발했다는 소식입니다...',
            author: '기술전문가E',
            stockCode: '006400',
            stockName: '삼성SDI',
            sentimentLabel: 'positive',
            sentimentScore: 0.38,
            commentsCount: 28,
            likesCount: 52,
            createdAt: '2024-01-07T06:10:00Z'
          }
        ]
        
        setPosts(mockData)
      } catch (error) {
        console.error('최근 게시글 데이터 로딩 실패:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchRecentPosts()
  }, [])

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
        최근 게시글
      </h2>
      
      <div className="space-y-4">
        {posts.map((post) => (
          <div key={post.id} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {post.title}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                  {post.content}
                </p>
              </div>
              <SentimentBadge label={post.sentimentLabel} score={post.sentimentScore} />
            </div>
            
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <div className="flex items-center space-x-4">
                <span>{post.author}</span>
                <span className="text-blue-600 dark:text-blue-400 font-medium">
                  {post.stockName} ({post.stockCode})
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="flex items-center">
                  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  {post.commentsCount}
                </span>
                <span className="flex items-center">
                  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                  </svg>
                  {post.likesCount}
                </span>
                <span>
                  {new Date(post.createdAt).toLocaleDateString('ko-KR', { 
                    month: 'short', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <a 
          href="/posts" 
          className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
        >
          전체 게시글 보기 →
        </a>
      </div>
    </div>
  )
} 