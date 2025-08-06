from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from datetime import datetime, timedelta
import logging

from app.services.data_service import DataService
from app.models.models import PostDetail

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/posts", tags=["posts"])

@router.get("/", response_model=List[PostDetail])
async def get_posts(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    sort_by: str = Query("latest", description="정렬 기준 (latest, sentiment, comments, likes)"),
    sentiment_filter: Optional[str] = Query(None, description="감정 필터 (positive, negative, neutral)"),
    stock_code: Optional[str] = Query(None, description="종목 코드 필터"),
    search: Optional[str] = Query(None, description="제목/내용 검색"),
    time_range: str = Query("7d", description="기간 필터 (1d, 7d, 30d, 90d)")
):
    """게시글 목록 조회"""
    try:
        data_service = DataService()
        posts = await data_service.get_posts(
            limit=limit,
            offset=offset,
            sort_by=sort_by,
            sentiment_filter=sentiment_filter,
            stock_code=stock_code,
            search=search,
            time_range=time_range
        )
        return posts
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"게시글 목록 조회 실패: {str(e)}")

@router.get("/{post_id}", response_model=PostDetail)
async def get_post_detail(post_id: int):
    """게시글 상세 정보 조회"""
    try:
        data_service = DataService()
        post = await data_service.get_post_detail(post_id)
        if not post:
            raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다")
        return post
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"게시글 상세 정보 조회 실패: {str(e)}")

@router.get("/stats/summary")
async def get_posts_summary():
    """게시글 통계 요약 조회"""
    try:
        data_service = DataService()
        summary = await data_service.get_posts_summary()
        return summary
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"게시글 통계 조회 실패: {str(e)}")

@router.get("/stats/trend", response_model=List[dict])
async def get_posts_trend(
    time_range: str = Query("7d", description="기간 (1d, 7d, 30d, 90d)")
):
    """게시글 트렌드 조회"""
    try:
        data_service = DataService()
        trend = await data_service.get_posts_trend(time_range)
        return trend
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"게시글 트렌드 조회 실패: {str(e)}") 