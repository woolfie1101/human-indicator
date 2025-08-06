# Human Sentiment Index (인간지표)

한국 주식 커뮤니티의 감정 분석을 통한 투자 지표 제공 플랫폼

## 🚀 빠른 시작

### 1. 프로젝트 구조
```
human-indicator/
├── backend/          # FastAPI 백엔드
├── frontend/         # Next.js 프론트엔드
├── .taskmaster/      # Taskmaster 설정
└── README.md
```

### 2. 백엔드 실행

#### 2.1 가상환경 생성 및 활성화
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # macOS/Linux
# 또는
venv\Scripts\activate     # Windows
```

#### 2.2 의존성 설치
```bash
pip install -r requirements.txt
```

#### 2.3 환경 변수 설정
1. `backend/env.example` 파일을 `backend/.env`로 복사:
```bash
cp backend/env.example backend/.env
```

2. `.env` 파일에서 실제 API 키 값들을 설정:
```env
# Supabase Configuration
SUPABASE_URL=https://ygfmjafazvtghusieqwk.supabase.co
SUPABASE_KEY=your_supabase_anon_key_here
DATABASE_URL=your_database_url_here

# OpenAI API Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Backend Configuration
BACKEND_HOST=0.0.0.0
BACKEND_PORT=8000

# Development Configuration
DEBUG=True
ENVIRONMENT=development
```

**⚠️ 중요**: `.env` 파일은 절대 Git에 커밋하지 마세요. 민감한 API 키가 포함되어 있습니다.

#### 2.4 백엔드 서버 실행
```bash
python3 -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

백엔드 서버가 http://localhost:8000 에서 실행됩니다.

### 3. 프론트엔드 실행

#### 3.1 의존성 설치
```bash
cd frontend
npm install
```

#### 3.2 프론트엔드 서버 실행
```bash
npm run dev
```

프론트엔드가 http://localhost:3001 에서 실행됩니다.

## 📊 주요 기능

### 대시보드
- 전체 게시글 통계
- 감정 분석 결과 시각화
- 종목별 감정 추이 차트
- 실시간 데이터 업데이트

### 종목 분석
- 종목별 상세 감정 분석
- 게시글 목록 및 상세 보기
- 감정 점수 및 신뢰도 표시

### 게시글 관리
- 게시글 목록 및 필터링
- 감정 분석 결과 표시
- 원본 링크 제공

## 🛠 기술 스택

### 백엔드
- **FastAPI**: Python 웹 프레임워크
- **PostgreSQL**: 데이터베이스 (Supabase)
- **OpenAI GPT**: 감정 분석
- **BeautifulSoup**: 웹 크롤링
- **Pydantic**: 데이터 검증

### 프론트엔드
- **Next.js 14**: React 프레임워크
- **TypeScript**: 타입 안전성
- **Tailwind CSS**: 스타일링
- **Chart.js**: 데이터 시각화
- **SWR**: 데이터 페칭

### 데이터베이스
- **Supabase**: PostgreSQL 클라우드 서비스
- **테이블 구조**:
  - `stock_metadata`: 종목 정보
  - `posts`: 게시글 데이터
  - `sentiment_analysis`: 감정 분석 결과
  - `stock_sentiment`: 종목별 감정 요약
  - `stock_prices`: 주가 데이터

## 🔧 개발 환경 설정

### 필수 요구사항
- Python 3.8+
- Node.js 18+
- npm 또는 yarn

### 권장 개발 도구
- VS Code 또는 Cursor
- Python 가상환경
- Git

## 📝 API 엔드포인트

### 대시보드
- `GET /api/dashboard/stats`: 대시보드 통계
- `GET /api/dashboard/sentiment-trend`: 감정 추이
- `GET /api/dashboard/sentiment-distribution`: 감정 분포

### 종목
- `GET /api/stocks`: 종목 목록
- `GET /api/stocks/{code}`: 종목 상세
- `GET /api/stocks/{code}/sentiment`: 종목 감정 분석
- `GET /api/stocks/{code}/posts`: 종목 관련 게시글

### 게시글
- `GET /api/posts`: 게시글 목록
- `GET /api/posts/{id}`: 게시글 상세

## 🚨 문제 해결

### 백엔드 실행 오류
1. **가상환경 활성화 확인**
   ```bash
   source venv/bin/activate
   which python  # 가상환경 경로 확인
   ```

2. **의존성 설치 확인**
   ```bash
   pip list  # 설치된 패키지 확인
   ```

3. **포트 충돌 해결**
   ```bash
   lsof -ti:8000 | xargs kill -9  # 포트 8000 사용 프로세스 종료
   ```

### 프론트엔드 실행 오류
1. **Node.js 버전 확인**
   ```bash
   node --version  # 18+ 권장
   ```

2. **의존성 재설치**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **포트 변경**
   ```bash
   npm run dev -- -p 3001  # 포트 3001로 실행
   ```

### 데이터베이스 연결 오류
1. **Supabase 연결 확인**
   - Supabase 프로젝트 상태 확인
   - API 키 유효성 검증

2. **환경 변수 확인**
   ```bash
   echo $SUPABASE_URL
   echo $SUPABASE_KEY
   ```

## 📈 데이터 구조

### 게시글 데이터
```json
{
  "id": 1,
  "title": "삼성전자 실적 발표 후 급등!",
  "content": "게시글 내용...",
  "url": "https://gall.dcinside.com/...",
  "author": "작성자",
  "stock_code": "005930",
  "sentiment_score": 0.85,
  "sentiment_label": "positive"
}
```

### 감정 분석 결과
```json
{
  "sentiment_label": "positive",
  "sentiment_score": 0.85,
  "confidence_score": 0.92,
  "model_version": "gpt-4"
}
```

## 🤝 기여하기

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

## 🔒 보안 및 민감 정보 관리

### Git에서 제외된 파일들
다음 파일들은 민감한 정보가 포함되어 있어 `.gitignore`에 추가되어 있습니다:

- `backend/venv/` - Python 가상환경
- `.cursor/mcp.json` - MCP 서버 설정 (API 키 포함)
- `backend/config.py` - 하드코딩된 API 키 제거됨
- `backend/.env` - 환경 변수 파일
- `backend/crawled_posts.json` - 크롤링된 데이터
- `backend/sentiment_test_results.json` - 테스트 결과

### 환경 변수 설정
프로젝트를 실행하기 전에 반드시 환경 변수를 설정해야 합니다:

1. `backend/env.example`을 `backend/.env`로 복사
2. `.env` 파일에서 실제 API 키 값들을 설정
3. 절대 `.env` 파일을 Git에 커밋하지 마세요

### API 키 관리
- OpenAI API 키
- Supabase API 키
- 데이터베이스 연결 정보

이러한 정보들은 환경 변수로 관리되며, 프로덕션 환경에서는 보안 키 관리 서비스를 사용하는 것을 권장합니다.

## 📞 지원

문제가 발생하거나 질문이 있으시면 이슈를 생성해주세요.

---

**Human Sentiment Index** - 투자 결정을 위한 커뮤니티 감정 분석 플랫폼 