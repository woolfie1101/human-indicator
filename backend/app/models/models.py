from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from datetime import datetime, date
from decimal import Decimal

# 종목 메타데이터 모델
class StockMetadata(BaseModel):
    code: str = Field(..., max_length=10, description="종목코드")
    name: str = Field(..., max_length=100, description="종목명")
    market: str = Field(..., max_length=20, description="시장구분 (KOSPI, KOSDAQ)")
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

class StockMetadataCreate(BaseModel):
    code: str = Field(..., max_length=10)
    name: str = Field(..., max_length=100)
    market: str = Field(..., max_length=20)

# 게시글 모델
class Post(BaseModel):
    id: Optional[int] = None
    title: str = Field(..., description="게시글 제목")
    content: str = Field(..., description="게시글 본문")
    url: str = Field(..., max_length=500, description="원본 게시글 URL")
    author: Optional[str] = Field(None, max_length=100, description="작성자")
    created_at: Optional[datetime] = None
    post_created_at: Optional[datetime] = None
    comments_count: int = Field(default=0, ge=0, description="댓글 수")
    likes_count: int = Field(default=0, ge=0, description="추천 수")
    stock_code: Optional[str] = Field(None, max_length=10, description="관련 종목코드")
    source: str = Field(default="dcinside", max_length=50, description="출처")

class PostCreate(BaseModel):
    title: str
    content: str
    url: str
    author: Optional[str] = None
    post_created_at: Optional[datetime] = None
    comments_count: int = 0
    likes_count: int = 0
    stock_code: Optional[str] = None
    source: str = "dcinside"

# 감정 분석 결과 모델
class SentimentAnalysis(BaseModel):
    id: Optional[int] = None
    post_id: int = Field(..., description="게시글 ID")
    sentiment_label: str = Field(..., max_length=20, description="감정 라벨")
    sentiment_score: float = Field(..., ge=-1, le=1, description="감정 점수 (-1.0 ~ 1.0)")
    confidence_score: Optional[float] = Field(None, ge=0, le=1, description="신뢰도 점수")
    analyzed_at: Optional[datetime] = None
    model_version: Optional[str] = Field(None, max_length=50, description="사용된 모델 버전")

class SentimentAnalysisCreate(BaseModel):
    post_id: int
    sentiment_label: str = Field(..., max_length=20)
    sentiment_score: float = Field(..., ge=-1, le=1)
    confidence_score: Optional[float] = Field(None, ge=0, le=1)
    model_version: Optional[str] = Field(None, max_length=50)

# 종목별 감정 기록 모델
class StockSentiment(BaseModel):
    id: Optional[int] = None
    stock_code: str = Field(..., max_length=10, description="종목코드")
    date: date
    avg_sentiment_score: Optional[float] = Field(None, ge=-1, le=1, description="평균 감정 점수")
    positive_count: int = Field(default=0, ge=0, description="긍정 게시글 수")
    negative_count: int = Field(default=0, ge=0, description="부정 게시글 수")
    neutral_count: int = Field(default=0, ge=0, description="중립 게시글 수")
    total_posts_count: int = Field(default=0, ge=0, description="총 게시글 수")
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

class StockSentimentCreate(BaseModel):
    stock_code: str = Field(..., max_length=10)
    date: date
    avg_sentiment_score: Optional[float] = Field(None, ge=-1, le=1)
    positive_count: int = 0
    negative_count: int = 0
    neutral_count: int = 0
    total_posts_count: int = 0

# 주가 데이터 모델 (MVP 이후 사용)
class StockPrice(BaseModel):
    id: Optional[int] = None
    stock_code: str = Field(..., max_length=10, description="종목코드")
    date: date
    open_price: Optional[float] = Field(None, ge=0, description="시가")
    high_price: Optional[float] = Field(None, ge=0, description="고가")
    low_price: Optional[float] = Field(None, ge=0, description="저가")
    close_price: Optional[float] = Field(None, ge=0, description="종가")
    volume: Optional[int] = Field(None, ge=0, description="거래량")
    created_at: Optional[datetime] = None

class StockPriceCreate(BaseModel):
    stock_code: str = Field(..., max_length=10)
    date: date
    open_price: Optional[float] = Field(None, ge=0)
    high_price: Optional[float] = Field(None, ge=0)
    low_price: Optional[float] = Field(None, ge=0)
    close_price: Optional[float] = Field(None, ge=0)
    volume: Optional[int] = Field(None, ge=0)

# 종목별 감정 요약 모델 (뷰 기반)
class StockSentimentSummary(BaseModel):
    code: str = Field(..., description="종목코드")
    name: str = Field(..., description="종목명")
    market: str = Field(..., description="시장구분")
    date: Optional[date] = None
    avg_sentiment_score: Optional[float] = None
    positive_count: int = 0
    negative_count: int = 0
    neutral_count: int = 0
    total_posts_count: int = 0
    positive_ratio: Optional[float] = None
    negative_ratio: Optional[float] = None

# API 응답 모델
class APIResponse(BaseModel):
    success: bool
    message: str
    data: Optional[dict] = None

class PaginatedResponse(BaseModel):
    items: List[dict]
    total: int
    page: int
    size: int
    pages: int 

