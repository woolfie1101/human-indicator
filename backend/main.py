from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import logging
from contextlib import asynccontextmanager
from datetime import datetime

from config import config
from app.models.database import db_manager

# 로깅 설정
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # 앱 시작 시 실행
    logger.info("Human Sentiment Index API 서버 시작")
    
    # 데이터베이스 연결 테스트
    try:
        await db_manager.test_connection()
        logger.info("데이터베이스 연결 성공")
    except Exception as e:
        logger.error(f"데이터베이스 연결 실패: {e}")
    
    yield
    
    # 앱 종료 시 실행
    logger.info("Human Sentiment Index API 서버 종료")

# FastAPI 앱 생성
app = FastAPI(
    title="Human Sentiment Index API",
    description="주식 커뮤니티의 감정을 분석하여 투자 지표로 활용하는 API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS 미들웨어 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3001",  # Next.js 개발 서버 (포트 3001 고정)
        "http://127.0.0.1:3001",
        "https://human-sentiment-index.vercel.app",  # 배포 URL (예시)
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# API 라우터 등록
from app.api.routes import dashboard, stocks, posts, analysis

app.include_router(dashboard.router)
app.include_router(stocks.router)
app.include_router(posts.router)
app.include_router(analysis.router)

# 기본 엔드포인트
@app.get("/")
async def root():
    """API 루트 엔드포인트"""
    return {
        "message": "Human Sentiment Index API",
        "version": "1.0.0",
        "description": "주식 커뮤니티의 감정을 분석하여 투자 지표로 활용하는 API",
        "docs": "/docs",
        "health": "/api/analysis/health"
    }

@app.get("/health")
async def health_check():
    """기본 헬스 체크"""
    return {
        "status": "healthy",
        "service": "Human Sentiment Index API",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/health")
async def api_health_check():
    """API 헬스 체크 엔드포인트"""
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

# 전역 예외 처리

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error(f"전역 예외 발생: {exc}")
    return JSONResponse(
        status_code=500,
        content={
            "detail": "서버 내부 오류가 발생했습니다.",
            "error": str(exc) if config.DEBUG else "Internal server error"
        }
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=config.BACKEND_HOST,
        port=config.BACKEND_PORT,
        reload=config.DEBUG,
        log_level="info"
    ) 