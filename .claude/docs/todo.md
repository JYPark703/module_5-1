# TODO List

## Feature 1: 사용자 인증 (User Authentication)

### DB Tasks
- [ ] User 모델 생성
  - [ ] 사용자 테이블 스키마 정의 (id, username, email, password_hash, created_at)
  - [ ] SQLAlchemy 모델 작성
  - [ ] 비밀번호 해싱 유틸리티 함수 작성
- [ ] User CRUD 함수 작성
  - [ ] 사용자 생성 (create_user)
  - [ ] 이메일/username으로 사용자 조회 (get_user_by_email, get_user_by_username)
  - [ ] 사용자 인증 검증 (verify_password)

### BE Tasks
- [ ] 인증 관련 Pydantic 스키마 작성
  - [ ] UserCreate (회원가입 요청)
  - [ ] UserLogin (로그인 요청)
  - [ ] UserResponse (사용자 정보 응답)
  - [ ] Token (JWT 토큰 응답)
- [ ] JWT 토큰 생성/검증 유틸리티 작성
  - [ ] access_token 생성 함수
  - [ ] 토큰 검증 및 디코딩 함수
- [ ] 인증 API 엔드포인트 작성
  - [ ] POST /api/auth/register (회원가입)
  - [ ] POST /api/auth/login (로그인)
  - [ ] GET /api/auth/me (현재 사용자 정보 조회)
- [ ] 인증 미들웨어/의존성 작성
  - [ ] get_current_user 의존성 함수
  - [ ] 보호된 라우트에 인증 적용

### FE Tasks
- [ ] 회원가입 페이지 작성
  - [ ] /register 페이지 생성
  - [ ] 회원가입 폼 컴포넌트 (username, email, password)
  - [ ] 폼 유효성 검사
  - [ ] 회원가입 API 연동
- [ ] 로그인 페이지 작성
  - [ ] /login 페이지 생성
  - [ ] 로그인 폼 컴포넌트 (email, password)
  - [ ] 폼 유효성 검사
  - [ ] 로그인 API 연동
- [ ] 인증 상태 관리
  - [ ] 토큰 저장 (localStorage 또는 cookie)
  - [ ] 인증 Context/Provider 구현
  - [ ] 로그아웃 기능
- [ ] 보호된 라우트 구현
  - [ ] 인증이 필요한 페이지 접근 제어
  - [ ] 미인증 시 로그인 페이지로 리다이렉트

---

## Future Features (TBD)

추가 기능들은 로그인 기능 완성 후 작성 예정
