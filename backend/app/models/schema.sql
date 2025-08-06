-- Human Sentiment Index Database Schema
-- 인간지표 데이터베이스 스키마

-- 1. 종목 메타데이터 테이블
CREATE TABLE IF NOT EXISTS stock_metadata (
    code VARCHAR(10) PRIMARY KEY,           -- 종목코드 (예: 005930)
    name VARCHAR(100) NOT NULL,             -- 종목명 (예: 삼성전자)
    market VARCHAR(20) NOT NULL,            -- 시장구분 (KOSPI, KOSDAQ)
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 2. 게시글 테이블
CREATE TABLE IF NOT EXISTS posts (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,                    -- 게시글 제목
    content TEXT NOT NULL,                  -- 게시글 본문
    url VARCHAR(500) NOT NULL,              -- 원본 게시글 URL
    author VARCHAR(100),                    -- 작성자 (익명일 수 있음)
    created_at TIMESTAMP DEFAULT NOW(),     -- 수집 시간
    post_created_at TIMESTAMP,              -- 원본 게시글 작성 시간
    comments_count INTEGER DEFAULT 0,       -- 댓글 수
    likes_count INTEGER DEFAULT 0,          -- 추천 수
    stock_code VARCHAR(10),                 -- 관련 종목코드
    source VARCHAR(50) DEFAULT 'dcinside',  -- 출처 (dcinside, etc.)
    FOREIGN KEY (stock_code) REFERENCES stock_metadata(code) ON DELETE SET NULL
);

-- 3. 감정 분석 결과 테이블
CREATE TABLE IF NOT EXISTS sentiment_analysis (
    id SERIAL PRIMARY KEY,
    post_id INTEGER NOT NULL,               -- 게시글 ID
    sentiment_label VARCHAR(20) NOT NULL,   -- 감정 라벨 (positive, negative, neutral)
    sentiment_score DECIMAL(3,2) NOT NULL,  -- 감정 점수 (-1.0 ~ 1.0)
    confidence_score DECIMAL(3,2),          -- 신뢰도 점수 (0.0 ~ 1.0)
    analyzed_at TIMESTAMP DEFAULT NOW(),    -- 분석 시간
    model_version VARCHAR(50),              -- 사용된 모델 버전
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

-- 4. 종목별 감정 기록 테이블 (일별 집계)
CREATE TABLE IF NOT EXISTS stock_sentiment (
    id SERIAL PRIMARY KEY,
    stock_code VARCHAR(10) NOT NULL,        -- 종목코드
    date DATE NOT NULL,                     -- 날짜
    avg_sentiment_score DECIMAL(3,2),       -- 평균 감정 점수
    positive_count INTEGER DEFAULT 0,       -- 긍정 게시글 수
    negative_count INTEGER DEFAULT 0,       -- 부정 게시글 수
    neutral_count INTEGER DEFAULT 0,        -- 중립 게시글 수
    total_posts_count INTEGER DEFAULT 0,    -- 총 게시글 수
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (stock_code) REFERENCES stock_metadata(code) ON DELETE CASCADE,
    UNIQUE(stock_code, date)
);

-- 5. 주가 데이터 테이블 (MVP 이후 사용)
CREATE TABLE IF NOT EXISTS stock_prices (
    id SERIAL PRIMARY KEY,
    stock_code VARCHAR(10) NOT NULL,        -- 종목코드
    date DATE NOT NULL,                     -- 날짜
    open_price DECIMAL(10,2),               -- 시가
    high_price DECIMAL(10,2),               -- 고가
    low_price DECIMAL(10,2),                -- 저가
    close_price DECIMAL(10,2),              -- 종가
    volume BIGINT,                          -- 거래량
    created_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (stock_code) REFERENCES stock_metadata(code) ON DELETE CASCADE,
    UNIQUE(stock_code, date)
);

-- 인덱스 생성
-- 게시글 테이블 인덱스
CREATE INDEX IF NOT EXISTS idx_posts_stock_code ON posts(stock_code);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at);
CREATE INDEX IF NOT EXISTS idx_posts_source ON posts(source);

-- 감정 분석 테이블 인덱스
CREATE INDEX IF NOT EXISTS idx_sentiment_post_id ON sentiment_analysis(post_id);
CREATE INDEX IF NOT EXISTS idx_sentiment_analyzed_at ON sentiment_analysis(analyzed_at);
CREATE INDEX IF NOT EXISTS idx_sentiment_label ON sentiment_analysis(sentiment_label);

-- 종목별 감정 테이블 인덱스
CREATE INDEX IF NOT EXISTS idx_stock_sentiment_stock_code ON stock_sentiment(stock_code);
CREATE INDEX IF NOT EXISTS idx_stock_sentiment_date ON stock_sentiment(date);
CREATE INDEX IF NOT EXISTS idx_stock_sentiment_stock_date ON stock_sentiment(stock_code, date);

-- 주가 데이터 테이블 인덱스
CREATE INDEX IF NOT EXISTS idx_stock_prices_stock_code ON stock_prices(stock_code);
CREATE INDEX IF NOT EXISTS idx_stock_prices_date ON stock_prices(date);
CREATE INDEX IF NOT EXISTS idx_stock_prices_stock_date ON stock_prices(stock_code, date);

-- 뷰 생성: 종목별 감정 요약 뷰
CREATE OR REPLACE VIEW stock_sentiment_summary AS
SELECT 
    sm.code,
    sm.name,
    sm.market,
    ss.date,
    ss.avg_sentiment_score,
    ss.positive_count,
    ss.negative_count,
    ss.neutral_count,
    ss.total_posts_count,
    CASE 
        WHEN ss.total_posts_count > 0 THEN 
            ROUND((ss.positive_count::DECIMAL / ss.total_posts_count) * 100, 2)
        ELSE 0 
    END as positive_ratio,
    CASE 
        WHEN ss.total_posts_count > 0 THEN 
            ROUND((ss.negative_count::DECIMAL / ss.total_posts_count) * 100, 2)
        ELSE 0 
    END as negative_ratio
FROM stock_metadata sm
LEFT JOIN stock_sentiment ss ON sm.code = ss.stock_code
ORDER BY sm.code, ss.date DESC; 