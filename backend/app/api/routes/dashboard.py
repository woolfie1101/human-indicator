from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, List, Optional
from datetime import datetime, timedelta
import logging

from app.services.data_service import data_service
from app.models.models import DashboardStats, SentimentTrend, TopStock, RecentPost

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats():
    """대시보드 통계 데이터 조회"""
    try:
        # 실제 데이터베이스에서 통계 조회
        stats = await data_service.get_dashboard_stats()
        return stats
    except Exception as e:
        logger.error(f"대시보드 통계 조회 실패: {e}")
        raise HTTPException(status_code=500, detail="통계 데이터 조회에 실패했습니다.")

@router.get("/sentiment-trend", response_model=List[SentimentTrend])
async def get_sentiment_trend(days: int = 7):
    """감정 트렌드 데이터 조회"""
    try:
        if days < 1 or days > 30:
            raise HTTPException(status_code=400, detail="days는 1-30 사이여야 합니다.")
        
        trend_data = await data_service.get_sentiment_trend(days)
        return trend_data
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"감정 트렌드 조회 실패: {e}")
        raise HTTPException(status_code=500, detail="트렌드 데이터 조회에 실패했습니다.")

@router.get("/top-stocks", response_model=List[TopStock])
async def get_top_stocks(limit: int = 5):
    """인기 종목 TOP N 조회"""
    try:
        if limit < 1 or limit > 20:
            raise HTTPException(status_code=400, detail="limit은 1-20 사이여야 합니다.")
        
        top_stocks = await data_service.get_top_stocks(limit)
        return top_stocks
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"인기 종목 조회 실패: {e}")
        raise HTTPException(status_code=500, detail="인기 종목 데이터 조회에 실패했습니다.")

@router.get("/recent-posts", response_model=List[RecentPost])
async def get_recent_posts(limit: int = 10):
    """최근 게시글 조회"""
    try:
        if limit < 1 or limit > 50:
            raise HTTPException(status_code=400, detail="limit은 1-50 사이여야 합니다.")
        
        recent_posts = await data_service.get_recent_posts(limit)
        return recent_posts
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"최근 게시글 조회 실패: {e}")
        raise HTTPException(status_code=500, detail="최근 게시글 조회에 실패했습니다.")

@router.get("/sentiment-distribution")
async def get_sentiment_distribution():
    """감정 분포 데이터 조회"""
    try:
        # 감정 분포 데이터 조회 (긍정/부정/중립 비율)
        distribution = await data_service.get_sentiment_distribution()
        return distribution
    except Exception as e:
        logger.error(f"감정 분포 조회 실패: {e}")
        raise HTTPException(status_code=500, detail="감정 분포 데이터 조회에 실패했습니다.")

@router.get("/summary")
async def get_dashboard_summary():
    """대시보드 전체 요약 데이터 조회"""
    try:
        summary = await data_service.get_dashboard_summary()
        return summary
    except Exception as e:
        logger.error(f"대시보드 요약 조회 실패: {e}")
        raise HTTPException(status_code=500, detail="대시보드 요약 조회에 실패했습니다.") 