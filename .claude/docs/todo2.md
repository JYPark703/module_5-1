# 프로젝트 타임라인 스케줄러 개발 TODO

## Feature 1: 프로젝트 관리 기능

### DB
- [ ] Project 테이블 생성 (id, name, color, description, created_at, updated_at)
- [ ] Project CRUD 함수 구현

### BE
- [ ] 프로젝트 생성 API 엔드포인트 (`POST /api/projects`)
- [ ] 프로젝트 목록 조회 API 엔드포인트 (`GET /api/projects`)
- [ ] 프로젝트 수정 API 엔드포인트 (`PUT /api/projects/{id}`)
- [ ] 프로젝트 삭제 API 엔드포인트 (`DELETE /api/projects/{id}`)
- [ ] Pydantic 스키마 정의 (ProjectCreate, ProjectUpdate, ProjectResponse)

### FE
- [ ] 프로젝트 목록 표시 컴포넌트 구현
- [ ] 프로젝트 생성 모달/폼 구현
- [ ] 프로젝트 수정/삭제 UI 구현
- [ ] 프로젝트별 색상 선택 컴포넌트

---

## Feature 2: 스케줄 관리 기능

### DB
- [ ] Schedule 테이블 생성 (id, project_id, title, date, start_time, end_time, status, progress, created_at, updated_at)
- [ ] Project-Schedule 관계 설정 (Foreign Key)
- [ ] Schedule CRUD 함수 구현

### BE
- [ ] 스케줄 생성 API 엔드포인트 (`POST /api/schedules`)
- [ ] 날짜별 스케줄 조회 API 엔드포인트 (`GET /api/schedules?date={date}`)
- [ ] 월별 스케줄 요약 조회 API 엔드포인트 (`GET /api/schedules/monthly?year={year}&month={month}`)
- [ ] 스케줄 수정 API 엔드포인트 (`PUT /api/schedules/{id}`)
- [ ] 스케줄 삭제 API 엔드포인트 (`DELETE /api/schedules/{id}`)
- [ ] 스케줄 진행률 업데이트 API 엔드포인트 (`PATCH /api/schedules/{id}/progress`)
- [ ] Pydantic 스키마 정의 (ScheduleCreate, ScheduleUpdate, ScheduleResponse)

### FE
- [ ] 스케줄 생성 폼 구현
- [ ] 스케줄 수정/삭제 UI 구현
- [ ] 진행률 조정 슬라이더/입력 컴포넌트
- [ ] 시간 선택 컴포넌트 (TimePicker)

---

## Feature 3: 달력 UI 구현

### FE
- [ ] 월간 달력 컴포넌트 구현 (Calendar)
- [ ] 달력 헤더 (년/월 네비게이션) 구현
- [ ] 날짜 셀 컴포넌트 구현
- [ ] 프로젝트별 색상으로 스케줄 표시
- [ ] 날짜별 스케줄 개수 요약 표시 (뱃지 또는 도트)
- [ ] 이전/다음 달 이동 버튼
- [ ] 오늘 날짜 하이라이트

---

## Feature 4: 사이드바 상세 정보 표시

### FE
- [ ] 사이드바 컴포넌트 구현 (Sidebar)
- [ ] 날짜 클릭 이벤트 처리 및 사이드바 토글
- [ ] 선택된 날짜의 스케줄 목록 표시
- [ ] 스케줄 타임라인 뷰 구현 (시간대별)
- [ ] 간트차트 형식 진행률 표시 (프로그레스바)
- [ ] 사이드바 닫기 버튼
- [ ] 반응형 디자인 (모바일에서 전체 화면 모달)

---

## Feature 5: 작업 체크리스트 기능

### DB
- [ ] Task 테이블 생성 (id, schedule_id, content, completed, order, created_at, updated_at)
- [ ] Schedule-Task 관계 설정 (Foreign Key)
- [ ] Task CRUD 함수 구현