# API 응답 모델들
class DashboardStats(BaseModel):
    total_posts: int = Field(..., description="총 게시글 수")
    analyzed_posts: int = Field(..., description="분석된 게시글 수")
    positive_ratio: float = Field(..., description="긍정 비율 (%)")
    negative_ratio: float = Field(..., description="부정 비율 (%)")
    neutral_ratio: float = Field(..., description="중립 비율 (%)")
    avg_sentiment_score: float = Field(..., description="평균 감정 점수")

class SentimentTrend(BaseModel):
    date: date
    positive: float = Field(..., description="긍정 비율")
    negative: float = Field(..., description="부정 비율")
    neutral: float = Field(..., description="중립 비율")
    avg_sentiment: float = Field(..., description="평균 감정 점수")

class TopStock(BaseModel):
    code: str = Field(..., description="종목코드")
    name: str = Field(..., description="종목명")
    sentiment_score: float = Field(..., description="감정 점수")
    sentiment_label: str = Field(..., description="감정 라벨")
    posts_count: int = Field(..., description="게시글 수")
    change_percent: float = Field(..., description="변동률 (%)")

class RecentPost(BaseModel):
    id: int = Field(..., description="게시글 ID")
    title: str = Field(..., description="제목")
    content: str = Field(..., description="내용")
    author: str = Field(..., description="작성자")
    stock_code: str = Field(..., description="종목코드")
    stock_name: str = Field(..., description="종목명")
    sentiment_label: str = Field(..., description="감정 라벨")
    sentiment_score: float = Field(..., description="감정 점수")
    comments_count: int = Field(..., description="댓글 수")
    likes_count: int = Field(..., description="좋아요 수")
    created_at: datetime = Field(..., description="작성일시")

class StockDetail(BaseModel):
    code: str = Field(..., description="종목코드")
    name: str = Field(..., description="종목명")
    market: str = Field(..., description="시장구분")
    sector: Optional[str] = Field(None, description="섹터")
    total_posts: int = Field(..., description="총 게시글 수")
    avg_sentiment_score: float = Field(..., description="평균 감정 점수")
    positive_count: int = Field(..., description="긍정 게시글 수")
    negative_count: int = Field(..., description="부정 게시글 수")
    neutral_count: int = Field(..., description="중립 게시글 수")
    last_updated: datetime = Field(..., description="마지막 업데이트")

class PostDetail(BaseModel):
    id: int = Field(..., description="게시글 ID")
    title: str = Field(..., description="제목")
    content: str = Field(..., description="내용")
    author: str = Field(..., description="작성자")
    url: str = Field(..., description="원본 URL")
    stock_code: Optional[str] = Field(None, description="종목코드")
    stock_name: Optional[str] = Field(None, description="종목명")
    comments_count: int = Field(..., description="댓글 수")
    likes_count: int = Field(..., description="좋아요 수")
    created_at: datetime = Field(..., description="작성일시")
    sentiment_label: Optional[str] = Field(None, description="감정 라벨")
    sentiment_score: Optional[float] = Field(None, description="감정 점수")
    confidence_score: Optional[float] = Field(None, description="신뢰도 점수")

class StockPriceResponse(BaseModel):
    date: date
    open_price: float = Field(..., description="시가")
    high_price: float = Field(..., description="고가")
    low_price: float = Field(..., description="저가")
    close_price: float = Field(..., description="종가")
    volume: int = Field(..., description="거래량")
    change_percent: float = Field(..., description="변동률 (%)")

# 주식 분석 관련 모델들
class StockAnalysisData(BaseModel):
    stock_code: str = Field(..., description="종목코드")
    stock_name: str = Field(..., description="종목명")
    sentiment_summary: dict = Field(..., description="감정 분석 요약")
    recent_posts: List[dict] = Field(..., description="최근 게시글")
    sentiment_trend: List[dict] = Field(..., description="감정 트렌드")
    price_data: Optional[List[dict]] = Field(None, description="주가 데이터")

class StockComparison(BaseModel):
    stock_code: str = Field(..., description="종목코드")
    stock_name: str = Field(..., description="종목명")
    sentiment_score: float = Field(..., description="감정 점수")
    posts_count: int = Field(..., description="게시글 수")
    positive_ratio: float = Field(..., description="긍정 비율")
    negative_ratio: float = Field(..., description="부정 비율")
    neutral_ratio: float = Field(..., description="중립 비율")

class SearchSuggestion(BaseModel):
    code: str = Field(..., description="종목코드")
    name: str = Field(..., description="종목명")
    market: str = Field(..., description="시장구분")
    sector: Optional[str] = Field(None, description="섹터")

class PostsSummary(BaseModel):
    total_posts: int = Field(..., description="총 게시글 수")
    analyzed_posts: int = Field(..., description="분석된 게시글 수")
    positive_count: int = Field(..., description="긍정 게시글 수")
    negative_count: int = Field(..., description="부정 게시글 수")
    neutral_count: int = Field(..., description="중립 게시글 수")
    avg_sentiment_score: float = Field(..., description="평균 감정 점수")

class PostsTrend(BaseModel):
    date: date
    posts_count: int = Field(..., description="게시글 수")
    positive_count: int = Field(..., description="긍정 게시글 수")
    negative_count: int = Field(..., description="부정 게시글 수")
    neutral_count: int = Field(..., description="중립 게시글 수")
    avg_sentiment_score: float = Field(..., description="평균 감정 점수") 