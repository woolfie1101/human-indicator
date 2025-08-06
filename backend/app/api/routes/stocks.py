from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from datetime import datetime, timedelta
from app.models.models import StockDetail, SentimentTrend, StockPriceResponse
from app.services.data_service import DataService

router = APIRouter(prefix="/api/stocks", tags=["stocks"])

@router.get("/", response_model=List[StockDetail])
async def get_stocks(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    search: Optional[str] = Query(None, description="종목명 또는 코드로 검색")
):
    """종목 목록 조회"""
    try:
        data_service = DataService()
        stocks = await data_service.get_stocks(limit=limit, offset=offset, search=search)
        return stocks
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"종목 목록 조회 실패: {str(e)}")

@router.get("/{stock_code}", response_model=StockDetail)
async def get_stock_detail(stock_code: str):
    """특정 종목 상세 정보 조회"""
    try:
        data_service = DataService()
        stock = await data_service.get_stock_detail(stock_code)
        if not stock:
            raise HTTPException(status_code=404, detail="종목을 찾을 수 없습니다")
        return stock
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"종목 상세 정보 조회 실패: {str(e)}")

@router.get("/{stock_code}/sentiment-trend", response_model=List[SentimentTrend])
async def get_stock_sentiment_trend(
    stock_code: str,
    timeRange: str = Query("7d", description="기간 (1d, 7d, 30d, 90d)")
):
    """종목별 감정 추이 조회"""
    try:
        data_service = DataService()
        trend = await data_service.get_stock_sentiment_trend(stock_code, timeRange)
        return trend
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"감정 추이 조회 실패: {str(e)}")

@router.get("/{stock_code}/posts", response_model=List[dict])
async def get_stock_posts(
    stock_code: str,
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    sort_by: str = Query("latest", description="정렬 기준 (latest, sentiment, comments)")
):
    """종목별 게시글 목록 조회"""
    try:
        data_service = DataService()
        posts = await data_service.get_stock_posts(stock_code, limit, offset, sort_by)
        return posts
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"게시글 목록 조회 실패: {str(e)}")

@router.get("/{stock_code}/prices", response_model=List[StockPriceResponse])
async def get_stock_prices(
    stock_code: str,
    timeRange: str = Query("7d", description="기간 (1d, 7d, 30d, 90d)")
):
    """종목별 주가 데이터 조회"""
    try:
        data_service = DataService()
        prices = await data_service.get_stock_prices(stock_code, timeRange)
        return prices
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"주가 데이터 조회 실패: {str(e)}")

@router.get("/{stock_code}/summary")
async def get_stock_summary(stock_code: str):
    """종목별 요약 정보 조회"""
    try:
        data_service = DataService()
        summary = await data_service.get_stock_summary(stock_code)
        if not summary:
            raise HTTPException(status_code=404, detail="종목을 찾을 수 없습니다")
        return summary
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"종목 요약 정보 조회 실패: {str(e)}")

@router.get("/{stock_code}/analysis")
async def get_stock_analysis(stock_code: str):
    """종목별 상세 분석 정보 조회"""
    try:
        data_service = DataService()
        analysis = await data_service.get_stock_analysis(stock_code)
        if not analysis:
            raise HTTPException(status_code=404, detail="종목 분석 정보를 찾을 수 없습니다")
        return analysis
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"종목 분석 정보 조회 실패: {str(e)}")

@router.get("/{stock_code}/sentiment-details")
async def get_stock_sentiment_details(
    stock_code: str,
    time_range: str = Query("7d", description="기간 (1d, 7d, 30d, 90d)")
):
    """종목별 감정 분석 상세 정보 조회"""
    try:
        data_service = DataService()
        details = await data_service.get_stock_sentiment_details(stock_code, time_range)
        return details
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"종목 감정 분석 상세 정보 조회 실패: {str(e)}")

