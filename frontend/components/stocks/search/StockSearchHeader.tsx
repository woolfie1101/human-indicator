'use client'

import React, { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import type { SearchSuggestion } from '@/lib/api'

interface StockSearchHeaderProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  suggestions: SearchSuggestion[]
  totalResults: number
  isSearchMode: boolean
}

export default function StockSearchHeader({ 
  searchQuery, 
  onSearchChange, 
  suggestions, 
  totalResults, 
  isSearchMode 
}: StockSearchHeaderProps) {
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [inputValue, setInputValue] = useState(searchQuery)
  const inputRef = useRef<HTMLInputElement>(null)
  const suggestionsRef = useRef<HTMLDivElement>(null)

  // 검색어 변경 시 입력값 동기화
  useEffect(() => {
    setInputValue(searchQuery)
  }, [searchQuery])

  // 외부 클릭 시 자동완성 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current && 
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current && 
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // 검색어 입력 핸들러
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setInputValue(value)
    onSearchChange(value)
    setShowSuggestions(value.length >= 2 && suggestions.length > 0)
  }

  // 검색어 제출 핸들러
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSearchChange(inputValue)
    setShowSuggestions(false)
    inputRef.current?.blur()
  }

  // 자동완성 선택 핸들러
  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setInputValue(suggestion.display_text)
    onSearchChange(suggestion.code) // 종목코드로 검색
    setShowSuggestions(false)
    inputRef.current?.blur()
  }

  // 검색어 초기화 핸들러
  const handleClearSearch = () => {
    setInputValue('')
    onSearchChange('')
    setShowSuggestions(false)
    inputRef.current?.focus()
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
      <div className="max-w-4xl mx-auto">
        {/* 검색 폼 */}
        <form onSubmit={handleSubmit} className="relative">
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={handleInputChange}
                onFocus={() => setShowSuggestions(inputValue.length >= 2 && suggestions.length > 0)}
                placeholder="종목명 또는 종목코드를 입력하세요 (예: 삼성전자, 005930)"
                className="block w-full pl-10 pr-12 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              {inputValue && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  <svg className="h-5 w-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              검색
            </button>
          </div>

          {/* 자동완성 제안 */}
          {showSuggestions && suggestions.length > 0 && (
            <div
              ref={suggestionsRef}
              className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-60 overflow-y-auto"
            >
              {suggestions.map((suggestion, index) => (
                <button
                  key={suggestion.code}
                  type="button"
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 focus:bg-gray-50 dark:focus:bg-gray-700 focus:outline-none border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {suggestion.name}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {suggestion.code} • {suggestion.sector}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                      <span>{suggestion.post_count}개 게시글</span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        suggestion.avg_sentiment > 0.1 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : suggestion.avg_sentiment < -0.1
                          ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                      }`}>
                        {suggestion.avg_sentiment > 0.1 ? '긍정' : suggestion.avg_sentiment < -0.1 ? '부정' : '중립'}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </form>

        {/* 검색 결과 요약 */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {isSearchMode ? (
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <span className="font-medium">"{searchQuery}"</span> 검색 결과: 
                <span className="font-medium text-gray-900 dark:text-white ml-1">
                  {totalResults.toLocaleString()}개 종목
                </span>
              </div>
            ) : (
              <div className="text-sm text-gray-600 dark:text-gray-400">
                전체 종목: 
                <span className="font-medium text-gray-900 dark:text-white ml-1">
                  {totalResults.toLocaleString()}개
                </span>
              </div>
            )}
          </div>

          {/* 빠른 링크 */}
          <div className="flex items-center space-x-4 text-sm">
            <Link
              href="/stocks"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              📋 종목 목록
            </Link>
            <Link
              href="/posts"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              📝 게시글 목록
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
} 