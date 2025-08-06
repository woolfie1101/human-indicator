'use client'

import { useState, useEffect } from 'react'
import SentimentBadge from './SentimentBadge'

interface StockData {
  code: string
  name: string
  sentimentScore: number
  sentimentLabel: string
  postsCount: number
  changePercent: number
}

export default function TopStocksCard() {
  const [stocks, setStocks] = useState<StockData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 실제 API 호출 대신 임시 데이터 사용
    const fetchTopStocks = async () => {
      try {
        // TODO: 실제 API 엔드포인트로 교체
        const mockData: StockData[] = [
          { code: '005930', name: '삼성전자', sentimentScore: 0.45, sentimentLabel: 'positive', postsCount: 156, changePercent: 2.3 },
          { code: '000660', name: 'SK하이닉스', sentimentScore: 0.32, sentimentLabel: 'positive', postsCount: 89, changePercent: 1.8 },
          { code: '035420', name: 'NAVER', sentimentScore: -0.12, sentimentLabel: 'negative', postsCount: 67, changePercent: -0.5 },
          { code: '051910', name: 'LG화학', sentimentScore: 0.18, sentimentLabel: 'positive', postsCount: 45, changePercent: 1.2 },
          { code: '006400', name: '삼성SDI', sentimentScore: 0.28, sentimentLabel: 'positive', postsCount: 34, changePercent: 3.1 },
        ]
        
        setStocks(mockData)
      } catch (error) {
        console.error('인기 종목 데이터 로딩 실패:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchTopStocks()
  }, [])

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
        인기 종목 TOP 5
      </h2>
      
      <div className="space-y-3">
        {stocks.map((stock, index) => (
          <div key={stock.code} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full">
                <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                  {index + 1}
                </span>
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-gray-900 dark:text-white">
                    {stock.name}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {stock.code}
                  </span>
                </div>
                <div className="flex items-center space-x-2 mt-1">
                  <SentimentBadge label={stock.sentimentLabel} score={stock.sentimentScore} />
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {stock.postsCount}개 게시글
                  </span>
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <div className={`text-sm font-medium ${
                stock.changePercent > 0 
                  ? 'text-green-600 dark:text-green-400' 
                  : stock.changePercent < 0 
                    ? 'text-red-600 dark:text-red-400' 
                    : 'text-gray-600 dark:text-gray-400'
              }`}>
                {stock.changePercent > 0 ? '+' : ''}{stock.changePercent}%
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {stock.sentimentScore.toFixed(2)}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <a 
          href="/stocks" 
          className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
        >
          전체 종목 보기 →
        </a>
      </div>
    </div>
  )
} 