@router.get("/{stock_code}/posts-analysis")
async def get_stock_posts_analysis(
    stock_code: str,
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    sort_by: str = Query("latest", description="정렬 기준 (latest, sentiment, comments, likes)"),
    sentiment_filter: Optional[str] = Query(None, description="감정 필터 (positive, negative, neutral)")
):
    """종목별 게시글 분석 정보 조회"""
    try:
        data_service = DataService()
        analysis = await data_service.get_stock_posts_analysis(
            stock_code, limit, offset, sort_by, sentiment_filter
        )
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"종목 게시글 분석 정보 조회 실패: {str(e)}")

@router.get("/{stock_code}/trend-analysis")
async def get_stock_trend_analysis(
    stock_code: str,
    time_range: str = Query("7d", description="기간 (1d, 7d, 30d, 90d)")
):
    """종목별 트렌드 분석 정보 조회"""
    try:
        data_service = DataService()
        trend = await data_service.get_stock_trend_analysis(stock_code, time_range)
        return trend
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"종목 트렌드 분석 정보 조회 실패: {str(e)}")

@router.get("/{stock_code}/comparison")
async def get_stock_comparison(
    stock_code: str,
    compare_with: str = Query(..., description="비교할 종목 코드")
):
    """종목 비교 분석 정보 조회"""
    try:
        data_service = DataService()
        comparison = await data_service.get_stock_comparison(stock_code, compare_with)
        return comparison
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"종목 비교 분석 정보 조회 실패: {str(e)}")

@router.get("/search")
async def search_stocks(
    q: str = Query(..., description="검색어 (종목명 또는 종목코드)"),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0)
):
    """종목 검색 API"""
    try:
        data_service = DataService()
        results = await data_service.search_stocks(q, limit, offset)
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"종목 검색 실패: {str(e)}")

@router.get("/filter")
async def filter_stocks(
    market: Optional[str] = Query(None, description="시장 (KOSPI, KOSDAQ)"),
    sector: Optional[str] = Query(None, description="업종"),
    sentiment_filter: Optional[str] = Query(None, description="감정 필터 (positive, negative, neutral)"),
    min_posts: Optional[int] = Query(None, ge=0, description="최소 게시글 수"),
    max_posts: Optional[int] = Query(None, ge=0, description="최대 게시글 수"),
    min_sentiment: Optional[float] = Query(None, ge=-1.0, le=1.0, description="최소 감정 점수"),
    max_sentiment: Optional[float] = Query(None, ge=-1.0, le=1.0, description="최대 감정 점수"),
    sort_by: str = Query("name", description="정렬 기준 (name, sentiment, posts, sentiment_change)"),
    sort_order: str = Query("asc", description="정렬 순서 (asc, desc)"),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0)
):
    """종목 필터링 API"""
    try:
        data_service = DataService()
        results = await data_service.filter_stocks(
            market=market,
            sector=sector,
            sentiment_filter=sentiment_filter,
            min_posts=min_posts,
            max_posts=max_posts,
            min_sentiment=min_sentiment,
            max_sentiment=max_sentiment,
            sort_by=sort_by,
            sort_order=sort_order,
            limit=limit,
            offset=offset
        )
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"종목 필터링 실패: {str(e)}")

@router.get("/sectors")
async def get_sectors():
    """업종 목록 조회"""
    try:
        data_service = DataService()
        sectors = await data_service.get_sectors()
        return sectors
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"업종 목록 조회 실패: {str(e)}")

@router.get("/markets")
async def get_markets():
    """시장 목록 조회"""
    try:
        data_service = DataService()
        markets = await data_service.get_markets()
        return markets
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"시장 목록 조회 실패: {str(e)}")

@router.get("/search/suggestions")
async def get_search_suggestions(
    q: str = Query(..., description="검색어"),
    limit: int = Query(10, ge=1, le=20)
):
    """종목 검색 자동완성 API"""
    try:
        data_service = DataService()
        suggestions = await data_service.get_search_suggestions(q, limit)
        return suggestions
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"검색 자동완성 실패: {str(e)}") 