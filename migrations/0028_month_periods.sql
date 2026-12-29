-- 한 달 나누기 B. 달마다 기간 직접 정하기 (2026-12-27, 회원 요청: 주 단위로 끊어 달마다 시작일이 다름)
-- 방식은 settings 'month_mode' ('day' = A. 매달 같은 날 시작(기본) / 'custom' = B). 덧붙이기만 — 기존 가계부는 그대로 A
-- 여기엔 B에서 직접 정한 달의 '시작 날짜'만 적는다. 그 달 끝 = 다음 달 시작 전날, 줄이 없는 달은 1일부터
-- 시작 날짜는 그 달 1일 ±15일 안 (서버가 검사, 화면도 같은 규칙)
CREATE TABLE IF NOT EXISTS month_periods (
  month TEXT PRIMARY KEY CHECK (length(month) = 7),            -- 가계부 달 이름 '2026-12'
  start_date TEXT NOT NULL CHECK (length(start_date) = 10),    -- 그 달 첫날 '2026-11-30'
  updated_at INTEGER NOT NULL,                                 -- 바꾼 때 (ms)
  updated_by TEXT NOT NULL DEFAULT ''                          -- 바꾼 가족 이름
);
