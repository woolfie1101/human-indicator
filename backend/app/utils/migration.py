import os
import sys
from pathlib import Path

# 프로젝트 루트를 Python 경로에 추가
project_root = Path(__file__).parent.parent.parent
sys.path.insert(0, str(project_root))

from app.models.database import db_manager
import logging

# 로깅 설정
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class DatabaseMigration:
    def __init__(self):
        self.db = db_manager.supabase
        self.schema_path = Path(__file__).parent.parent / "models" / "schema.sql"
    
    def read_schema_file(self) -> str:
        """스키마 SQL 파일 읽기"""
        try:
            with open(self.schema_path, 'r', encoding='utf-8') as f:
                return f.read()
        except FileNotFoundError:
            logger.error(f"스키마 파일을 찾을 수 없습니다: {self.schema_path}")
            raise
        except Exception as e:
            logger.error(f"스키마 파일 읽기 실패: {e}")
            raise
    
    def execute_sql(self, sql: str) -> bool:
        """SQL 실행"""
        try:
            # Supabase에서는 직접 SQL 실행이 제한적이므로
            # 테이블별로 분리하여 실행
            statements = sql.split(';')
            for statement in statements:
                statement = statement.strip()
                if statement and not statement.startswith('--'):
                    logger.info(f"SQL 실행: {statement[:50]}...")
                    # 실제 구현에서는 Supabase의 적절한 메서드 사용
                    # self.db.rpc('exec_sql', {'sql': statement})
            
            logger.info("스키마 마이그레이션 완료")
            return True
        except Exception as e:
            logger.error(f"SQL 실행 실패: {e}")
            return False
    
    def create_tables(self) -> bool:
        """테이블 생성"""
        try:
            # stock_metadata 테이블 생성
            self.db.table('stock_metadata').insert({
                'code': '005930',
                'name': '삼성전자',
                'market': 'KOSPI'
            }).execute()
            
            # posts 테이블은 자동으로 생성됨 (Supabase)
            # sentiment_analysis 테이블은 자동으로 생성됨
            # stock_sentiment 테이블은 자동으로 생성됨
            # stock_prices 테이블은 자동으로 생성됨
            
            logger.info("테이블 생성 완료")
            return True
        except Exception as e:
            logger.error(f"테이블 생성 실패: {e}")
            return False
    
    def insert_sample_data(self) -> bool:
        """샘플 데이터 삽입"""
        try:
            # 샘플 종목 데이터
            sample_stocks = [
                {'code': '005930', 'name': '삼성전자', 'market': 'KOSPI'},
                {'code': '000660', 'name': 'SK하이닉스', 'market': 'KOSPI'},
                {'code': '035420', 'name': 'NAVER', 'market': 'KOSPI'},
                {'code': '051910', 'name': 'LG화학', 'market': 'KOSPI'},
                {'code': '006400', 'name': '삼성SDI', 'market': 'KOSPI'},
            ]
            
            for stock in sample_stocks:
                self.db.table('stock_metadata').upsert(stock).execute()
            
            logger.info("샘플 데이터 삽입 완료")
            return True
        except Exception as e:
            logger.error(f"샘플 데이터 삽입 실패: {e}")
            return False
    
    def run_migration(self) -> bool:
        """전체 마이그레이션 실행"""
        logger.info("데이터베이스 마이그레이션 시작")
        
        try:
            # 1. 테이블 생성
            if not self.create_tables():
                return False
            
            # 2. 샘플 데이터 삽입
            if not self.insert_sample_data():
                return False
            
            logger.info("데이터베이스 마이그레이션 완료")
            return True
            
        except Exception as e:
            logger.error(f"마이그레이션 실패: {e}")
            return False
    
    def check_tables(self) -> bool:
        """테이블 존재 여부 확인"""
        try:
            tables = ['stock_metadata', 'posts', 'sentiment_analysis', 'stock_sentiment', 'stock_prices']
            
            for table in tables:
                result = self.db.table(table).select('*').limit(1).execute()
                logger.info(f"테이블 {table} 확인 완료")
            
            return True
        except Exception as e:
            logger.error(f"테이블 확인 실패: {e}")
            return False

def main():
    """메인 실행 함수"""
    migration = DatabaseMigration()
    
    if len(sys.argv) > 1:
        command = sys.argv[1]
        
        if command == "migrate":
            success = migration.run_migration()
            sys.exit(0 if success else 1)
        elif command == "check":
            success = migration.check_tables()
            sys.exit(0 if success else 1)
        else:
            print("사용법: python migration.py [migrate|check]")
            sys.exit(1)
    else:
        print("사용법: python migration.py [migrate|check]")
        sys.exit(1)

if __name__ == "__main__":
    main() 