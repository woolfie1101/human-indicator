import requests
from bs4 import BeautifulSoup
from fake_useragent import UserAgent
import time
import random
import logging
from typing import List, Dict, Optional
from datetime import datetime
import re

from app.services.stock_extractor import stock_extractor

logger = logging.getLogger(__name__)

class DCInsideCrawler:
    def __init__(self):
        self.base_url = "https://gall.dcinside.com"
        self.stock_gallery_id = "stock"
        self.ua = UserAgent()
        self.session = requests.Session()
        self.session.headers.update({'User-Agent': self.ua.random})
    
    def _random_delay(self, min_delay: float = 1.0, max_delay: float = 3.0):
        """랜덤 지연"""
        delay = random.uniform(min_delay, max_delay)
        time.sleep(delay)
    
    def _update_user_agent(self):
        """User-Agent 업데이트"""
        self.session.headers.update({'User-Agent': self.ua.random})
    
    def _make_request(self, url: str, retries: int = 3) -> Optional[requests.Response]:
        """HTTP 요청 (재시도 포함)"""
        for attempt in range(retries):
            try:
                self._update_user_agent()
                response = self.session.get(url, timeout=10)
                response.raise_for_status()
                return response
            except requests.RequestException as e:
                logger.warning(f"요청 실패 (시도 {attempt + 1}/{retries}): {e}")
                if attempt < retries - 1:
                    self._random_delay(2.0, 5.0)
                else:
                    logger.error(f"최대 재시도 횟수 초과: {url}")
                    return None
        return None
    
    def get_stock_gallery_list(self, page: int = 1) -> List[Dict]:
        """주식갤러리 게시글 목록 조회"""
        try:
            url = f"{self.base_url}/board/lists/?id={self.stock_gallery_id}&page={page}"
            response = self._make_request(url)
            
            if not response:
                return []
            
            soup = BeautifulSoup(response.content, 'html.parser')
            posts = []
            
            # 게시글 목록 파싱
            post_elements = soup.select('tr.ub-content')
            
            for element in post_elements:
                try:
                    post_info = self._extract_post_info(element)
                    if post_info:
                        posts.append(post_info)
                except Exception as e:
                    logger.warning(f"게시글 파싱 실패: {e}")
                    continue
            
            self._random_delay()
            return posts
            
        except Exception as e:
            logger.error(f"게시글 목록 조회 실패: {e}")
            return []
    
    def _extract_post_info(self, element) -> Optional[Dict]:
        """게시글 정보 추출"""
        try:
            # 제목 추출
            title_element = element.select_one('.gall_tit a')
            if not title_element:
                return None
            
            title = title_element.get_text(strip=True)
            post_url = title_element.get('href', '')
            
            # javascript: 링크 필터링
            if post_url.startswith('javascript:'):
                return None
            
            # 상대 URL을 절대 URL로 변환
            if post_url.startswith('/'):
                post_url = f"{self.base_url}{post_url}"
            
            # 작성자 추출
            author_element = element.select_one('.gall_writer')
            author = author_element.get_text(strip=True) if author_element else "익명"
            
            # 작성일 추출
            date_element = element.select_one('.gall_date')
            created_at = date_element.get_text(strip=True) if date_element else ""
            
            # 조회수, 추천수 추출
            views_element = element.select_one('.gall_count')
            views = int(views_element.get_text(strip=True)) if views_element else 0
            
            recommend_element = element.select_one('.gall_recommend')
            recommend = int(recommend_element.get_text(strip=True)) if recommend_element else 0
            
            return {
                'title': title,
                'url': post_url,
                'author': author,
                'created_at': created_at,
                'views': views,
                'recommend': recommend
            }
            
        except Exception as e:
            logger.warning(f"게시글 정보 추출 실패: {e}")
            return None
    
    def get_post_detail(self, post_url: str) -> Optional[Dict]:
        """게시글 상세 내용 조회"""
        try:
            response = self._make_request(post_url)
            
            if not response:
                return None
            
            soup = BeautifulSoup(response.content, 'html.parser')
            
            # 제목 추출
            title_element = soup.select_one('.title_subject')
            title = title_element.get_text(strip=True) if title_element else ""
            
            # 내용 추출
            content_element = soup.select_one('.write_div_box')
            content = content_element.get_text(strip=True) if content_element else ""
            
            # 작성자 추출
            author_element = soup.select_one('.nickname_in')
            author = author_element.get_text(strip=True) if author_element else "익명"
            
            # 작성일 추출
            date_element = soup.select_one('.gall_date')
            created_at = date_element.get_text(strip=True) if date_element else ""
            
            # 댓글 수 추출
            comment_elements = soup.select('.comment_list .comment')
            comments_count = len(comment_elements)
            
            # 추천 수 추출
            recommend_element = soup.select_one('.recommend_count')
            recommend_count = int(recommend_element.get_text(strip=True)) if recommend_element else 0
            
            # 종목 추출
            extracted_stocks = stock_extractor.extract_stock_names(f"{title} {content}")
            
            return {
                'title': title,
                'content': content,
                'author': author,
                'created_at': created_at,
                'comments_count': comments_count,
                'likes_count': recommend_count,
                'url': post_url,
                'extracted_stocks': extracted_stocks
            }
            
        except Exception as e:
            logger.error(f"게시글 상세 조회 실패: {e}")
            return None
    
    def extract_stock_code(self, text: str) -> Optional[str]:
        """텍스트에서 종목코드 추출 (기존 메서드 유지)"""
        # 6자리 숫자 패턴
        pattern = r'\b(\d{6})\b'
        match = re.search(pattern, text)
        if match:
            return match.group(1)
        return None
    
    def crawl_stock_posts(self, max_pages: int = 3) -> List[Dict]:
        """주식 관련 게시글 크롤링"""
        all_posts = []
        
        for page in range(1, max_pages + 1):
            try:
                logger.info(f"페이지 {page} 크롤링 중...")
                
                # 게시글 목록 조회
                post_list = self.get_stock_gallery_list(page)
                
                for post_info in post_list:
                    try:
                        # 게시글 상세 조회
                        post_detail = self.get_post_detail(post_info['url'])
                        
                        if post_detail:
                            # 종목 정보 추가
                            if post_detail.get('extracted_stocks'):
                                # 가장 높은 신뢰도의 종목 선택
                                best_stock = max(post_detail['extracted_stocks'], 
                                               key=lambda x: x.get('confidence', 0))
                                post_detail['stock_code'] = best_stock['code']
                                post_detail['stock_name'] = best_stock['name']
                            else:
                                post_detail['stock_code'] = None
                                post_detail['stock_name'] = None
                            
                            # 생성일시 파싱
                            try:
                                if post_detail['created_at']:
                                    # 간단한 날짜 파싱 (실제로는 더 정교한 파싱 필요)
                                    post_detail['created_at'] = datetime.now().isoformat()
                            except:
                                post_detail['created_at'] = datetime.now().isoformat()
                            
                            all_posts.append(post_detail)
                        
                        self._random_delay(0.5, 1.5)
                        
                    except Exception as e:
                        logger.warning(f"게시글 상세 조회 실패: {e}")
                        continue
                
                logger.info(f"페이지 {page} 완료: {len(post_list)}개 게시글")
                
            except Exception as e:
                logger.error(f"페이지 {page} 크롤링 실패: {e}")
                continue
        
        logger.info(f"크롤링 완료: 총 {len(all_posts)}개 게시글")
        return all_posts

# 싱글톤 인스턴스
crawler = DCInsideCrawler() 