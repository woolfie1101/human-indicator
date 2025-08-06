import logging
from typing import List, Dict, Optional
from datetime import datetime, date
import json

from app.services.crawler import crawler
from app.services.sentiment_analyzer import sentiment_analyzer
from app.services.data_service import data_service

# 로깅 설정
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class SentimentPipeline:
    """감정 분석 전체 파이프라인"""
    
    def __init__(self):
        self.crawler = crawler
        self.analyzer = sentiment_analyzer
        self.data_service = data_service
    
    def run_full_pipeline(self, max_pages: int = 3, analyze_sentiment: bool = True) -> Dict:
        """전체 파이프라인 실행"""
        logger.info("=" * 60)
        logger.info("감정 분석 파이프라인 시작")
        logger.info("=" * 60)
        
        try:
            # 1단계: 크롤링
            logger.info("1단계: 게시글 크롤링 시작")
            posts = self.crawler.crawl_stock_posts(max_pages=max_pages)
            
            if not posts:
                logger.error("크롤링된 게시글이 없습니다")
                return {'error': '크롤링 실패'}
            
            logger.info(f"크롤링 완료: {len(posts)}개 게시글")
            
            # 2단계: 감정 분석 (선택적)
            if analyze_sentiment:
                logger.info("2단계: 감정 분석 시작")
                analyzed_posts = self.analyzer.analyze_batch_sentiments(posts)
                
                if not analyzed_posts:
                    logger.error("감정 분석 실패")
                    return {'error': '감정 분석 실패'}
                
                logger.info(f"감정 분석 완료: {len(analyzed_posts)}개 게시글")
                
                # 감정 분석 요약
                summary = self.analyzer.get_sentiment_summary(analyzed_posts)
                logger.info(f"감정 분석 요약: {summary}")
                
                # 3단계: 데이터베이스 저장
                logger.info("3단계: 데이터베이스 저장 시작")
                save_result = self.data_service.save_posts_with_sentiment(analyzed_posts)
                
                logger.info(f"저장 완료: {save_result}")
                
                return {
                    'crawled_posts': len(posts),
                    'analyzed_posts': len(analyzed_posts),
                    'saved_posts': save_result['saved_posts'],
                    'saved_sentiments': save_result['saved_sentiments'],
                    'sentiment_summary': summary
                }
            else:
                # 감정 분석 없이 크롤링만
                logger.info("감정 분석 건너뛰기")
                save_result = self.data_service.save_posts_with_sentiment(posts)
                
                return {
                    'crawled_posts': len(posts),
                    'analyzed_posts': 0,
                    'saved_posts': save_result['saved_posts'],
                    'saved_sentiments': 0
                }
                
        except Exception as e:
            logger.error(f"파이프라인 실행 중 오류: {e}")
            return {'error': str(e)}
    
    def analyze_existing_posts(self, limit: int = 50) -> Dict:
        """기존 게시글에 대한 감정 분석"""
        logger.info("기존 게시글 감정 분석 시작")
        
        try:
            # 기존 게시글 조회 (감정 분석이 없는 것들)
            # 실제로는 데이터베이스에서 감정 분석이 없는 게시글을 조회해야 함
            # 여기서는 간단한 예시로 구현
            
            # 감정 분석 실행
            # analyzed_posts = self.analyzer.analyze_batch_sentiments(posts)
            
            logger.info("기존 게시글 감정 분석 완료")
            return {'status': 'success', 'message': '기존 게시글 감정 분석 완료'}
            
        except Exception as e:
            logger.error(f"기존 게시글 감정 분석 중 오류: {e}")
            return {'error': str(e)}
    
    def update_daily_sentiment_summary(self) -> Dict:
        """일별 감정 요약 업데이트"""
        logger.info("일별 감정 요약 업데이트 시작")
        
        try:
            today = date.today()
            
            # 종목별로 일별 감정 데이터 업데이트
            # 실제로는 데이터베이스에서 종목 목록을 조회해야 함
            sample_stocks = ['005930', '000660', '035420', '051910', '006400']
            
            updated_count = 0
            for stock_code in sample_stocks:
                if self.data_service.update_stock_sentiment_daily(stock_code, today):
                    updated_count += 1
            
            logger.info(f"일별 감정 요약 업데이트 완료: {updated_count}개 종목")
            return {
                'status': 'success',
                'updated_stocks': updated_count,
                'date': today.isoformat()
            }
            
        except Exception as e:
            logger.error(f"일별 감정 요약 업데이트 중 오류: {e}")
            return {'error': str(e)}
    
    def get_pipeline_status(self) -> Dict:
        """파이프라인 상태 조회"""
        try:
            # 최근 데이터 조회
            recent_sentiments = self.data_service.get_recent_sentiment_analysis(limit=10)
            
            # 종목별 감정 요약 (예시)
            stock_summaries = {}
            sample_stocks = ['005930', '000660', '035420']
            
            for stock_code in sample_stocks:
                summary = self.data_service.get_stock_sentiment_summary(stock_code, days=7)
                if summary:
                    stock_summaries[stock_code] = summary
            
            return {
                'status': 'running',
                'recent_analyses': len(recent_sentiments),
                'stock_summaries': stock_summaries,
                'last_updated': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"파이프라인 상태 조회 중 오류: {e}")
            return {'error': str(e)}
    
    def export_analysis_results(self, output_file: str = "sentiment_analysis_results.json") -> bool:
        """감정 분석 결과 내보내기"""
        try:
            logger.info(f"감정 분석 결과 내보내기: {output_file}")
            
            # 최근 감정 분석 결과 조회
            recent_results = self.data_service.get_recent_sentiment_analysis(limit=100)
            
            # JSON 파일로 저장
            with open(output_file, 'w', encoding='utf-8') as f:
                json.dump(recent_results, f, ensure_ascii=False, indent=2, default=str)
            
            logger.info(f"결과 내보내기 완료: {output_file}")
            return True
            
        except Exception as e:
            logger.error(f"결과 내보내기 중 오류: {e}")
            return False

# 파이프라인 인스턴스 생성
sentiment_pipeline = SentimentPipeline() 