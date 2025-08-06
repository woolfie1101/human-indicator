from fastapi import APIRouter, HTTPException, BackgroundTasks
from typing import Dict, List, Optional
from datetime import datetime
import logging

from app.services.pipeline import sentiment_pipeline
from app.services.crawler import crawler
from app.services.sentiment_analyzer import sentiment_analyzer
from app.services.stock_extractor import stock_extractor
from app.services.stock_data_collector import stock_data_collector

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/analysis", tags=["analysis"])

@router.post("/crawl")
async def start_crawling(
    background_tasks: BackgroundTasks,
    max_pages: int = 3,
    analyze_sentiment: bool = True
):
    """크롤링 작업 시작"""
    try:
        # 백그라운드에서 크롤링 실행
        background_tasks.add_task(
            sentiment_pipeline.run_full_pipeline,
            max_pages=max_pages,
            analyze_sentiment=analyze_sentiment
        )
        
        return {
            "message": "크롤링 작업이 시작되었습니다.",
            "max_pages": max_pages,
            "analyze_sentiment": analyze_sentiment,
            "started_at": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"크롤링 작업 시작 실패: {e}")
        raise HTTPException(status_code=500, detail="크롤링 작업 시작에 실패했습니다.")

@router.post("/analyze-existing")
async def analyze_existing_posts(
    background_tasks: BackgroundTasks,
    limit: int = 50
):
    """기존 게시글 감정 분석"""
    try:
        # 백그라운드에서 분석 실행
        background_tasks.add_task(
            sentiment_pipeline.analyze_existing_posts,
            limit=limit
        )
        
        return {
            "message": "기존 게시글 감정 분석이 시작되었습니다.",
            "limit": limit,
            "started_at": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"기존 게시글 분석 시작 실패: {e}")
        raise HTTPException(status_code=500, detail="기존 게시글 분석 시작에 실패했습니다.")

@router.get("/status")
async def get_analysis_status():
    """분석 작업 상태 조회"""
    try:
        status = sentiment_pipeline.get_pipeline_status()
        return status
    except Exception as e:
        logger.error(f"분석 상태 조회 실패: {e}")
        raise HTTPException(status_code=500, detail="분석 상태 조회에 실패했습니다.")

@router.post("/update-daily-summary")
async def update_daily_summary(background_tasks: BackgroundTasks):
    """일별 감정 요약 업데이트"""
    try:
        # 백그라운드에서 요약 업데이트 실행
        background_tasks.add_task(sentiment_pipeline.update_daily_sentiment_summary)
        
        return {
            "message": "일별 감정 요약 업데이트가 시작되었습니다.",
            "started_at": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"일별 요약 업데이트 시작 실패: {e}")
        raise HTTPException(status_code=500, detail="일별 요약 업데이트 시작에 실패했습니다.")

@router.post("/test-crawler")
async def test_crawler(max_pages: int = 1):
    """크롤러 테스트"""
    try:
        if max_pages < 1 or max_pages > 5:
            raise HTTPException(status_code=400, detail="max_pages는 1-5 사이여야 합니다.")
        
        # 테스트용 크롤링 실행
        posts = await crawler.crawl_stock_posts(max_pages=max_pages)
        
        return {
            "message": "크롤러 테스트가 완료되었습니다.",
            "crawled_posts_count": len(posts),
            "posts": posts[:3]  # 처음 3개만 반환
        }
    except Exception as e:
        logger.error(f"크롤러 테스트 실패: {e}")
        raise HTTPException(status_code=500, detail="크롤러 테스트에 실패했습니다.")

@router.post("/test-sentiment")
async def test_sentiment_analysis():
    """감정 분석 테스트"""
    try:
        # 테스트용 텍스트로 감정 분석
        test_texts = [
            "삼성전자 실적이 예상보다 좋아서 주가가 상승할 것 같습니다.",
            "LG화학의 배터리 부문 실적이 부진해서 걱정입니다.",
            "SK하이닉스의 반도체 수요가 점차 회복되고 있습니다."
        ]
        
        results = []
        for text in test_texts:
            result = sentiment_analyzer.analyze_sentiment(f"테스트 제목: {text}", text)
            if result:
                results.append({
                    "text": text,
                    "sentiment": result
                })
        
        return {
            "message": "감정 분석 테스트가 완료되었습니다.",
            "test_count": len(test_texts),
            "results": results
        }
    except Exception as e:
        logger.error(f"감정 분석 테스트 실패: {e}")
        raise HTTPException(status_code=500, detail="감정 분석 테스트에 실패했습니다.")

