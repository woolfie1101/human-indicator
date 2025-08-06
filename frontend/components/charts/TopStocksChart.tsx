'use client'

import React from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
)

export interface TopStockData {
  code: string
  name: string
  sentiment_score: number
  sentiment_label: string
  posts_count: number
  change_percent: number
}

interface TopStocksChartProps {
  data: TopStockData[]
  title?: string
  height?: number
  className?: string
  maxItems?: number
}

export default function TopStocksChart({
  data,
  title = '인기 종목 TOP 5',
  height = 300,
  className = '',
  maxItems = 5,
}: TopStocksChartProps) {
  // 상위 N개 종목만 선택
  const topStocks = data
    .sort((a, b) => b.posts_count - a.posts_count)
    .slice(0, maxItems)

  const chartData = {
    labels: topStocks.map(stock => stock.name),
    datasets: [
      {
        label: '게시글 수',
        data: topStocks.map(stock => stock.posts_count),
        backgroundColor: topStocks.map(stock => {
          // 감정 점수에 따른 색상 결정
          if (stock.sentiment_score > 0.3) return 'rgba(34, 197, 94, 0.8)'
          if (stock.sentiment_score < -0.3) return 'rgba(239, 68, 68, 0.8)'
          return 'rgba(107, 114, 128, 0.8)'
        }),
        borderColor: topStocks.map(stock => {
          if (stock.sentiment_score > 0.3) return 'rgb(34, 197, 94)'
          if (stock.sentiment_score < -0.3) return 'rgb(239, 68, 68)'
          return 'rgb(107, 114, 128)'
        }),
        borderWidth: 2,
        borderRadius: 4,
        borderSkipped: false,
      },
      {
        label: '감정 점수',
        data: topStocks.map(stock => stock.sentiment_score * 100), // -100 ~ 100 범위로 변환
        backgroundColor: 'rgba(59, 130, 246, 0.6)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 2,
        borderRadius: 4,
        borderSkipped: false,
        yAxisID: 'y1',
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          color: '#374151',
        },
      },
      title: {
        display: !!title,
        text: title,
        color: '#111827',
        font: {
          size: 16,
          weight: 'bold' as const,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#374151',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          title: function(context: any) {
            const index = context[0].dataIndex
            const stock = topStocks[index]
            return `${stock.name} (${stock.code})`
          },
          label: function(context: any) {
            const label = context.dataset.label || ''
            const value = context.parsed.y
            const index = context.dataIndex
            const stock = topStocks[index]
            
            if (context.datasetIndex === 0) {
              // 게시글 수
              return `${label}: ${value.toLocaleString()}개`
            } else {
              // 감정 점수
              return `${label}: ${(value / 100).toFixed(2)} (${stock.sentiment_label})`
            }
          },
          afterLabel: function(context: any) {
            const index = context.dataIndex
            const stock = topStocks[index]
            return `변동률: ${stock.change_percent > 0 ? '+' : ''}${stock.change_percent.toFixed(2)}%`
          },
        },
      },
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: '종목명',
          color: '#374151',
        },
        grid: {
          display: false,
        },
        ticks: {
          color: '#6B7280',
          maxRotation: 45,
          minRotation: 0,
        },
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: '게시글 수',
          color: '#374151',
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        ticks: {
          color: '#6B7280',
        },
        beginAtZero: true,
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: '감정 점수',
          color: '#374151',
        },
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          color: '#6B7280',
          callback: function(value: any) {
            return (value / 100).toFixed(1)
          },
        },
        min: -100,
        max: 100,
      },
    },
  }

  if (!data || data.length === 0) {
    return (
      <div className={`flex items-center justify-center ${className}`} style={{ height }}>
        <div className="text-center text-gray-500">
          <div className="text-lg font-medium">데이터가 없습니다</div>
          <div className="text-sm">인기 종목 데이터를 불러올 수 없습니다.</div>
        </div>
      </div>
    )
  }

  return (
    <div className={className} style={{ height }}>
      <Bar data={chartData} options={options} />
    </div>
  )
} 