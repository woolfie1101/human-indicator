import openai
import logging
from typing import Dict, Optional, List
from datetime import datetime
import json
from config import config

# 로깅 설정
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class SentimentAnalyzer:
    """GPT API 기반 감정 분석 시스템"""
    
    def __init__(self):
        self.client = openai.OpenAI(api_key=config.OPENAI_API_KEY)
        self.model = "gpt-3.5-turbo"  # 또는 "gpt-4" 사용 가능
        
        # 감정 분석 프롬프트 템플릿
        self.sentiment_prompt_template = """
다음은 주식 커뮤니티의 게시글입니다. 이 게시글의 감정을 분석해주세요.

게시글 제목: {title}
게시글 내용: {content}

다음 기준으로 감정을 분석해주세요:
1. 감정 라벨: positive (긍정), negative (부정), neutral (중립)
2. 감정 점수: -1.0 (매우 부정적) ~ 1.0 (매우 긍정적)
3. 신뢰도: 0.0 ~ 1.0 (분석 신뢰도)

JSON 형태로 응답해주세요:
{{
    "sentiment_label": "positive/negative/neutral",
    "sentiment_score": -1.0 ~ 1.0,
    "confidence_score": 0.0 ~ 1.0,
    "reasoning": "분석 근거 (한국어로 간단히)"
}}
"""
    
    def analyze_sentiment(self, title: str, content: str) -> Optional[Dict]:
        """단일 게시글 감정 분석"""
        try:
            logger.info(f"감정 분석 시작: {title[:50]}...")
            
            # 프롬프트 생성
            prompt = self.sentiment_prompt_template.format(
                title=title,
                content=content[:1000]  # 내용이 너무 길면 잘라냄
            )
            
            # GPT API 호출
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "당신은 주식 커뮤니티 게시글의 감정을 분석하는 전문가입니다. 정확하고 일관된 분석을 제공해주세요."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,  # 일관성 있는 결과를 위해 낮은 temperature
                max_tokens=500
            )
            
            # 응답 파싱
            result_text = response.choices[0].message.content.strip()
            
            # JSON 파싱
            try:
                result = json.loads(result_text)
                
                # 결과 검증
                if self._validate_sentiment_result(result):
                    logger.info(f"감정 분석 완료: {result['sentiment_label']} (점수: {result['sentiment_score']})")
                    return result
                else:
                    logger.error("감정 분석 결과 검증 실패")
                    return None
                    
            except json.JSONDecodeError as e:
                logger.error(f"JSON 파싱 실패: {e}")
                logger.error(f"응답 내용: {result_text}")
                return None
                
        except Exception as e:
            logger.error(f"감정 분석 중 오류 발생: {e}")
            return None
    
    def analyze_batch_sentiments(self, posts: List[Dict]) -> List[Dict]:
        """배치 감정 분석"""
        results = []
        
        for i, post in enumerate(posts):
            try:
                logger.info(f"배치 분석 진행 중: {i+1}/{len(posts)}")
                
                # 감정 분석 실행
                sentiment_result = self.analyze_sentiment(
                    title=post.get('title', ''),
                    content=post.get('content', '')
                )
                
                if sentiment_result:
                    # 결과를 게시글 데이터에 추가
                    post['sentiment_analysis'] = sentiment_result
                    post['analyzed_at'] = datetime.now().isoformat()
                    results.append(post)
                else:
                    logger.warning(f"게시글 {i+1} 감정 분석 실패")
                
                # API 호출 간 지연 (rate limit 방지)
                import time
                time.sleep(1)
                
            except Exception as e:
                logger.error(f"게시글 {i+1} 처리 중 오류: {e}")
                continue
        
        logger.info(f"배치 감정 분석 완료: {len(results)}/{len(posts)} 성공")
        return results
    
    def _validate_sentiment_result(self, result: Dict) -> bool:
        """감정 분석 결과 검증"""
        try:
            # 필수 필드 확인
            required_fields = ['sentiment_label', 'sentiment_score', 'confidence_score']
            for field in required_fields:
                if field not in result:
                    logger.error(f"필수 필드 누락: {field}")
                    return False
            
            # 감정 라벨 검증
            valid_labels = ['positive', 'negative', 'neutral']
            if result['sentiment_label'] not in valid_labels:
                logger.error(f"잘못된 감정 라벨: {result['sentiment_label']}")
                return False
            
            # 점수 범위 검증
            if not (-1.0 <= result['sentiment_score'] <= 1.0):
                logger.error(f"감정 점수 범위 오류: {result['sentiment_score']}")
                return False
            
            if not (0.0 <= result['confidence_score'] <= 1.0):
                logger.error(f"신뢰도 점수 범위 오류: {result['confidence_score']}")
                return False
            
            return True
            
        except Exception as e:
            logger.error(f"결과 검증 중 오류: {e}")
            return False
    
    def get_sentiment_summary(self, posts: List[Dict]) -> Dict:
        """감정 분석 결과 요약"""
        if not posts:
            return {
                'total_posts': 0,
                'positive_count': 0,
                'negative_count': 0,
                'neutral_count': 0,
                'avg_sentiment_score': 0.0,
                'avg_confidence_score': 0.0
            }
        
        positive_count = 0
        negative_count = 0
        neutral_count = 0
        sentiment_scores = []
        confidence_scores = []
        
        for post in posts:
            sentiment = post.get('sentiment_analysis')
            if sentiment:
                label = sentiment['sentiment_label']
                if label == 'positive':
                    positive_count += 1
                elif label == 'negative':
                    negative_count += 1
                else:
                    neutral_count += 1
                
                sentiment_scores.append(sentiment['sentiment_score'])
                confidence_scores.append(sentiment['confidence_score'])
        
        total_analyzed = len(sentiment_scores)
        
        return {
            'total_posts': len(posts),
            'analyzed_posts': total_analyzed,
            'positive_count': positive_count,
            'negative_count': negative_count,
            'neutral_count': neutral_count,
            'avg_sentiment_score': sum(sentiment_scores) / total_analyzed if total_analyzed > 0 else 0.0,
            'avg_confidence_score': sum(confidence_scores) / total_analyzed if total_analyzed > 0 else 0.0,
            'positive_ratio': (positive_count / total_analyzed * 100) if total_analyzed > 0 else 0.0,
            'negative_ratio': (negative_count / total_analyzed * 100) if total_analyzed > 0 else 0.0,
            'neutral_ratio': (neutral_count / total_analyzed * 100) if total_analyzed > 0 else 0.0
        }

# 감정 분석기 인스턴스 생성
sentiment_analyzer = SentimentAnalyzer() 