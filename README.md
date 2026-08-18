# Issue Brief

이슈 대응·성과 보고서 초안 생성기입니다. 키워드와 검색 조건을 입력하고, 기존 HWP/HWPX·문서 양식을 분석해 공공 보고서식 초안을 생성할 수 있습니다.

## 실행

```bash
pnpm install
pnpm dev
```

브라우저에서 `http://localhost:3000`을 엽니다.

## 주요 기능

- OpenAI Web Search와 Gemini Google Search Grounding 병렬 검색
- `.hwp`, `.hwpx`, `.docx`, `.pdf`, `.xlsx`, `.xls` 양식 분석
- `① → ◇ → ㅇ → ○ → * → -` 공공 보고서식 구조 반영
- 검색 출처 URL 정리·중복 제거·본문 인용 표시
- OpenAI·Gemini API 키의 브라우저 세션 저장

API 키는 화면에서 입력하며 `sessionStorage`에만 저장됩니다. 서버 로그나 저장소에 API 키를 기록하지 않습니다. 실제 운영 환경에서는 서버 측 키 관리 방식을 권장합니다.

## API Route Handler

- `POST /api/search`: OpenAI·Gemini 검색 호출 및 출처 정리
- `POST /api/template`: kordoc 기반 문서 양식 분석

## 빌드

```bash
npm run build
```