### BE
- [ ] 작업 생성 API 엔드포인트 (`POST /api/schedules/{schedule_id}/tasks`)
- [ ] 작업 목록 조회 API 엔드포인트 (`GET /api/schedules/{schedule_id}/tasks`)
- [ ] 작업 완료/미완료 토글 API 엔드포인트 (`PATCH /api/tasks/{id}/toggle`)
- [ ] 작업 순서 변경 API 엔드포인트 (`PATCH /api/tasks/{id}/reorder`)
- [ ] 작업 삭제 API 엔드포인트 (`DELETE /api/tasks/{id}`)
- [ ] Pydantic 스키마 정의 (TaskCreate, TaskUpdate, TaskResponse)

### FE
- [ ] 체크리스트 컴포넌트 구현
- [ ] 작업 추가 입력 필드
- [ ] 체크박스 토글 기능
- [ ] 드래그 앤 드롭으로 순서 변경 (선택 사항)
- [ ] 작업 삭제 버튼

---

## Feature 6: 일일 기록 기능 (글, 그림, 표)

### DB
- [ ] DailyNote 테이블 생성 (id, date, content, created_at, updated_at)
- [ ] Attachment 테이블 생성 (id, daily_note_id, file_name, file_path, file_type, uploaded_at)
- [ ] DailyNote-Attachment 관계 설정
- [ ] DailyNote 및 Attachment CRUD 함수 구현

### BE
- [ ] 일일 기록 생성/수정 API 엔드포인트 (`POST/PUT /api/daily-notes`)
- [ ] 날짜별 일일 기록 조회 API 엔드포인트 (`GET /api/daily-notes?date={date}`)
- [ ] 이미지 업로드 API 엔드포인트 (`POST /api/daily-notes/{id}/attachments`)
- [ ] 첨부파일 삭제 API 엔드포인트 (`DELETE /api/attachments/{id}`)
- [ ] Pydantic 스키마 정의 (DailyNoteCreate, DailyNoteUpdate, DailyNoteResponse, AttachmentResponse)
- [ ] 파일 업로드 처리 및 저장 로직

### FE
- [ ] 마크다운 에디터 컴포넌트 구현 (또는 라이브러리 통합)
- [ ] 이미지 업로드 컴포넌트 (드래그 앤 드롭 지원)
- [ ] 이미지 미리보기 갤러리
- [ ] 표 작성 UI (마크다운 테이블 또는 별도 에디터)
- [ ] 저장/수정/삭제 버튼

---

## Feature 7: 통계 및 시각화

### BE
- [ ] 프로젝트별 작업 통계 API 엔드포인트 (`GET /api/projects/{id}/stats`)
- [ ] 월간 프로젝트 분포 API 엔드포인트 (`GET /api/stats/monthly-distribution?year={year}&month={month}`)

### FE
- [ ] 프로젝트별 작업 시간 파이차트 (Chart.js 또는 Recharts)
- [ ] 주간/월간 진행률 추이 그래프
- [ ] 통계 대시보드 페이지 (선택 사항)

---

## Feature 8: 한국어 지원 및 UI/UX

### FE
- [ ] 모든 UI 텍스트 한국어로 작성
- [ ] 날짜 포맷 한국어 설정 (예: 2024년 1월 1일)
- [ ] 요일 한국어 표시 (월, 화, 수, 목, 금, 토, 일)
- [ ] Toast 메시지 한국어 처리
- [ ] 에러 메시지 한국어 처리
- [ ] 다크모드 지원 (선택 사항)

---

## 추가 기능 (선택 사항)

### DB
- [ ] User 테이블 생성 (다중 사용자 지원 시)
- [ ] 프로젝트 공유 기능 관련 테이블

### BE
- [ ] 검색 기능 API (`GET /api/schedules/search?q={query}`)
- [ ] 필터링 기능 API (프로젝트별, 상태별)
- [ ] 데이터 내보내기 API (CSV, JSON)

### FE
- [ ] 검색 기능 UI
- [ ] 필터 드롭다운
- [ ] 단축키 지원 (예: 'N'키로 새 스케줄 생성)
- [ ] 드래그로 스케줄 이동/복사
- [ ] 주간 뷰 / 일간 뷰 추가
