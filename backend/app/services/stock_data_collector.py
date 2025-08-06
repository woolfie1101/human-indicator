import requests
import pandas as pd
import logging
from typing import List, Dict, Optional
from datetime import datetime
import time

from app.models.database import db_manager

logger = logging.getLogger(__name__)

class StockDataCollector:
    def __init__(self):
        self.db = db_manager.supabase
        self.krx_url = "http://data.krx.co.kr/comm/bldAttendant/getJsonData.cmd"
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
    
    def collect_kospi_stocks(self) -> List[Dict]:
        """KOSPI 종목 데이터 수집"""
        try:
            params = {
                'bld': 'dbms/MDC/STAT/standard/MDCSTAT01501',
                'mktId': 'STK',  # KOSPI
                'share': '1',
                'money': '1',
                'csvxls_isNo': 'false'
            }
            
            response = requests.post(self.krx_url, data=params, headers=self.headers)
            response.raise_for_status()
            
            data = response.json()
            if 'OutBlock_1' not in data:
                logger.error("KOSPI 데이터 형식 오류")
                return []
            
            stocks = []
            for item in data['OutBlock_1']:
                stock = {
                    'stock_code': item.get('ISU_CD', '').strip(),
                    'stock_name': item.get('ISU_NM', '').strip(),
                    'market': 'KOSPI',
                    'sector': item.get('IDX_NM', '').strip(),
                    'market_cap': self._parse_market_cap(item.get('TDD_CLSPRC', '0')),
                    'listed_date': item.get('LIST_DD', ''),
                    'created_at': datetime.now().isoformat()
                }
                stocks.append(stock)
            
            logger.info(f"KOSPI 종목 수집 완료: {len(stocks)}개")
            return stocks
            
        except Exception as e:
            logger.error(f"KOSPI 종목 수집 실패: {e}")
            return []
    
    def collect_kosdaq_stocks(self) -> List[Dict]:
        """KOSDAQ 종목 데이터 수집"""
        try:
            params = {
                'bld': 'dbms/MDC/STAT/standard/MDCSTAT01501',
                'mktId': 'KSQ',  # KOSDAQ
                'share': '1',
                'money': '1',
                'csvxls_isNo': 'false'
            }
            
            response = requests.post(self.krx_url, data=params, headers=self.headers)
            response.raise_for_status()
            
            data = response.json()
            if 'OutBlock_1' not in data:
                logger.error("KOSDAQ 데이터 형식 오류")
                return []
            
            stocks = []
            for item in data['OutBlock_1']:
                stock = {
                    'stock_code': item.get('ISU_CD', '').strip(),
                    'stock_name': item.get('ISU_NM', '').strip(),
                    'market': 'KOSDAQ',
                    'sector': item.get('IDX_NM', '').strip(),
                    'market_cap': self._parse_market_cap(item.get('TDD_CLSPRC', '0')),
                    'listed_date': item.get('LIST_DD', ''),
                    'created_at': datetime.now().isoformat()
                }
                stocks.append(stock)
            
            logger.info(f"KOSDAQ 종목 수집 완료: {len(stocks)}개")
            return stocks
            
        except Exception as e:
            logger.error(f"KOSDAQ 종목 수집 실패: {e}")
            return []
    
    def collect_all_stocks(self) -> List[Dict]:
        """전체 종목 데이터 수집"""
        all_stocks = []
        
        # KOSPI 수집
        kospi_stocks = self.collect_kospi_stocks()
        all_stocks.extend(kospi_stocks)
        
        # 요청 간격 조절
        time.sleep(1)
        
        # KOSDAQ 수집
        kosdaq_stocks = self.collect_kosdaq_stocks()
        all_stocks.extend(kosdaq_stocks)
        
        logger.info(f"전체 종목 수집 완료: {len(all_stocks)}개")
        return all_stocks
    
    def _parse_market_cap(self, price_str: str) -> Optional[float]:
        """시가총액 파싱"""
        try:
            if price_str and price_str.strip():
                return float(price_str.replace(',', ''))
            return None
        except:
            return None
    
    def save_stocks_to_db(self, stocks: List[Dict]) -> bool:
        """종목 데이터를 데이터베이스에 저장"""
        try:
            if not stocks:
                logger.warning("저장할 종목 데이터가 없습니다.")
                return False
            
            # 기존 데이터 삭제 (전체 교체)
            self.db.table('stock_metadata').delete().neq('id', 0).execute()
            
            # 새 데이터 삽입
            for stock in stocks:
                self.db.table('stock_metadata').insert(stock).execute()
            
            logger.info(f"종목 데이터 저장 완료: {len(stocks)}개")
            return True
            
        except Exception as e:
            logger.error(f"종목 데이터 저장 실패: {e}")
            return False
    
    def update_stock_data(self) -> bool:
        """종목 데이터 업데이트"""
        try:
            logger.info("종목 데이터 업데이트 시작")
            
            # 전체 종목 수집
            stocks = self.collect_all_stocks()
            
            if not stocks:
                logger.error("수집된 종목 데이터가 없습니다.")
                return False
            
            # 데이터베이스에 저장
            success = self.save_stocks_to_db(stocks)
            
            if success:
                logger.info("종목 데이터 업데이트 완료")
            else:
                logger.error("종목 데이터 저장 실패")
            
            return success
            
        except Exception as e:
            logger.error(f"종목 데이터 업데이트 실패: {e}")
            return False
    
    def get_stock_count(self) -> Dict:
        """종목 수 통계"""
        try:
            kospi_result = self.db.table('stock_metadata').select('id', count='exact').eq('market', 'KOSPI').execute()
            kosdaq_result = self.db.table('stock_metadata').select('id', count='exact').eq('market', 'KOSDAQ').execute()
            
            return {
                'kospi_count': kospi_result.count or 0,
                'kosdaq_count': kosdaq_result.count or 0,
                'total_count': (kospi_result.count or 0) + (kosdaq_result.count or 0),
                'last_updated': datetime.now().isoformat()
            }
        except Exception as e:
            logger.error(f"종목 수 조회 실패: {e}")
            return {
                'kospi_count': 0,
                'kosdaq_count': 0,
                'total_count': 0,
                'last_updated': datetime.now().isoformat()
            }

# 싱글톤 인스턴스
stock_data_collector = StockDataCollector() 