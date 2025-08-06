'use client'

interface SentimentBadgeProps {
  label: 'positive' | 'negative' | 'neutral'
  score: number
  size?: 'sm' | 'md' | 'lg'
}

export default function SentimentBadge({ label, score, size = 'sm' }: SentimentBadgeProps) {
  const getBadgeStyles = () => {
    const baseStyles = 'inline-flex items-center px-2 rounded-full text-xs font-medium'
    
    switch (label) {
      case 'positive':
        return `${baseStyles} bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200`
      case 'negative':
        return `${baseStyles} bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200`
      case 'neutral':
        return `${baseStyles} bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200`
      default:
        return `${baseStyles} bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200`
    }
  }

  const getLabelText = () => {
    switch (label) {
      case 'positive':
        return '긍정'
      case 'negative':
        return '부정'
      case 'neutral':
        return '중립'
      default:
        return '알 수 없음'
    }
  }

  const getScoreColor = () => {
    if (score > 0.3) return 'text-emerald-600 dark:text-emerald-400'
    if (score < -0.3) return 'text-red-600 dark:text-red-400'
    return 'text-gray-600 dark:text-gray-400'
  }

  const sizeStyles = {
    sm: 'text-xs px-1.5 py-0.5',
    md: 'text-sm px-2 py-1',
    lg: 'text-base px-3 py-1.5'
  }

  return (
    <div className="flex items-center space-x-1">
      <span className={`${getBadgeStyles()} ${sizeStyles[size]}`}>
        {getLabelText()}
      </span>
      <span className={`text-xs font-medium ${getScoreColor()}`}>
        {score.toFixed(2)}
      </span>
    </div>
  )
} 