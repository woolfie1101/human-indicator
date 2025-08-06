import { useState, useCallback } from 'react'

export type ChartState = 'idle' | 'loading' | 'success' | 'error'

export interface ChartStateData<T = any> {
  state: ChartState
  data: T | null
  error: string | null
  lastUpdated: Date | null
}

export interface UseChartStateOptions {
  autoRefresh?: boolean
  refreshInterval?: number
  retryCount?: number
  retryDelay?: number
}

export function useChartState<T = any>(
  initialData: T | null = null,
  options: UseChartStateOptions = {}
) {
  const {
    autoRefresh = false,
    refreshInterval = 30000, // 30초
    retryCount = 3,
    retryDelay = 1000, // 1초
  } = options

  const [chartState, setChartState] = useState<ChartStateData<T>>({
    state: 'idle',
    data: initialData,
    error: null,
    lastUpdated: null,
  })

  const [retryAttempts, setRetryAttempts] = useState(0)

  // 로딩 상태 설정
  const setLoading = useCallback(() => {
    setChartState(prev => ({
      ...prev,
      state: 'loading',
      error: null,
    }))
  }, [])

  // 성공 상태 설정
  const setSuccess = useCallback((data: T) => {
    setChartState({
      state: 'success',
      data,
      error: null,
      lastUpdated: new Date(),
    })
    setRetryAttempts(0) // 재시도 카운트 리셋
  }, [])

  // 오류 상태 설정
  const setError = useCallback((error: string) => {
    setChartState(prev => ({
      ...prev,
      state: 'error',
      error,
    }))
  }, [])

  // 데이터 새로고침
  const refresh = useCallback(async (fetchFunction: () => Promise<T>) => {
    try {
      setLoading()
      const data = await fetchFunction()
      setSuccess(data)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.'
      setError(errorMessage)
    }
  }, [setLoading, setSuccess, setError])

  // 재시도 로직
  const retry = useCallback(async (fetchFunction: () => Promise<T>) => {
    if (retryAttempts >= retryCount) {
      setError('최대 재시도 횟수를 초과했습니다.')
      return
    }

    setRetryAttempts(prev => prev + 1)
    
    setTimeout(async () => {
      try {
        setLoading()
        const data = await fetchFunction()
        setSuccess(data)
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.'
        setError(errorMessage)
      }
    }, retryDelay)
  }, [retryAttempts, retryCount, retryDelay, setLoading, setSuccess, setError])

  // 자동 새로고침 설정
  const startAutoRefresh = useCallback((fetchFunction: () => Promise<T>) => {
    if (!autoRefresh) return

    const interval = setInterval(() => {
      refresh(fetchFunction)
    }, refreshInterval)

    return () => clearInterval(interval)
  }, [autoRefresh, refreshInterval, refresh])

  // 상태 리셋
  const reset = useCallback(() => {
    setChartState({
      state: 'idle',
      data: initialData,
      error: null,
      lastUpdated: null,
    })
    setRetryAttempts(0)
  }, [initialData])

  // 데이터 업데이트 (성공 상태에서만)
  const updateData = useCallback((newData: T) => {
    if (chartState.state === 'success') {
      setSuccess(newData)
    }
  }, [chartState.state, setSuccess])

  return {
    // 상태
    state: chartState.state,
    data: chartState.data,
    error: chartState.error,
    lastUpdated: chartState.lastUpdated,
    retryAttempts,
    
    // 액션
    setLoading,
    setSuccess,
    setError,
    refresh,
    retry,
    reset,
    updateData,
    startAutoRefresh,
    
    // 유틸리티
    isLoading: chartState.state === 'loading',
    isError: chartState.state === 'error',
    isSuccess: chartState.state === 'success',
    isIdle: chartState.state === 'idle',
    hasData: chartState.data !== null,
  }
} 