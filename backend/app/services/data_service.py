import logging
from typing import List, Dict, Optional
from datetime import datetime, date, timedelta
from app.models.database import db_manager
from app.models.models import PostCreate, SentimentAnalysisCreate, StockSentimentCreate
from fastapi import HTTPException
from app.models.models import SentimentTrend, StockPriceResponse, StockDetail, PostDetail

# 로깅 설정
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class DataService:
    """데이터베이스 저장 서비스"""
    
    def __init__(self):
        self.supabase = db_manager.supabase
    
    def save_post(self, post_data: Dict) -> Optional[int]:
        """게시글 저장"""
        try:
            post_create = PostCreate(
                title=post_data.get('title', ''),
                content=post_data.get('content', ''),
                author=post_data.get('author', ''),
                url=post_data.get('url', ''),
                stock_code=post_data.get('stock_code'),
                comments_count=post_data.get('comments_count', 0),
                likes_count=post_data.get('likes_count', 0),
                analyzed_at=post_data.get('analyzed_at', datetime.now())
            )
            
            result = self.supabase.table('posts').insert(post_create.dict()).execute()
            if result.data:
                return result.data[0]['id']
            return None
        except Exception as e:
            logger.error(f"게시글 저장 실패: {e}")
            return None
    
    def save_sentiment_analysis(self, post_id: int, sentiment_data: Dict) -> bool:
        """감정 분석 결과 저장"""
        try:
            sentiment_create = SentimentAnalysisCreate(
                post_id=post_id,
                sentiment_label=sentiment_data.get('sentiment_label', ''),
                sentiment_score=float(sentiment_data.get('sentiment_score', 0)),
                confidence_score=float(sentiment_data.get('confidence_score', 0)) if sentiment_data.get('confidence_score') else None,
                model_version='gpt-3.5-turbo'
            )
            
            self.supabase.table('sentiment_analysis').insert(sentiment_create.dict()).execute()
            return True
        except Exception as e:
            logger.error(f"감정 분석 결과 저장 실패: {e}")
            return False
    
    def save_posts_with_sentiment(self, posts: List[Dict]) -> Dict:
        """게시글과 감정 분석 결과를 함께 저장"""
        saved_count = 0
        sentiment_count = 0
        
        for post_data in posts:
            post_id = self.save_post(post_data)
            if post_id:
                saved_count += 1
                
                if 'sentiment_analysis' in post_data:
                    if self.save_sentiment_analysis(post_id, post_data['sentiment_analysis']):
                        sentiment_count += 1
        
        return {
            'saved_posts': saved_count,
            'saved_sentiments': sentiment_count,
            'total_posts': len(posts)
        }
    
    def update_stock_sentiment_daily(self, stock_code: str, date: date) -> bool:
        """일별 종목 감정 요약 업데이트"""
        try:
            # 해당 날짜의 감정 분석 데이터 조회
            result = self.supabase.table('sentiment_analysis').select('*').eq('post_id', 'posts.stock_code', stock_code).execute()
            
            if not result.data:
                return False
            
            # 통계 계산
            total_posts = len(result.data)
            positive_count = sum(1 for item in result.data if item.get('sentiment_label') == 'positive')
            negative_count = sum(1 for item in result.data if item.get('sentiment_label') == 'negative')
            neutral_count = sum(1 for item in result.data if item.get('sentiment_label') == 'neutral')
            
            total_sentiment_score = sum(float(item.get('sentiment_score', 0)) for item in result.data)
            
            stock_sentiment = StockSentimentCreate(
                stock_code=stock_code,
                date=date,
                avg_sentiment_score=total_sentiment_score / total_posts if total_posts > 0 else None,
                positive_count=positive_count,
                negative_count=negative_count,
                neutral_count=neutral_count,
                total_posts_count=total_posts
            )
            
            self.supabase.table('stock_sentiment').upsert(stock_sentiment.dict()).execute()
            return True
        except Exception as e:
            logger.error(f"일별 종목 감정 요약 업데이트 실패: {e}")
            return False
    
    def get_stock_sentiment_summary(self, stock_code: str, days: int = 7) -> List[Dict]:
        """종목별 감정 요약 조회"""
        try:
            end_date = date.today()
            start_date = end_date - timedelta(days=days)
            
            result = self.supabase.table('stock_sentiment').select('*').eq('stock_code', stock_code).gte('date', start_date).lte('date', end_date).order('date').execute()
            return result.data
        except Exception as e:
            logger.error(f"종목 감정 요약 조회 실패: {e}")
            return []

    def get_recent_sentiment_analysis(self, limit: int = 50) -> List[Dict]:
        """최근 감정 분석 결과 조회"""
        try:
            result = self.supabase.table('sentiment_analysis').select('*').order('analyzed_at', desc=True).limit(limit).execute()
            return result.data
        except Exception as e:
            logger.error(f"최근 감정 분석 조회 실패: {e}")
            return []

    # API용 새로운 메서드들
    async def get_dashboard_stats(self) -> Dict:
        """대시보드 통계 데이터 조회"""
        try:
            # 총 게시글 수
            posts_result = self.supabase.table('posts').select('id', count='exact').execute()
            total_posts = posts_result.count or 0
            
            # 분석된 게시글 수
            analyzed_result = self.supabase.table('sentiment_analysis').select('id', count='exact').execute()
            analyzed_posts = analyzed_result.count or 0
            
            # 감정 분포 계산
            sentiment_result = self.supabase.table('sentiment_analysis').select('sentiment_label').execute()
            sentiment_data = sentiment_result.data
            
            positive_count = sum(1 for item in sentiment_data if item.get('sentiment_label') == 'positive')
            negative_count = sum(1 for item in sentiment_data if item.get('sentiment_label') == 'negative')
            neutral_count = sum(1 for item in sentiment_data if item.get('sentiment_label') == 'neutral')
            
            total_sentiment = len(sentiment_data)
            positive_ratio = (positive_count / total_sentiment * 100) if total_sentiment > 0 else 0
            negative_ratio = (negative_count / total_sentiment * 100) if total_sentiment > 0 else 0
            neutral_ratio = (neutral_count / total_sentiment * 100) if total_sentiment > 0 else 0
            
            # 평균 감정 점수
            avg_score_result = self.supabase.table('sentiment_analysis').select('sentiment_score').execute()
            avg_sentiment_score = 0
            if avg_score_result.data:
                scores = [float(item.get('sentiment_score', 0)) for item in avg_score_result.data]
                avg_sentiment_score = sum(scores) / len(scores) if scores else 0
            
            return {
                'total_posts': total_posts,
                'analyzed_posts': analyzed_posts,
                'positive_ratio': round(positive_ratio, 1),
                'negative_ratio': round(negative_ratio, 1),
                'neutral_ratio': round(neutral_ratio, 1),
                'avg_sentiment_score': round(avg_sentiment_score, 2)
            }
        except Exception as e:
            logger.error(f"대시보드 통계 조회 실패: {e}")
            return {
                'total_posts': 0,
                'analyzed_posts': 0,
                'positive_ratio': 0,
                'negative_ratio': 0,
                'neutral_ratio': 0,
                'avg_sentiment_score': 0
            }

    async def get_sentiment_trend(self, days: int = 7) -> List[Dict]:
        """감정 트렌드 데이터 조회"""
        try:
            end_date = date.today()
            start_date = end_date - timedelta(days=days)
            
            # 일별 감정 분석 데이터 조회
            result = self.supabase.table('sentiment_analysis').select('*').gte('analyzed_at', start_date).lte('analyzed_at', end_date).execute()
            
            # 날짜별로 그룹화
            daily_data = {}
            for item in result.data:
                item_date = datetime.fromisoformat(item['analyzed_at']).date()
                if item_date not in daily_data:
                    daily_data[item_date] = []
                daily_data[item_date].append(item)
            
            # 일별 통계 계산
            trend_data = []
            for i in range(days):
                current_date = end_date - timedelta(days=i)
                day_data = daily_data.get(current_date, [])
                
                positive_count = sum(1 for item in day_data if item.get('sentiment_label') == 'positive')
                negative_count = sum(1 for item in day_data if item.get('sentiment_label') == 'negative')
                neutral_count = sum(1 for item in day_data if item.get('sentiment_label') == 'neutral')
                
                total_count = len(day_data)
                positive_ratio = (positive_count / total_count * 100) if total_count > 0 else 0
                negative_ratio = (negative_count / total_count * 100) if total_count > 0 else 0
                neutral_ratio = (neutral_count / total_count * 100) if total_count > 0 else 0
                
                avg_sentiment = 0
                if day_data:
                    scores = [float(item.get('sentiment_score', 0)) for item in day_data]
                    avg_sentiment = sum(scores) / len(scores) if scores else 0
                
                trend_data.append({
                    'date': current_date,
                    'positive': round(positive_ratio, 1),
                    'negative': round(negative_ratio, 1),
                    'neutral': round(neutral_ratio, 1),
                    'avg_sentiment': round(avg_sentiment, 2)
                })
            
            return sorted(trend_data, key=lambda x: x['date'])
        except Exception as e:
            logger.error(f"감정 트렌드 조회 실패: {e}")
            return []

    async def get_top_stocks(self, limit: int = 5) -> List[Dict]:
        """인기 종목 TOP N 조회"""
        try:
            # 종목별 게시글 수와 평균 감정 점수 조회
            result = self.supabase.table('posts').select('stock_code, stock_name').not_.is_('stock_code', 'null').execute()
            
            stock_stats = {}
            for post in result.data:
                stock_code = post.get('stock_code')
                if stock_code:
                    if stock_code not in stock_stats:
                        stock_stats[stock_code] = {
                            'code': stock_code,
                            'name': post.get('stock_name', ''),
                            'posts_count': 0,
                            'total_sentiment': 0,
                            'positive_count': 0,
                            'negative_count': 0,
                            'neutral_count': 0
                        }
                    stock_stats[stock_code]['posts_count'] += 1
            
            # 감정 분석 데이터 추가
            sentiment_result = self.supabase.table('sentiment_analysis').select('*').execute()
            for sentiment in sentiment_result.data:
                post_id = sentiment.get('post_id')
                if post_id:
                    # 해당 게시글의 종목코드 조회
                    post_result = self.supabase.table('posts').select('stock_code').eq('id', post_id).execute()
                    if post_result.data:
                        stock_code = post_result.data[0].get('stock_code')
                        if stock_code in stock_stats:
                            stock_stats[stock_code]['total_sentiment'] += float(sentiment.get('sentiment_score', 0))
                            label = sentiment.get('sentiment_label')
                            if label == 'positive':
                                stock_stats[stock_code]['positive_count'] += 1
                            elif label == 'negative':
                                stock_stats[stock_code]['negative_count'] += 1
                            elif label == 'neutral':
                                stock_stats[stock_code]['neutral_count'] += 1
            
            # 평균 감정 점수 계산 및 정렬
            top_stocks = []
            for stock_code, stats in stock_stats.items():
                if stats['posts_count'] > 0:
                    avg_sentiment = stats['total_sentiment'] / stats['posts_count']
                    sentiment_label = 'positive' if avg_sentiment > 0.1 else 'negative' if avg_sentiment < -0.1 else 'neutral'
                    
                    top_stocks.append({
                        'code': stock_code,
                        'name': stats['name'],
                        'sentiment_score': round(avg_sentiment, 2),
                        'sentiment_label': sentiment_label,
                        'posts_count': stats['posts_count'],
                        'change_percent': 0.0  # TODO: 실제 주가 데이터 연동
                    })
            
            # 게시글 수 기준으로 정렬하고 limit만큼 반환
            top_stocks.sort(key=lambda x: x['posts_count'], reverse=True)
            return top_stocks[:limit]
        except Exception as e:
            logger.error(f"인기 종목 조회 실패: {e}")
            return []

    async def get_recent_posts(self, limit: int = 10) -> List[Dict]:
        """최근 게시글 조회"""
        try:
            # 최근 게시글과 감정 분석 결과 조회
            result = self.supabase.table('posts').select('*').order('analyzed_at', desc=True).limit(limit).execute()
            
            recent_posts = []
            for post in result.data:
                post_id = post.get('id')
                
                # 감정 분석 결과 조회
                sentiment_result = self.supabase.table('sentiment_analysis').select('*').eq('post_id', post_id).execute()
                sentiment_data = sentiment_result.data[0] if sentiment_result.data else None
                
                recent_posts.append({
                    'id': post_id,
                    'title': post.get('title', ''),
                    'content': post.get('content', '')[:100] + '...' if len(post.get('content', '')) > 100 else post.get('content', ''),
                    'author': post.get('author', ''),
                    'stock_code': post.get('stock_code', ''),
                    'stock_name': post.get('stock_name', ''),
                    'sentiment_label': sentiment_data.get('sentiment_label') if sentiment_data else 'neutral',
                    'sentiment_score': float(sentiment_data.get('sentiment_score', 0)) if sentiment_data else 0.0,
                    'comments_count': post.get('comments_count', 0),
                    'likes_count': post.get('likes_count', 0),
                    'analyzed_at': post.get('analyzed_at')
                })
            
            return recent_posts
        except Exception as e:
            logger.error(f"최근 게시글 조회 실패: {e}")
            return []

    async def get_dashboard_summary(self) -> Dict:
        """대시보드 전체 요약 데이터 조회"""
        try:
            stats = await self.get_dashboard_stats()
            trend = await self.get_sentiment_trend(7)
            top_stocks = await self.get_top_stocks(5)
            recent_posts = await self.get_recent_posts(5)
            
            return {
                'stats': stats,
                'trend': trend,
                'top_stocks': top_stocks,
                'recent_posts': recent_posts,
                'last_updated': datetime.now().isoformat()
            }
        except Exception as e:
            logger.error(f"대시보드 요약 조회 실패: {e}")
            return {}

    async def get_stock_summary(self, stock_code: str) -> Optional[dict]:
        """종목별 요약 정보 조회"""
        try:
            # 종목 기본 정보 조회
            stock_query = """
                SELECT code, name, market_cap, sector
                FROM stock_metadata 
                WHERE code = $1
            """
            stock_result = await self.supabase.fetch_one(stock_query, stock_code)
            
            if not stock_result:
                return None
            
            # 감정 분석 요약 조회
            sentiment_query = """
                SELECT 
                    COUNT(*) as total_posts,
                    AVG(sentiment_score) as avg_sentiment,
                    COUNT(CASE WHEN sentiment_score > 0.1 THEN 1 END) as positive_count,
                    COUNT(CASE WHEN sentiment_score < -0.1 THEN 1 END) as negative_count,
                    COUNT(CASE WHEN sentiment_score BETWEEN -0.1 AND 0.1 THEN 1 END) as neutral_count
                FROM posts p
                JOIN sentiment_analysis sa ON p.id = sa.post_id
                WHERE p.stock_code = $1
            """
            sentiment_result = await self.supabase.fetch_one(sentiment_query, stock_code)
            
            # 최근 감정 변화 조회
            recent_sentiment_query = """
                SELECT 
                    DATE(p.analyzed_at) as date,
                    AVG(sa.sentiment_score) as avg_sentiment,
                    COUNT(*) as post_count
                FROM posts p
                JOIN sentiment_analysis sa ON p.id = sa.post_id
                WHERE p.stock_code = $1
                AND p.analyzed_at >= CURRENT_DATE - INTERVAL '7 days'
                GROUP BY DATE(p.analyzed_at)
                ORDER BY date DESC
            """
            recent_sentiment = await self.supabase.fetch_all(recent_sentiment_query, stock_code)
            
            return {
                "stock": dict(stock_result),
                "sentiment_summary": dict(sentiment_result) if sentiment_result else {},
                "recent_trend": [dict(row) for row in recent_sentiment]
            }
        except Exception as e:
            logger.error(f"종목 요약 정보 조회 실패: {e}")
            raise

    async def get_stock_sentiment_trend(self, stock_code: str, timeRange: str = "7d") -> List[SentimentTrend]:
        """종목별 감정 추이 조회"""
        try:
            # 기간별 날짜 계산
            days_map = {"1d": 1, "7d": 7, "30d": 30, "90d": 90}
            days = days_map.get(timeRange, 7)
            
            query = """
                SELECT 
                    DATE(p.analyzed_at) as date,
                    COUNT(*) as total_posts,
                    COUNT(CASE WHEN sa.sentiment_score > 0.1 THEN 1 END) as positive,
                    COUNT(CASE WHEN sa.sentiment_score < -0.1 THEN 1 END) as negative,
                    COUNT(CASE WHEN sa.sentiment_score BETWEEN -0.1 AND 0.1 THEN 1 END) as neutral,
                    AVG(sa.sentiment_score) as avg_sentiment
                FROM posts p
                JOIN sentiment_analysis sa ON p.id = sa.post_id
                WHERE p.stock_code = $1
                AND p.analyzed_at >= CURRENT_DATE - INTERVAL '$2 days'
                GROUP BY DATE(p.analyzed_at)
                ORDER BY date ASC
            """
            
            results = await self.supabase.fetch_all(query, stock_code, days)
            
            return [
                SentimentTrend(
                    date=row["date"].isoformat(),
                    positive=row["positive"],
                    negative=row["negative"],
                    neutral=row["neutral"],
                    avg_sentiment=float(row["avg_sentiment"]) if row["avg_sentiment"] else 0.0
                )
                for row in results
            ]
        except Exception as e:
            logger.error(f"종목 감정 추이 조회 실패: {e}")
            raise

    async def get_stock_posts(self, stock_code: str, limit: int = 20, offset: int = 0, sort_by: str = "latest") -> List[dict]:
        """종목별 게시글 목록 조회"""
        try:
            # 정렬 기준 설정
            order_by_map = {
                "latest": "p.analyzed_at DESC",
                "sentiment": "sa.sentiment_score DESC",
                "comments": "p.comment_count DESC"
            }
            order_by = order_by_map.get(sort_by, "p.analyzed_at DESC")
            
            query = f"""
                SELECT 
                    p.id,
                    p.title,
                    p.content,
                    p.author,
                    p.analyzed_at,
                    p.comment_count,
                    p.like_count,
                    p.url,
                    sa.sentiment_score,
                    sa.sentiment_label,
                    sa.confidence_score
                FROM posts p
                LEFT JOIN sentiment_analysis sa ON p.id = sa.post_id
                WHERE p.stock_code = $1
                ORDER BY {order_by}
                LIMIT $2 OFFSET $3
            """
            
            results = await self.supabase.fetch_all(query, stock_code, limit, offset)
            
            return [
                {
                    "id": row["id"],
                    "title": row["title"],
                    "content": row["content"][:200] + "..." if len(row["content"]) > 200 else row["content"],
                    "author": row["author"],
                    "analyzed_at": row["analyzed_at"].isoformat(),
                    "comment_count": row["comment_count"],
                    "like_count": row["like_count"],
                    "url": row["url"],
                    "sentiment_score": float(row["sentiment_score"]) if row["sentiment_score"] else 0.0,
                    "sentiment_label": row["sentiment_label"],
                    "confidence_score": float(row["confidence_score"]) if row["confidence_score"] else 0.0
                }
                for row in results
            ]
        except Exception as e:
            logger.error(f"종목 게시글 목록 조회 실패: {e}")
            raise

    async def get_stock_prices(self, stock_code: str, timeRange: str = "7d") -> List[StockPriceResponse]:
        """종목별 주가 데이터 조회"""
        try:
            # 기간별 날짜 계산
            days_map = {"1d": 1, "7d": 7, "30d": 30, "90d": 90}
            days = days_map.get(timeRange, 7)
            
            query = """
                SELECT 
                    date,
                    open_price,
                    high_price,
                    low_price,
                    close_price,
                    volume
                FROM stock_prices
                WHERE stock_code = $1
                AND date >= CURRENT_DATE - INTERVAL '$2 days'
                ORDER BY date ASC
            """
            
            results = await self.supabase.fetch_all(query, stock_code, days)
            
            return [
                StockPriceResponse(
                    date=row["date"].isoformat(),
                    open_price=float(row["open_price"]) if row["open_price"] else 0.0,
                    high_price=float(row["high_price"]) if row["high_price"] else 0.0,
                    low_price=float(row["low_price"]) if row["low_price"] else 0.0,
                    close_price=float(row["close_price"]) if row["close_price"] else 0.0,
                    volume=int(row["volume"]) if row["volume"] else 0
                )
                for row in results
            ]
        except Exception as e:
            logger.error(f"종목 주가 데이터 조회 실패: {e}")
            raise

    async def get_stocks(self, limit: int = 20, offset: int = 0, search: Optional[str] = None) -> List[StockDetail]:
        """종목 목록 조회"""
        try:
            if search:
                query = """
                    SELECT 
                        code,
                        name,
                        market_cap,
                        sector,
                        (
                            SELECT COUNT(*) 
                            FROM posts 
                            WHERE stock_code = sm.code
                        ) as post_count,
                        (
                            SELECT AVG(sa.sentiment_score)
                            FROM posts p
                            JOIN sentiment_analysis sa ON p.id = sa.post_id
                            WHERE p.stock_code = sm.code
                        ) as avg_sentiment
                    FROM stock_metadata sm
                    WHERE name ILIKE $1 OR code ILIKE $1
                    ORDER BY post_count DESC NULLS LAST
                    LIMIT $2 OFFSET $3
                """
                results = await self.supabase.fetch_all(query, f"%{search}%", limit, offset)
            else:
                query = """
                    SELECT 
                        code,
                        name,
                        market_cap,
                        sector,
                        (
                            SELECT COUNT(*) 
                            FROM posts 
                            WHERE stock_code = sm.code
                        ) as post_count,
                        (
                            SELECT AVG(sa.sentiment_score)
                            FROM posts p
                            JOIN sentiment_analysis sa ON p.id = sa.post_id
                            WHERE p.stock_code = sm.code
                        ) as avg_sentiment
                    FROM stock_metadata sm
                    ORDER BY post_count DESC NULLS LAST
                    LIMIT $1 OFFSET $2
                """
                results = await self.supabase.fetch_all(query, limit, offset)
            
            return [
                StockDetail(
                    code=row["code"],
                    name=row["name"],
                    market_cap=row["market_cap"],
                    sector=row["sector"],
                    post_count=row["post_count"] or 0,
                    avg_sentiment=float(row["avg_sentiment"]) if row["avg_sentiment"] else 0.0
                )
                for row in results
            ]
        except Exception as e:
            logger.error(f"종목 목록 조회 실패: {e}")
            raise

    async def get_stock_detail(self, stock_code: str) -> Optional[StockDetail]:
        """특정 종목 상세 정보 조회"""
        try:
            query = """
                SELECT 
                    code,
                    name,
                    market_cap,
                    sector,
                    (
                        SELECT COUNT(*) 
                        FROM posts 
                        WHERE stock_code = sm.code
                    ) as post_count,
                    (
                        SELECT AVG(sa.sentiment_score)
                        FROM posts p
                        JOIN sentiment_analysis sa ON p.id = sa.post_id
                        WHERE p.stock_code = sm.code
                    ) as avg_sentiment
                FROM stock_metadata sm
                WHERE code = $1
            """
            
            result = await self.supabase.fetch_one(query, stock_code)
            
            if not result:
                return None
            
            return StockDetail(
                code=result["code"],
                name=result["name"],
                market_cap=result["market_cap"],
                sector=result["sector"],
                post_count=result["post_count"] or 0,
                avg_sentiment=float(result["avg_sentiment"]) if result["avg_sentiment"] else 0.0
            )
        except Exception as e:
            logger.error(f"종목 상세 정보 조회 실패: {e}")
            raise

    async def get_post_sentiment(self, post_id: int) -> Optional[Dict]:
        """게시글 감정 분석 결과 조회"""
        # TODO: 실제 구현
        return None

    async def get_trending_posts(self, limit: int, hours: int) -> List[Dict]:
        """인기 게시글 TOP N 조회"""
        # TODO: 실제 구현
        return []

    async def get_sentiment_summary(self, days: int) -> Dict:
        """전체 게시글 감정 분석 요약"""
        # TODO: 실제 구현
        return {}

    async def search_posts(self, query: str, page: int, limit: int) -> List[Dict]:
        """게시글 검색"""
        # TODO: 실제 구현
        return []

    async def get_daily_post_stats(self, days: int) -> List[Dict]:
        """일별 게시글 통계"""
        # TODO: 실제 구현
        return []

    async def get_posts(
        self,
        limit: int = 20,
        offset: int = 0,
        sort_by: str = "latest",
        sentiment_filter: Optional[str] = None,
        stock_code: Optional[str] = None,
        search: Optional[str] = None,
        time_range: str = "7d"
    ) -> List[PostDetail]:
        """게시글 목록 조회"""
        try:
            # 기간별 날짜 계산
            days_map = {"1d": 1, "7d": 7, "30d": 30, "90d": 90}
            days = days_map.get(time_range, 7)
            
            # 정렬 기준 설정
            order_by_map = {
                "latest": "p.analyzed_at DESC",
                "sentiment": "sa.sentiment_score DESC",
                "comments": "p.comment_count DESC",
                "likes": "p.like_count DESC"
            }
            order_by = order_by_map.get(sort_by, "p.analyzed_at DESC")
            
            # WHERE 조건 구성
            where_conditions = ["p.analyzed_at >= CURRENT_DATE - INTERVAL '$1 days'"]
            params = [days]
            param_index = 2
            
            if sentiment_filter:
                if sentiment_filter == "positive":
                    where_conditions.append("sa.sentiment_score > 0.1")
                elif sentiment_filter == "negative":
                    where_conditions.append("sa.sentiment_score < -0.1")
                elif sentiment_filter == "neutral":
                    where_conditions.append("sa.sentiment_score BETWEEN -0.1 AND 0.1")
            
            if stock_code:
                where_conditions.append(f"p.stock_code = ${param_index}")
                params.append(stock_code)
                param_index += 1
            
            if search:
                where_conditions.append(f"(p.title ILIKE ${param_index} OR p.content ILIKE ${param_index})")
                search_param = f"%{search}%"
                params.append(search_param)
                params.append(search_param)
                param_index += 1
            
            where_clause = " AND ".join(where_conditions)
            
            query = f"""
                SELECT 
                    p.id,
                    p.title,
                    p.content,
                    p.author,
                    p.analyzed_at,
                    p.comment_count,
                    p.like_count,
                    p.url,
                    p.stock_code,
                    p.stock_name,
                    sa.sentiment_score,
                    sa.sentiment_label,
                    sa.confidence_score
                FROM posts p
                LEFT JOIN sentiment_analysis sa ON p.id = sa.post_id
                WHERE {where_clause}
                ORDER BY {order_by}
                LIMIT ${param_index} OFFSET ${param_index + 1}
            """
            
            params.extend([limit, offset])
            results = await self.supabase.fetch_all(query, *params)
            
            return [
                PostDetail(
                    id=row["id"],
                    title=row["title"],
                    content=row["content"],
                    author=row["author"],
                    analyzed_at=row["analyzed_at"].isoformat(),
                    comment_count=row["comment_count"],
                    like_count=row["like_count"],
                    url=row["url"],
                    stock_code=row["stock_code"],
                    stock_name=row["stock_name"],
                    sentiment_score=float(row["sentiment_score"]) if row["sentiment_score"] else 0.0,
                    sentiment_label=row["sentiment_label"],
                    confidence_score=float(row["confidence_score"]) if row["confidence_score"] else 0.0
                )
                for row in results
            ]
        except Exception as e:
            logger.error(f"게시글 목록 조회 실패: {e}")
            raise

    async def get_post_detail(self, post_id: int) -> Optional[PostDetail]:
        """게시글 상세 정보 조회"""
        try:
            query = """
                SELECT 
                    p.id,
                    p.title,
                    p.content,
                    p.author,
                    p.analyzed_at,
                    p.comment_count,
                    p.like_count,
                    p.url,
                    p.stock_code,
                    p.stock_name,
                    sa.sentiment_score,
                    sa.sentiment_label,
                    sa.confidence_score
                FROM posts p
                LEFT JOIN sentiment_analysis sa ON p.id = sa.post_id
                WHERE p.id = $1
            """
            
            result = await self.supabase.fetch_one(query, post_id)
            
            if not result:
                return None
            
            return PostDetail(
                id=result["id"],
                title=result["title"],
                content=result["content"],
                author=result["author"],
                analyzed_at=result["analyzed_at"].isoformat(),
                comment_count=result["comment_count"],
                like_count=result["like_count"],
                url=result["url"],
                stock_code=result["stock_code"],
                stock_name=result["stock_name"],
                sentiment_score=float(result["sentiment_score"]) if result["sentiment_score"] else 0.0,
                sentiment_label=result["sentiment_label"],
                confidence_score=float(result["confidence_score"]) if result["confidence_score"] else 0.0
            )
        except Exception as e:
            logger.error(f"게시글 상세 정보 조회 실패: {e}")
            raise

    async def get_posts_summary(self) -> dict:
        """게시글 통계 요약 조회"""
        try:
            query = """
                SELECT 
                    COUNT(*) as total_posts,
                    COUNT(CASE WHEN sa.sentiment_score > 0.1 THEN 1 END) as positive_count,
                    COUNT(CASE WHEN sa.sentiment_score < -0.1 THEN 1 END) as negative_count,
                    COUNT(CASE WHEN sa.sentiment_score BETWEEN -0.1 AND 0.1 THEN 1 END) as neutral_count,
                    AVG(sa.sentiment_score) as avg_sentiment,
                    COUNT(DISTINCT p.stock_code) as unique_stocks
                FROM posts p
                LEFT JOIN sentiment_analysis sa ON p.id = sa.post_id
            """
            
            result = await self.supabase.fetch_one(query)
            
            return {
                "total_posts": result["total_posts"],
                "positive_count": result["positive_count"],
                "negative_count": result["negative_count"],
                "neutral_count": result["neutral_count"],
                "avg_sentiment": float(result["avg_sentiment"]) if result["avg_sentiment"] else 0.0,
                "unique_stocks": result["unique_stocks"]
            }
        except Exception as e:
            logger.error(f"게시글 통계 요약 조회 실패: {e}")
            raise

    async def get_posts_trend(self, time_range: str = "7d") -> List[dict]:
        """게시글 트렌드 조회"""
        try:
            # 기간별 날짜 계산
            days_map = {"1d": 1, "7d": 7, "30d": 30, "90d": 90}
            days = days_map.get(time_range, 7)
            
            query = """
                SELECT 
                    DATE(p.analyzed_at) as date,
                    COUNT(*) as total_posts,
                    COUNT(CASE WHEN sa.sentiment_score > 0.1 THEN 1 END) as positive_count,
                    COUNT(CASE WHEN sa.sentiment_score < -0.1 THEN 1 END) as negative_count,
                    COUNT(CASE WHEN sa.sentiment_score BETWEEN -0.1 AND 0.1 THEN 1 END) as neutral_count,
                    AVG(sa.sentiment_score) as avg_sentiment
                FROM posts p
                LEFT JOIN sentiment_analysis sa ON p.id = sa.post_id
                WHERE p.analyzed_at >= CURRENT_DATE - INTERVAL '$1 days'
                GROUP BY DATE(p.analyzed_at)
                ORDER BY date ASC
            """
            
            results = await self.supabase.fetch_all(query, days)
            
            return [
                {
                    "date": row["date"].isoformat(),
                    "total_posts": row["total_posts"],
                    "positive_count": row["positive_count"],
                    "negative_count": row["negative_count"],
                    "neutral_count": row["neutral_count"],
                    "avg_sentiment": float(row["avg_sentiment"]) if row["avg_sentiment"] else 0.0
                }
                for row in results
            ]
        except Exception as e:
            logger.error(f"게시글 트렌드 조회 실패: {e}")
            raise

    async def get_stock_analysis(self, stock_code: str) -> Optional[dict]:
        """종목별 상세 분석 정보 조회"""
        try:
            # 종목 기본 정보 조회
            stock_info = await self.get_stock_detail(stock_code)
            if not stock_info:
                return None
            
            # 종목 요약 정보 조회
            summary = await self.get_stock_summary(stock_code)
            
            # 최근 감정 트렌드 조회
            sentiment_trend = await self.get_stock_sentiment_trend(stock_code, "7d")
            
            # 최근 게시글 조회
            recent_posts = await self.get_stock_posts(stock_code, 5, 0, "latest")
            
            # 주가 데이터 조회
            prices = await self.get_stock_prices(stock_code, "7d")
            
            return {
                "stock_info": stock_info,
                "summary": summary,
                "sentiment_trend": sentiment_trend,
                "recent_posts": recent_posts,
                "prices": prices
            }
        except Exception as e:
            logger.error(f"종목 분석 정보 조회 실패: {e}")
            raise

    async def get_stock_sentiment_details(self, stock_code: str, time_range: str = "7d") -> dict:
        """종목별 감정 분석 상세 정보 조회"""
        try:
            # 기간별 날짜 계산
            days_map = {"1d": 1, "7d": 7, "30d": 30, "90d": 90}
            days = days_map.get(time_range, 7)
            
            # 감정 분석 상세 통계
            query = """
                SELECT 
                    COUNT(*) as total_posts,
                    COUNT(CASE WHEN sa.sentiment_score > 0.1 THEN 1 END) as positive_count,
                    COUNT(CASE WHEN sa.sentiment_score < -0.1 THEN 1 END) as negative_count,
                    COUNT(CASE WHEN sa.sentiment_score BETWEEN -0.1 AND 0.1 THEN 1 END) as neutral_count,
                    AVG(sa.sentiment_score) as avg_sentiment,
                    STDDEV(sa.sentiment_score) as sentiment_volatility,
                    MIN(sa.sentiment_score) as min_sentiment,
                    MAX(sa.sentiment_score) as max_sentiment,
                    AVG(sa.confidence_score) as avg_confidence
                FROM posts p
                LEFT JOIN sentiment_analysis sa ON p.id = sa.post_id
                WHERE p.stock_code = $1 
                AND p.analyzed_at >= CURRENT_DATE - INTERVAL '$2 days'
            """
            
            result = await self.supabase.fetch_one(query, stock_code, days)
            
            # 시간별 감정 변화
            trend_query = """
                SELECT 
                    DATE(p.analyzed_at) as date,
                    COUNT(*) as post_count,
                    AVG(sa.sentiment_score) as avg_sentiment,
                    COUNT(CASE WHEN sa.sentiment_score > 0.1 THEN 1 END) as positive_count,
                    COUNT(CASE WHEN sa.sentiment_score < -0.1 THEN 1 END) as negative_count,
                    COUNT(CASE WHEN sa.sentiment_score BETWEEN -0.1 AND 0.1 THEN 1 END) as neutral_count
                FROM posts p
                LEFT JOIN sentiment_analysis sa ON p.id = sa.post_id
                WHERE p.stock_code = $1 
                AND p.analyzed_at >= CURRENT_DATE - INTERVAL '$2 days'
                GROUP BY DATE(p.analyzed_at)
                ORDER BY date ASC
            """
            
            trend_results = await self.supabase.fetch_all(trend_query, stock_code, days)
            
            return {
                "summary": {
                    "total_posts": result["total_posts"],
                    "positive_count": result["positive_count"],
                    "negative_count": result["negative_count"],
                    "neutral_count": result["neutral_count"],
                    "avg_sentiment": float(result["avg_sentiment"]) if result["avg_sentiment"] else 0.0,
                    "sentiment_volatility": float(result["sentiment_volatility"]) if result["sentiment_volatility"] else 0.0,
                    "min_sentiment": float(result["min_sentiment"]) if result["min_sentiment"] else 0.0,
                    "max_sentiment": float(result["max_sentiment"]) if result["max_sentiment"] else 0.0,
                    "avg_confidence": float(result["avg_confidence"]) if result["avg_confidence"] else 0.0,
                },
                "trend": [
                    {
                        "date": row["date"].isoformat(),
                        "post_count": row["post_count"],
                        "avg_sentiment": float(row["avg_sentiment"]) if row["avg_sentiment"] else 0.0,
                        "positive_count": row["positive_count"],
                        "negative_count": row["negative_count"],
                        "neutral_count": row["neutral_count"],
                    }
                    for row in trend_results
                ]
            }
        except Exception as e:
            logger.error(f"종목 감정 분석 상세 정보 조회 실패: {e}")
            raise

    async def get_stock_posts_analysis(
        self,
        stock_code: str,
        limit: int = 20,
        offset: int = 0,
        sort_by: str = "latest",
        sentiment_filter: Optional[str] = None
    ) -> dict:
        """종목별 게시글 분석 정보 조회"""
        try:
            # 정렬 기준 설정
            order_by_map = {
                "latest": "p.analyzed_at DESC",
                "sentiment": "sa.sentiment_score DESC",
                "comments": "p.comment_count DESC",
                "likes": "p.like_count DESC"
            }
            order_by = order_by_map.get(sort_by, "p.analyzed_at DESC")
            
            # WHERE 조건 구성
            where_conditions = ["p.stock_code = $1"]
            params = [stock_code]
            param_index = 2
            
            if sentiment_filter:
                if sentiment_filter == "positive":
                    where_conditions.append("sa.sentiment_score > 0.1")
                elif sentiment_filter == "negative":
                    where_conditions.append("sa.sentiment_score < -0.1")
                elif sentiment_filter == "neutral":
                    where_conditions.append("sa.sentiment_score BETWEEN -0.1 AND 0.1")
            
            where_clause = " AND ".join(where_conditions)
            
            # 게시글 목록 조회
            posts_query = f"""
                SELECT 
                    p.id,
                    p.title,
                    p.content,
                    p.author,
                    p.analyzed_at,
                    p.comment_count,
                    p.like_count,
                    p.url,
                    sa.sentiment_score,
                    sa.sentiment_label,
                    sa.confidence_score
                FROM posts p
                LEFT JOIN sentiment_analysis sa ON p.id = sa.post_id
                WHERE {where_clause}
                ORDER BY {order_by}
                LIMIT ${param_index} OFFSET ${param_index + 1}
            """
            
            params.extend([limit, offset])
            posts_results = await self.supabase.fetch_all(posts_query, *params)
            
            # 통계 정보 조회
            stats_query = f"""
                SELECT 
                    COUNT(*) as total_posts,
                    AVG(sa.sentiment_score) as avg_sentiment,
                    AVG(p.comment_count) as avg_comments,
                    AVG(p.like_count) as avg_likes
                FROM posts p
                LEFT JOIN sentiment_analysis sa ON p.id = sa.post_id
                WHERE {where_clause}
            """
            
            stats_result = await self.supabase.fetch_one(stats_query, stock_code)
            
            return {
                "posts": [
                    {
                        "id": row["id"],
                        "title": row["title"],
                        "content": row["content"],
                        "author": row["author"],
                        "analyzed_at": row["analyzed_at"].isoformat(),
                        "comment_count": row["comment_count"],
                        "like_count": row["like_count"],
                        "url": row["url"],
                        "sentiment_score": float(row["sentiment_score"]) if row["sentiment_score"] else 0.0,
                        "sentiment_label": row["sentiment_label"],
                        "confidence_score": float(row["confidence_score"]) if row["confidence_score"] else 0.0,
                    }
                    for row in posts_results
                ],
                "stats": {
                    "total_posts": stats_result["total_posts"],
                    "avg_sentiment": float(stats_result["avg_sentiment"]) if stats_result["avg_sentiment"] else 0.0,
                    "avg_comments": float(stats_result["avg_comments"]) if stats_result["avg_comments"] else 0.0,
                    "avg_likes": float(stats_result["avg_likes"]) if stats_result["avg_likes"] else 0.0,
                },
                "pagination": {
                    "limit": limit,
                    "offset": offset,
                    "total": stats_result["total_posts"]
                }
            }
        except Exception as e:
            logger.error(f"종목 게시글 분석 정보 조회 실패: {e}")
            raise

    async def get_stock_trend_analysis(self, stock_code: str, time_range: str = "7d") -> dict:
        """종목별 트렌드 분석 정보 조회"""
        try:
            # 기간별 날짜 계산
            days_map = {"1d": 1, "7d": 7, "30d": 30, "90d": 90}
            days = days_map.get(time_range, 7)
            
            # 감정 트렌드 분석
            sentiment_query = """
                SELECT 
                    DATE(p.analyzed_at) as date,
                    COUNT(*) as post_count,
                    AVG(sa.sentiment_score) as avg_sentiment,
                    COUNT(CASE WHEN sa.sentiment_score > 0.1 THEN 1 END) as positive_count,
                    COUNT(CASE WHEN sa.sentiment_score < -0.1 THEN 1 END) as negative_count,
                    COUNT(CASE WHEN sa.sentiment_score BETWEEN -0.1 AND 0.1 THEN 1 END) as neutral_count,
                    AVG(p.comment_count) as avg_comments,
                    AVG(p.like_count) as avg_likes
                FROM posts p
                LEFT JOIN sentiment_analysis sa ON p.id = sa.post_id
                WHERE p.stock_code = $1 
                AND p.analyzed_at >= CURRENT_DATE - INTERVAL '$2 days'
                GROUP BY DATE(p.analyzed_at)
                ORDER BY date ASC
            """
            
            sentiment_results = await self.supabase.fetch_all(sentiment_query, stock_code, days)
            
            # 주가 트렌드 분석 (가상 데이터)
            price_trend = [
                {
                    "date": row["date"].isoformat(),
                    "close_price": 50000 + (i * 1000) + (hash(row["date"].isoformat()) % 2000 - 1000),  # 가상 주가
                    "volume": 1000000 + (hash(row["date"].isoformat()) % 500000)
                }
                for i, row in enumerate(sentiment_results)
            ]
            
            return {
                "sentiment_trend": [
                    {
                        "date": row["date"].isoformat(),
                        "post_count": row["post_count"],
                        "avg_sentiment": float(row["avg_sentiment"]) if row["avg_sentiment"] else 0.0,
                        "positive_count": row["positive_count"],
                        "negative_count": row["negative_count"],
                        "neutral_count": row["neutral_count"],
                        "avg_comments": float(row["avg_comments"]) if row["avg_comments"] else 0.0,
                        "avg_likes": float(row["avg_likes"]) if row["avg_likes"] else 0.0,
                    }
                    for row in sentiment_results
                ],
                "price_trend": price_trend,
                "analysis": {
                    "sentiment_correlation": 0.75,  # 가상 상관계수
                    "volume_correlation": 0.65,
                    "trend_direction": "upward" if len(sentiment_results) > 0 and sentiment_results[-1]["avg_sentiment"] > 0 else "downward"
                }
            }
        except Exception as e:
            logger.error(f"종목 트렌드 분석 정보 조회 실패: {e}")
            raise

    async def get_stock_comparison(self, stock_code: str, compare_with: str) -> dict:
        """종목 비교 분석 정보 조회"""
        try:
            # 두 종목의 기본 정보 조회
            stock1_info = await self.get_stock_detail(stock_code)
            stock2_info = await self.get_stock_detail(compare_with)
            
            if not stock1_info or not stock2_info:
                raise HTTPException(status_code=404, detail="종목 정보를 찾을 수 없습니다")
            
            # 두 종목의 감정 분석 요약 조회
            stock1_summary = await self.get_stock_summary(stock_code)
            stock2_summary = await self.get_stock_summary(compare_with)
            
            # 두 종목의 최근 트렌드 조회
            stock1_trend = await self.get_stock_sentiment_trend(stock_code, "7d")
            stock2_trend = await self.get_stock_sentiment_trend(compare_with, "7d")
            
            return {
                "stock1": {
                    "info": stock1_info,
                    "summary": stock1_summary,
                    "trend": stock1_trend
                },
                "stock2": {
                    "info": stock2_info,
                    "summary": stock2_summary,
                    "trend": stock2_trend
                },
                "comparison": {
                    "sentiment_difference": stock1_summary["sentiment_summary"]["avg_sentiment"] - stock2_summary["sentiment_summary"]["avg_sentiment"],
                    "post_count_difference": stock1_summary["sentiment_summary"]["total_posts"] - stock2_summary["sentiment_summary"]["total_posts"],
                    "sentiment_volatility_comparison": "stock1_higher" if len(stock1_trend) > len(stock2_trend) else "stock2_higher"
                }
            }
        except Exception as e:
            logger.error(f"종목 비교 분석 정보 조회 실패: {e}")
            raise

    async def search_stocks(self, query: str, limit: int = 20, offset: int = 0) -> dict:
        """종목 검색"""
        try:
            # 검색어 정규화 (대소문자 구분 없이)
            search_query = f"%{query.upper()}%"
            
            # 종목명 또는 종목코드로 검색
            search_query_sql = """
                SELECT 
                    sm.code,
                    sm.name,
                    sm.market_cap,
                    sm.sector,
                    COALESCE(ss.post_count, 0) as post_count,
                    COALESCE(ss.avg_sentiment, 0.0) as avg_sentiment,
                    CASE 
                        WHEN ss.avg_sentiment > 0.1 THEN 'positive'
                        WHEN ss.avg_sentiment < -0.1 THEN 'negative'
                        ELSE 'neutral'
                    END as sentiment_label
                FROM stock_metadata sm
                LEFT JOIN stock_sentiment_summary ss ON sm.code = ss.stock_code
                WHERE UPPER(sm.name) LIKE $1 OR UPPER(sm.code) LIKE $1
                ORDER BY 
                    CASE 
                        WHEN UPPER(sm.code) = UPPER($2) THEN 1
                        WHEN UPPER(sm.name) = UPPER($2) THEN 2
                        WHEN UPPER(sm.code) LIKE UPPER($2) || '%' THEN 3
                        WHEN UPPER(sm.name) LIKE UPPER($2) || '%' THEN 4
                        ELSE 5
                    END,
                    sm.name
                LIMIT $3 OFFSET $4
            """
            
            results = await self.supabase.fetch_all(search_query_sql, search_query, query, limit, offset)
            
            # 전체 검색 결과 수 조회
            count_query = """
                SELECT COUNT(*) as total
                FROM stock_metadata sm
                WHERE UPPER(sm.name) LIKE $1 OR UPPER(sm.code) LIKE $1
            """
            count_result = await self.supabase.fetch_one(count_query, search_query)
            
            return {
                "stocks": [
                    {
                        "code": row["code"],
                        "name": row["name"],
                        "market_cap": row["market_cap"],
                        "sector": row["sector"],
                        "post_count": row["post_count"],
                        "avg_sentiment": float(row["avg_sentiment"]),
                        "sentiment_label": row["sentiment_label"],
                    }
                    for row in results
                ],
                "total": count_result["total"],
                "query": query,
                "pagination": {
                    "limit": limit,
                    "offset": offset,
                    "total": count_result["total"]
                }
            }
        except Exception as e:
            logger.error(f"종목 검색 실패: {e}")
            raise

    async def filter_stocks(
        self,
        market: Optional[str] = None,
        sector: Optional[str] = None,
        sentiment_filter: Optional[str] = None,
        min_posts: Optional[int] = None,
        max_posts: Optional[int] = None,
        min_sentiment: Optional[float] = None,
        max_sentiment: Optional[float] = None,
        sort_by: str = "name",
        sort_order: str = "asc",
        limit: int = 20,
        offset: int = 0
    ) -> dict:
        """종목 필터링"""
        try:
            # WHERE 조건 구성
            where_conditions = []
            params = []
            param_index = 1
            
            if market:
                where_conditions.append(f"sm.market = ${param_index}")
                params.append(market)
                param_index += 1
            
            if sector:
                where_conditions.append(f"sm.sector = ${param_index}")
                params.append(sector)
                param_index += 1
            
            if sentiment_filter:
                if sentiment_filter == "positive":
                    where_conditions.append("ss.avg_sentiment > 0.1")
                elif sentiment_filter == "negative":
                    where_conditions.append("ss.avg_sentiment < -0.1")
                elif sentiment_filter == "neutral":
                    where_conditions.append("ss.avg_sentiment BETWEEN -0.1 AND 0.1")
            
            if min_posts is not None:
                where_conditions.append(f"COALESCE(ss.post_count, 0) >= ${param_index}")
                params.append(min_posts)
                param_index += 1
            
            if max_posts is not None:
                where_conditions.append(f"COALESCE(ss.post_count, 0) <= ${param_index}")
                params.append(max_posts)
                param_index += 1
            
            if min_sentiment is not None:
                where_conditions.append(f"COALESCE(ss.avg_sentiment, 0.0) >= ${param_index}")
                params.append(min_sentiment)
                param_index += 1
            
            if max_sentiment is not None:
                where_conditions.append(f"COALESCE(ss.avg_sentiment, 0.0) <= ${param_index}")
                params.append(max_sentiment)
                param_index += 1
            
            where_clause = " AND ".join(where_conditions) if where_conditions else "1=1"
            
            # 정렬 기준 설정
            order_by_map = {
                "name": "sm.name",
                "code": "sm.code",
                "sentiment": "COALESCE(ss.avg_sentiment, 0.0)",
                "posts": "COALESCE(ss.post_count, 0)",
                "market_cap": "CAST(sm.market_cap AS NUMERIC)",
            }
            
            order_by = order_by_map.get(sort_by, "sm.name")
            order_direction = "DESC" if sort_order.lower() == "desc" else "ASC"
            
            # 종목 조회
            filter_query = f"""
                SELECT 
                    sm.code,
                    sm.name,
                    sm.market_cap,
                    sm.sector,
                    sm.market,
                    COALESCE(ss.post_count, 0) as post_count,
                    COALESCE(ss.avg_sentiment, 0.0) as avg_sentiment,
                    CASE 
                        WHEN ss.avg_sentiment > 0.1 THEN 'positive'
                        WHEN ss.avg_sentiment < -0.1 THEN 'negative'
                        ELSE 'neutral'
                    END as sentiment_label
                FROM stock_metadata sm
                LEFT JOIN stock_sentiment_summary ss ON sm.code = ss.stock_code
                WHERE {where_clause}
                ORDER BY {order_by} {order_direction}
                LIMIT ${param_index} OFFSET ${param_index + 1}
            """
            
            params.extend([limit, offset])
            results = await self.supabase.fetch_all(filter_query, *params)
            
            # 전체 결과 수 조회
            count_query = f"""
                SELECT COUNT(*) as total
                FROM stock_metadata sm
                LEFT JOIN stock_sentiment_summary ss ON sm.code = ss.stock_code
                WHERE {where_clause}
            """
            count_result = await self.supabase.fetch_one(count_query, *params[:-2])  # limit, offset 제외
            
            return {
                "stocks": [
                    {
                        "code": row["code"],
                        "name": row["name"],
                        "market_cap": row["market_cap"],
                        "sector": row["sector"],
                        "market": row["market"],
                        "post_count": row["post_count"],
                        "avg_sentiment": float(row["avg_sentiment"]),
                        "sentiment_label": row["sentiment_label"],
                    }
                    for row in results
                ],
                "total": count_result["total"],
                "filters": {
                    "market": market,
                    "sector": sector,
                    "sentiment_filter": sentiment_filter,
                    "min_posts": min_posts,
                    "max_posts": max_posts,
                    "min_sentiment": min_sentiment,
                    "max_sentiment": max_sentiment,
                    "sort_by": sort_by,
                    "sort_order": sort_order,
                },
                "pagination": {
                    "limit": limit,
                    "offset": offset,
                    "total": count_result["total"]
                }
            }
        except Exception as e:
            logger.error(f"종목 필터링 실패: {e}")
            raise

    async def get_sectors(self) -> list:
        """업종 목록 조회"""
        try:
            query = """
                SELECT DISTINCT sector
                FROM stock_metadata
                WHERE sector IS NOT NULL AND sector != ''
                ORDER BY sector
            """
            results = await self.supabase.fetch_all(query)
            return [row["sector"] for row in results]
        except Exception as e:
            logger.error(f"업종 목록 조회 실패: {e}")
            raise

    async def get_markets(self) -> list:
        """시장 목록 조회"""
        try:
            query = """
                SELECT DISTINCT market
                FROM stock_metadata
                WHERE market IS NOT NULL AND market != ''
                ORDER BY market
            """
            results = await self.supabase.fetch_all(query)
            return [row["market"] for row in results]
        except Exception as e:
            logger.error(f"시장 목록 조회 실패: {e}")
            raise

    async def get_search_suggestions(self, query: str, limit: int = 10) -> list:
        """검색 자동완성 제안"""
        try:
            search_query = f"%{query.upper()}%"
            
            suggestions_query = """
                SELECT 
                    sm.code,
                    sm.name,
                    sm.sector,
                    COALESCE(ss.post_count, 0) as post_count,
                    COALESCE(ss.avg_sentiment, 0.0) as avg_sentiment
                FROM stock_metadata sm
                LEFT JOIN stock_sentiment_summary ss ON sm.code = ss.stock_code
                WHERE UPPER(sm.name) LIKE $1 OR UPPER(sm.code) LIKE $1
                ORDER BY 
                    CASE 
                        WHEN UPPER(sm.code) = UPPER($2) THEN 1
                        WHEN UPPER(sm.name) = UPPER($2) THEN 2
                        WHEN UPPER(sm.code) LIKE UPPER($2) || '%' THEN 3
                        WHEN UPPER(sm.name) LIKE UPPER($2) || '%' THEN 4
                        ELSE 5
                    END,
                    COALESCE(ss.post_count, 0) DESC,
                    sm.name
                LIMIT $3
            """
            
            results = await self.supabase.fetch_all(suggestions_query, search_query, query, limit)
            
            return [
                {
                    "code": row["code"],
                    "name": row["name"],
                    "sector": row["sector"],
                    "post_count": row["post_count"],
                    "avg_sentiment": float(row["avg_sentiment"]),
                    "display_text": f"{row['name']} ({row['code']})",
                }
                for row in results
            ]
        except Exception as e:
            logger.error(f"검색 자동완성 실패: {e}")
            raise

    async def get_sentiment_distribution(self):
        """감정 분포 데이터 조회"""
        try:
            # 전체 감정 분석 데이터에서 분포 계산
            result = self.supabase.table('sentiment_analysis').select('sentiment_label').execute()
            
            # 감정 라벨별 카운트
            label_counts = {}
            total_count = 0
            
            for row in result.data:
                label = row['sentiment_label'].lower()
                if label not in label_counts:
                    label_counts[label] = 0
                label_counts[label] += 1
                total_count += 1
            
            # 프론트엔드에서 기대하는 구조로 반환
            distribution = {
                "positive": label_counts.get("positive", 0),
                "negative": label_counts.get("negative", 0),
                "neutral": label_counts.get("neutral", 0)
            }
            
            return distribution
        except Exception as e:
            logger.error(f"감정 분포 조회 실패: {e}")
            raise

data_service = DataService() 