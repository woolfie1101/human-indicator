from supabase import create_client, Client
from config import config
import logging

# 로깅 설정
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class DatabaseManager:
    def __init__(self):
        self.supabase: Client = None
        self._connect()
    
    def _connect(self):
        """Supabase 클라이언트 연결"""
        try:
            self.supabase = create_client(config.SUPABASE_URL, config.SUPABASE_KEY)
            logger.info("Supabase 클라이언트 연결 성공")
        except Exception as e:
            logger.error(f"Supabase 연결 실패: {e}")
            raise
    
    async def test_connection(self):
        """데이터베이스 연결 테스트"""
        try:
            # Supabase에서는 간단한 쿼리로 연결 테스트
            # 존재하지 않는 테이블에 대한 쿼리를 실행하여 연결 상태 확인
            result = self.supabase.table('test_connection').select('*').limit(1).execute()
            return True
        except Exception as e:
            # 404 에러는 정상 (테이블이 존재하지 않음)
            # 다른 에러는 연결 문제
            if "404" in str(e) or "does not exist" in str(e):
                logger.info("데이터베이스 연결 테스트 성공 (테이블이 존재하지 않음은 정상)")
                return True
            else:
                logger.error(f"데이터베이스 연결 테스트 실패: {e}")
                return False

# 전역 데이터베이스 매니저 인스턴스
db_manager = DatabaseManager() 