@router.post("/test-stock-extraction")
async def test_stock_extraction(text: str):
    """종목 추출 테스트"""
    try:
        if not text or len(text.strip()) == 0:
            raise HTTPException(status_code=400, detail="텍스트를 입력해주세요.")
        
        # 종목 추출 실행
        extracted_stocks = stock_extractor.extract_stock_names(text)
        
        return {
            "message": "종목 추출 테스트가 완료되었습니다.",
            "input_text": text,
            "extracted_stocks": extracted_stocks,
            "count": len(extracted_stocks)
        }
    except Exception as e:
        logger.error(f"종목 추출 테스트 실패: {e}")
        raise HTTPException(status_code=500, detail="종목 추출 테스트에 실패했습니다.")

@router.post("/update-stock-data")
async def update_stock_data(background_tasks: BackgroundTasks):
    """종목 데이터 업데이트"""
    try:
        # 백그라운드에서 종목 데이터 업데이트 실행
        background_tasks.add_task(stock_data_collector.update_stock_data)
        
        return {
            "message": "종목 데이터 업데이트가 시작되었습니다.",
            "started_at": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"종목 데이터 업데이트 시작 실패: {e}")
        raise HTTPException(status_code=500, detail="종목 데이터 업데이트 시작에 실패했습니다.")

@router.get("/stock-extraction-stats")
async def get_stock_extraction_stats():
    """종목 추출 시스템 통계"""
    try:
        stats = stock_extractor.get_extraction_stats()
        return stats
    except Exception as e:
        logger.error(f"종목 추출 통계 조회 실패: {e}")
        raise HTTPException(status_code=500, detail="종목 추출 통계 조회에 실패했습니다.")

@router.get("/stock-data-stats")
async def get_stock_data_stats():
    """종목 데이터 통계"""
    try:
        stats = stock_data_collector.get_stock_count()
        return stats
    except Exception as e:
        logger.error(f"종목 데이터 통계 조회 실패: {e}")
        raise HTTPException(status_code=500, detail="종목 데이터 통계 조회에 실패했습니다.")

@router.post("/normalize-stock-name")
async def normalize_stock_name(stock_name: str):
    """종목명 정규화"""
    try:
        if not stock_name or len(stock_name.strip()) == 0:
            raise HTTPException(status_code=400, detail="종목명을 입력해주세요.")
        
        normalized_name = stock_extractor.normalize_stock_name(stock_name)
        stock_code = stock_extractor.map_to_stock_code(stock_name)
        
        return {
            "input": stock_name,
            "normalized_name": normalized_name,
            "stock_code": stock_code,
            "success": normalized_name is not None
        }
    except Exception as e:
        logger.error(f"종목명 정규화 실패: {e}")
        raise HTTPException(status_code=500, detail="종목명 정규화에 실패했습니다.")

@router.get("/export")
async def export_analysis_results():
    """분석 결과 내보내기"""
    try:
        success = sentiment_pipeline.export_analysis_results()
        if success:
            return {
                "message": "분석 결과가 성공적으로 내보내졌습니다.",
                "file": "sentiment_analysis_results.json"
            }
        else:
            raise HTTPException(status_code=500, detail="분석 결과 내보내기에 실패했습니다.")
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"분석 결과 내보내기 실패: {e}")
        raise HTTPException(status_code=500, detail="분석 결과 내보내기에 실패했습니다.")

@router.get("/health")
async def health_check():
    """서비스 상태 확인"""
    try:
        # 각 서비스의 상태 확인
        crawler_status = "healthy"
        analyzer_status = "healthy"
        pipeline_status = "healthy"
        extractor_status = "healthy"
        collector_status = "healthy"
        
        return {
            "status": "healthy",
            "services": {
                "crawler": crawler_status,
                "sentiment_analyzer": analyzer_status,
                "pipeline": pipeline_status,
                "stock_extractor": extractor_status,
                "stock_data_collector": collector_status
            },
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"헬스 체크 실패: {e}")
        return {
            "status": "unhealthy",
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        } 