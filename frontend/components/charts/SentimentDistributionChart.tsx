'use client'

import React from 'react'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { Doughnut } from 'react-chartjs-2'

ChartJS.register(ArcElement, Tooltip, Legend)

export interface SentimentDistributionData {
  positive: number
  negative: number
  neutral: number
}

interface SentimentDistributionChartProps {
  data: SentimentDistributionData
  title?: string
  height?: number
  className?: string
}

export default function SentimentDistributionChart({
  data,
  title = '감정 분포',
  height = 300,
  className = '',
}: SentimentDistributionChartProps) {
  const [isDarkMode, setIsDarkMode] = React.useState(false)

  React.useEffect(() => {
    const checkDarkMode = () => {
      setIsDarkMode(document.documentElement.classList.contains('dark'))
    }
    
    checkDarkMode()
    
    // 테마 변경 감지를 위한 MutationObserver
    const observer = new MutationObserver(checkDarkMode)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    })
    
    return () => observer.disconnect()
  }, [])

  const total = data.positive + data.negative + data.neutral
  
  const chartData = {
    labels: ['긍정', '부정', '중립'],
    datasets: [
      {
        data: [data.positive, data.negative, data.neutral],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(107, 114, 128, 0.8)',
        ],
        borderColor: [
          'rgb(34, 197, 94)',
          'rgb(239, 68, 68)',
          'rgb(107, 114, 128)',
        ],
        borderWidth: 2,
        hoverBackgroundColor: [
          'rgba(34, 197, 94, 1)',
          'rgba(239, 68, 68, 1)',
          'rgba(107, 114, 128, 1)',
        ],
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // 기본 범례 완전 비활성화
      },
      title: {
        display: !!title,
        text: title,
        color: isDarkMode ? '#F9FAFB' : '#111827',
        font: {
          size: 16,
          weight: 'bold' as const,
        },
      },
      tooltip: {
        backgroundColor: isDarkMode ? 'rgba(0, 0, 0, 0.9)' : 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: isDarkMode ? '#4B5563' : '#374151',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context: any) {
            const label = context.label || ''
            const value = context.parsed
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0'
            return `${label}: ${value}개 (${percentage}%)`
          },
        },
      },
    },
    cutout: '60%',
  }

  if (!data || total === 0) {
    return (
      <div className={`flex items-center justify-center ${className}`} style={{ height }}>
        <div className="text-center text-gray-500">
          <div className="text-lg font-medium">데이터가 없습니다</div>
          <div className="text-sm">감정 분포 데이터를 불러올 수 없습니다.</div>
        </div>
      </div>
    )
  }

  return (
    <div className={className} style={{ height }}>
      <Doughnut data={chartData} options={options} />
      
      {/* Chart.js 기본 범례 완전 숨기기 */}
      <style dangerouslySetInnerHTML={{
        __html: `
          *[class*="legend"] {
            display: none !important;
            visibility: hidden !important;
            opacity: 0 !important;
            position: absolute !important;
            left: -9999px !important;
            top: -9999px !important;
            width: 0 !important;
            height: 0 !important;
            overflow: hidden !important;
          }
          canvas + div,
          canvas + div + div,
          canvas + div + div + div,
          canvas + div + div + div + div {
            display: none !important;
          }
          div[class*="legend"],
          ul[class*="legend"],
          li[class*="legend"] {
            display: none !important;
          }
        `
      }} />
      
      {/* 중앙 통계 정보 */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ transform: 'translateY(5px)' }}>
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {total.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-300">총 게시글</div>
        </div>
      </div>
      
      {/* 커스텀 범례 */}
      {/* <div className="absolute bottom-0 left-0 right-0 flex justify-center space-x-6 pb-2">
        {[
          { label: '긍정', value: data.positive, color: 'rgb(34, 197, 94)' },
          { label: '부정', value: data.negative, color: 'rgb(239, 68, 68)' },
          { label: '중립', value: data.neutral, color: 'rgb(107, 114, 128)' }
        ].map((item, index) => {
          const percentage = total > 0 ? ((item.value / total) * 100).toFixed(1) : '0'
          return (
            <div key={index} className="flex items-center space-x-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: item.color }}
              />
              <span className={`text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                {item.label} ({percentage}%)
              </span>
            </div>
          )
        })}
      </div> */}
    </div>
  )
} 