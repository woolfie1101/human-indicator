import React from 'react'

// 차트 테마 설정
export interface ChartTheme {
  colors: {
    primary: string
    secondary: string
    success: string
    danger: string
    warning: string
    info: string
    neutral: string
    background: string
    text: string
    border: string
    grid: string
  }
  fonts: {
    family: string
    size: {
      small: number
      medium: number
      large: number
    }
  }
  spacing: {
    padding: number
    margin: number
  }
  borderRadius: number
  shadow: string
}

// 라이트 테마
export const lightTheme: ChartTheme = {
  colors: {
    primary: '#3B82F6', // blue-500
    secondary: '#6B7280', // gray-500
    success: '#22C55E', // green-500
    danger: '#EF4444', // red-500
    warning: '#F59E0B', // amber-500
    info: '#06B6D4', // cyan-500
    neutral: '#6B7280', // gray-500
    background: '#FFFFFF',
    text: '#111827', // gray-900
    border: '#E5E7EB', // gray-200
    grid: 'rgba(0, 0, 0, 0.1)',
  },
  fonts: {
    family: 'Inter, system-ui, sans-serif',
    size: {
      small: 11,
      medium: 14,
      large: 16,
    },
  },
  spacing: {
    padding: 16,
    margin: 8,
  },
  borderRadius: 8,
  shadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
}

// 다크 테마
export const darkTheme: ChartTheme = {
  colors: {
    primary: '#60A5FA', // blue-400
    secondary: '#9CA3AF', // gray-400
    success: '#4ADE80', // green-400
    danger: '#F87171', // red-400
    warning: '#FBBF24', // amber-400
    info: '#22D3EE', // cyan-400
    neutral: '#9CA3AF', // gray-400
    background: '#1F2937', // gray-800
    text: '#F9FAFB', // gray-50
    border: '#374151', // gray-700
    grid: 'rgba(255, 255, 255, 0.1)',
  },
  fonts: {
    family: 'Inter, system-ui, sans-serif',
    size: {
      small: 11,
      medium: 14,
      large: 16,
    },
  },
  spacing: {
    padding: 16,
    margin: 8,
  },
  borderRadius: 8,
  shadow: '0 1px 3px 0 rgba(0, 0, 0, 0.3), 0 1px 2px 0 rgba(0, 0, 0, 0.2)',
}

// 감정별 색상 팔레트
export const sentimentColors = {
  positive: {
    light: '#22C55E', // green-500
    dark: '#4ADE80', // green-400
    alpha: 'rgba(34, 197, 94, 0.1)',
  },
  negative: {
    light: '#EF4444', // red-500
    dark: '#F87171', // red-400
    alpha: 'rgba(239, 68, 68, 0.1)',
  },
  neutral: {
    light: '#6B7280', // gray-500
    dark: '#9CA3AF', // gray-400
    alpha: 'rgba(107, 114, 128, 0.1)',
  },
}

// 차트 타입별 기본 색상
export const chartTypeColors = {
  line: {
    primary: '#3B82F6',
    secondary: '#22C55E',
    tertiary: '#F59E0B',
  },
  bar: {
    primary: '#3B82F6',
    secondary: '#22C55E',
    tertiary: '#EF4444',
  },
  doughnut: {
    primary: '#3B82F6',
    secondary: '#22C55E',
    tertiary: '#F59E0B',
  },
  area: {
    primary: '#3B82F6',
    secondary: '#22C55E',
    tertiary: '#F59E0B',
  },
}

// Chart.js 옵션 생성 함수
export function createChartOptions(theme: ChartTheme, options: any = {}) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: theme.spacing.padding,
          color: theme.colors.text,
          font: {
            family: theme.fonts.family,
            size: theme.fonts.size.medium,
          },
        },
      },
      title: {
        display: true,
        color: theme.colors.text,
        font: {
          family: theme.fonts.family,
          size: theme.fonts.size.large,
          weight: 'bold' as const,
        },
      },
      tooltip: {
        backgroundColor: theme.colors.background === '#FFFFFF' 
          ? 'rgba(0, 0, 0, 0.8)' 
          : 'rgba(0, 0, 0, 0.9)',
        titleColor: '#FFFFFF',
        bodyColor: '#FFFFFF',
        borderColor: theme.colors.border,
        borderWidth: 1,
        cornerRadius: theme.borderRadius,
        displayColors: true,
        titleFont: {
          family: theme.fonts.family,
          size: theme.fonts.size.medium,
        },
        bodyFont: {
          family: theme.fonts.family,
          size: theme.fonts.size.small,
        },
        ...options.tooltip,
      },
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          color: theme.colors.text,
          font: {
            family: theme.fonts.family,
            size: theme.fonts.size.medium,
          },
        },
        grid: {
          color: theme.colors.grid,
        },
        ticks: {
          color: theme.colors.text,
          font: {
            family: theme.fonts.family,
            size: theme.fonts.size.small,
          },
        },
      },
      y: {
        display: true,
        title: {
          display: true,
          color: theme.colors.text,
          font: {
            family: theme.fonts.family,
            size: theme.fonts.size.medium,
          },
        },
        grid: {
          color: theme.colors.grid,
        },
        ticks: {
          color: theme.colors.text,
          font: {
            family: theme.fonts.family,
            size: theme.fonts.size.small,
          },
        },
      },
    },
    ...options,
  }
}

// 현재 테마 감지 함수
export function getCurrentTheme(): ChartTheme {
  if (typeof window !== 'undefined') {
    const isDark = document.documentElement.classList.contains('dark')
    return isDark ? darkTheme : lightTheme
  }
  return lightTheme
}

// 테마 변경 감지 훅
export function useTheme() {
  const [theme, setTheme] = React.useState<ChartTheme>(getCurrentTheme)

  React.useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(getCurrentTheme())
    })

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })

    return () => observer.disconnect()
  }, [])

  return theme
} 