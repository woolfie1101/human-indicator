import re
import logging
from typing import Dict, List, Optional, Tuple
from datetime import datetime
import json
from pathlib import Path

from app.models.database import db_manager

logger = logging.getLogger(__name__)

class StockExtractor:
    def __init__(self):
        self.db = db_manager.supabase
        self.stock_cache = {}  # 메모리 캐시
        self.aliases = {}  # 별칭 매핑
        self.load_stock_data()
    
    def load_stock_data(self):
        """종목 데이터 로드 및 캐시 초기화"""
        try:
            # 데이터베이스에서 종목 정보 로드
            result = self.db.table('stock_metadata').select('*').execute()
            
            for stock in result.data:
                stock_code = stock.get('stock_code')
                stock_name = stock.get('stock_name')
                
                if stock_code and stock_name:
                    # 기본 매핑
                    self.stock_cache[stock_name] = {
                        'code': stock_code,
                        'name': stock_name,
                        'market': stock.get('market', ''),
                        'confidence': 1.0
                    }
                    
                    # 별칭 추가
                    self._add_aliases(stock_name, stock_code)
            
            logger.info(f"종목 데이터 로드 완료: {len(self.stock_cache)}개 종목")
            
        except Exception as e:
            logger.error(f"종목 데이터 로드 실패: {e}")
            # 기본 종목 데이터로 초기화
            self._init_default_stocks()
    
    def _init_default_stocks(self):
        """기본 종목 데이터 초기화"""
        default_stocks = {
            '삼성전자': '005930',
            'SK하이닉스': '000660',
            'NAVER': '035420',
            'LG화학': '051910',
            '삼성SDI': '006400',
            '현대차': '005380',
            '기아': '000270',
            'POSCO홀딩스': '005490',
            'KB금융': '105560',
            '신한지주': '055550'
        }
        
        for name, code in default_stocks.items():
            self.stock_cache[name] = {
                'code': code,
                'name': name,
                'market': 'KOSPI',
                'confidence': 1.0
            }
            self._add_aliases(name, code)
    
    def _add_aliases(self, stock_name: str, stock_code: str):
        """종목별 별칭 추가"""
        aliases = self._generate_aliases(stock_name)
        for alias in aliases:
            self.aliases[alias] = stock_code
    
    def _generate_aliases(self, stock_name: str) -> List[str]:
        """종목명에서 별칭 생성"""
        aliases = []
        
        # 일반적인 별칭 패턴
        if '삼성' in stock_name:
            if '전자' in stock_name:
                aliases.extend(['삼전', '삼성전자', '삼성전'])
            elif 'SDI' in stock_name:
                aliases.extend(['삼성SDI', '삼성배터리'])
        
        elif 'SK' in stock_name:
            if '하이닉스' in stock_name:
                aliases.extend(['SK하이닉스', 'SK하이', '하이닉스'])
        
        elif 'LG' in stock_name:
            if '화학' in stock_name:
                aliases.extend(['LG화학', 'LG배터리'])
        
        elif '현대' in stock_name:
            if '차' in stock_name:
                aliases.extend(['현대차', '현대자동차'])
        
        # 약어 생성 (첫 글자 조합)
        if len(stock_name) >= 2:
            aliases.append(''.join([char for char in stock_name if char.isupper() or char.isdigit()]))
        
        return aliases
    
    def extract_stock_names(self, text: str) -> List[Dict]:
        """텍스트에서 종목명 추출"""
        extracted_stocks = []
        
        # 1. 정규표현식 패턴으로 종목명 추출
        patterns = [
            r'([가-힣A-Z0-9]+(?:전자|화학|차|금융|지주|홀딩스|SDI|하이닉스|NAVER|카카오|넷플릭스))',
            r'([A-Z]{2,10})',  # 영문 종목명
            r'(\d{6})',  # 종목코드
        ]
        
        for pattern in patterns:
            matches = re.finditer(pattern, text, re.IGNORECASE)
            for match in matches:
                candidate = match.group(1)
                stock_info = self._match_stock(candidate)
                if stock_info:
                    extracted_stocks.append(stock_info)
        
        # 2. 사전 기반 매칭
        for stock_name in self.stock_cache.keys():
            if stock_name in text:
                stock_info = self.stock_cache[stock_name].copy()
                stock_info['confidence'] = 0.9  # 정확한 매칭
                extracted_stocks.append(stock_info)
        
        # 3. 별칭 매칭
        for alias, stock_code in self.aliases.items():
            if alias in text:
                stock_name = self._get_stock_name_by_code(stock_code)
                if stock_name:
                    stock_info = self.stock_cache[stock_name].copy()
                    stock_info['confidence'] = 0.8  # 별칭 매칭
                    extracted_stocks.append(stock_info)
        
        # 중복 제거 및 신뢰도 기준 필터링
        unique_stocks = self._remove_duplicates(extracted_stocks)
        filtered_stocks = [stock for stock in unique_stocks if stock['confidence'] >= 0.7]
        
        return filtered_stocks
    
    def _match_stock(self, candidate: str) -> Optional[Dict]:
        """후보 문자열을 종목과 매칭"""
        # 정확한 매칭
        if candidate in self.stock_cache:
            return self.stock_cache[candidate].copy()
        
        # 종목코드 매칭
        if candidate.isdigit() and len(candidate) == 6:
            stock_name = self._get_stock_name_by_code(candidate)
            if stock_name:
                return self.stock_cache[stock_name].copy()
        
        # 부분 매칭
        for stock_name, stock_info in self.stock_cache.items():
            if candidate in stock_name or stock_name in candidate:
                matched_info = stock_info.copy()
                matched_info['confidence'] = 0.6  # 부분 매칭
                return matched_info
        
        return None
    
    def _get_stock_name_by_code(self, stock_code: str) -> Optional[str]:
        """종목코드로 종목명 조회"""
        for stock_name, stock_info in self.stock_cache.items():
            if stock_info['code'] == stock_code:
                return stock_name
        return None
    
    def _remove_duplicates(self, stocks: List[Dict]) -> List[Dict]:
        """중복 종목 제거 (높은 신뢰도 우선)"""
        unique_stocks = {}
        
        for stock in stocks:
            stock_code = stock['code']
            if stock_code not in unique_stocks or stock['confidence'] > unique_stocks[stock_code]['confidence']:
                unique_stocks[stock_code] = stock
        
        return list(unique_stocks.values())
    
    def normalize_stock_name(self, stock_name: str) -> Optional[str]:
        """종목명 정규화"""
        # 별칭을 정식 종목명으로 변환
        if stock_name in self.aliases:
            stock_code = self.aliases[stock_name]
            return self._get_stock_name_by_code(stock_code)
        
        # 정확한 매칭
        if stock_name in self.stock_cache:
            return stock_name
        
        return None
    
    def map_to_stock_code(self, stock_name: str) -> Optional[str]:
        """종목명을 종목코드로 매핑"""
        normalized_name = self.normalize_stock_name(stock_name)
        if normalized_name and normalized_name in self.stock_cache:
            return self.stock_cache[normalized_name]['code']
        return None
    
    def get_stock_info(self, stock_code: str) -> Optional[Dict]:
        """종목코드로 종목 정보 조회"""
        stock_name = self._get_stock_name_by_code(stock_code)
        if stock_name:
            return self.stock_cache[stock_name]
        return None
    
    def update_stock_data(self):
        """종목 데이터 업데이트"""
        try:
            # 캐시 초기화
            self.stock_cache.clear()
            self.aliases.clear()
            
            # 데이터베이스에서 최신 데이터 로드
            self.load_stock_data()
            
            logger.info("종목 데이터 업데이트 완료")
            return True
        except Exception as e:
            logger.error(f"종목 데이터 업데이트 실패: {e}")
            return False
    
    def get_extraction_stats(self) -> Dict:
        """추출 시스템 통계"""
        return {
            'total_stocks': len(self.stock_cache),
            'total_aliases': len(self.aliases),
            'cache_size': len(self.stock_cache),
            'last_updated': datetime.now().isoformat()
        }

# 싱글톤 인스턴스
stock_extractor = StockExtractor() 