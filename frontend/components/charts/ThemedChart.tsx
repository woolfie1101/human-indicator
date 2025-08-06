'use client'

import React from 'react'
import { useTheme } from './theme'

interface ThemedChartProps {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

export default function ThemedChart({
  children,
  className = '',
  style = {},
}: ThemedChartProps) {
  const theme = useTheme()

  const themedStyle: React.CSSProperties = {
    backgroundColor: theme.colors.background,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: theme.borderRadius,
    boxShadow: theme.shadow,
    padding: theme.spacing.padding,
    ...style,
  }

  return (
    <div className={className} style={themedStyle}>
      {children}
    </div>
  )
} 