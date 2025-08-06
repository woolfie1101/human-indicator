'use client'

import React, { useState, useEffect, useRef } from 'react'

interface ResponsiveChartProps {
  children: React.ReactNode
  className?: string
  aspectRatio?: number // width / height
  minHeight?: number
  maxHeight?: number
  breakpoints?: {
    sm?: number
    md?: number
    lg?: number
    xl?: number
  }
}

export default function ResponsiveChart({
  children,
  className = '',
  aspectRatio = 16 / 9,
  minHeight = 200,
  maxHeight = 600,
  breakpoints = {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
  },
}: ResponsiveChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth
        let calculatedHeight = containerWidth / aspectRatio

        // 최소/최대 높이 제한
        calculatedHeight = Math.max(minHeight, Math.min(maxHeight, calculatedHeight))

        // 브레이크포인트에 따른 높이 조정
        if (containerWidth < (breakpoints.sm || 640)) {
          calculatedHeight = Math.min(calculatedHeight, 250)
        } else if (containerWidth < (breakpoints.md || 768)) {
          calculatedHeight = Math.min(calculatedHeight, 300)
        } else if (containerWidth < (breakpoints.lg || 1024)) {
          calculatedHeight = Math.min(calculatedHeight, 400)
        } else if (containerWidth < (breakpoints.xl || 1280)) {
          calculatedHeight = Math.min(calculatedHeight, 500)
        }

        setDimensions({ width: containerWidth, height: calculatedHeight })
      }
    }

    updateDimensions()

    const resizeObserver = new ResizeObserver(updateDimensions)
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current)
    }

    window.addEventListener('resize', updateDimensions)

    return () => {
      resizeObserver.disconnect()
      window.removeEventListener('resize', updateDimensions)
    }
  }, [aspectRatio, minHeight, maxHeight, breakpoints])

  return (
    <div
      ref={containerRef}
      className={`w-full ${className}`}
      style={{ height: dimensions.height }}
    >
      {dimensions.width > 0 && (
        <div style={{ width: '100%', height: '100%' }}>
          {children}
        </div>
      )}
    </div>
  )
} 