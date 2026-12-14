# 이지혜 포트폴리오 — 코디세이 본과정 미션 1

코디세이 본과정 미션 1에서 구현한 개인 포트폴리오입니다. 순수 HTML, CSS, JavaScript로 메뉴, 테마, 폼 검증, 스크롤 UI, GitHub API 연동을 구현했습니다.

| 항목 | 내용 |
| --- | --- |
| 라이브 페이지 | [이지혜 포트폴리오](https://jjerygirl-tech.github.io/codyssey-M1/) |
| GitHub 저장소 | [jjerygirl-tech/codyssey-M1](https://github.com/jjerygirl-tech/codyssey-M1) |
| 제작 목적 | 코디세이 본과정 미션 1 — 나를 소개하는 웹페이지 |

## 목차

1. [개발 환경과 기술](#1-개발-환경과-기술)
2. [주요 기능 및 구현 방식](#2-주요-기능-및-구현-방식)
   1. [반응형 레이아웃과 내비게이션](#21-반응형-레이아웃과-내비게이션)
   2. [라이트·다크 테마](#22-라이트다크-테마)
   3. [GitHub 프로젝트 목록](#23-github-프로젝트-목록)
   4. [Contact 입력 확인 폼](#24-contact-입력-확인-폼)
   5. [스크롤 등장 애니메이션](#25-스크롤-등장-애니메이션)
   6. [초기화와 상태 업데이트](#26-초기화와-상태-업데이트)
3. [미션 요구사항 반영](#3-미션-요구사항-반영)
4. [실행 방법](#4-실행-방법)
5. [폴더 구조](#5-폴더-구조)
6. [화면 미리보기](#6-화면-미리보기)

## 1. 개발 환경과 기술

| 구분 | 사용 기술 |
| --- | --- |
| 구조 | HTML5 시맨틱 요소 |
| 스타일 | CSS3, 사용자 지정 속성, Flexbox, Grid, 미디어 쿼리 |
| 동작 | 바닐라 JavaScript, DOM API, Fetch API |
| 외부 데이터 | GitHub REST API 공개 저장소 조회 |
| 저장 | `localStorage`에 화면 테마 저장 |
| 배포 | GitHub Pages |

- **정적 웹사이트:** 프레임워크와 빌드 도구 없이 구성
- **파일 연결:** `index.html`에서 CSS와 JavaScript를 불러옴

## 2. 주요 기능 및 구현 방식

구현은 다음 흐름을 중심으로 구성했습니다.

- **HTML:** 화면의 의미와 구조
- **CSS:** 레이아웃과 상태별 표현
- **JavaScript:** 이벤트 처리와 상태 변경
- **렌더 함수:** 변경된 상태를 DOM에 반영

### 2.1 반응형 레이아웃과 내비게이션

- **반응형 배치**
  - 모바일 스타일을 기본으로 작성
  - `768px`, `1024px` 미디어 쿼리에서 레이아웃 확장
  - 메뉴와 한 방향 정렬에는 **Flexbox**, 카드·다중 열 배치에는 **Grid** 사용
- **모바일 메뉴**
  - 버튼 클릭으로 `state.menuOpen` 변경
  - `renderMenu()`가 `is-open`, `aria-expanded`, `aria-label` 갱신
  - 메뉴 링크 선택 시 메뉴 닫기
- **섹션 이동**
  - `#about`, `#skills` 등의 앵커 링크 사용
  - CSS `scroll-behavior: smooth`로 부드럽게 이동
- **스크롤 UI**
  - 스크롤 이벤트에서 `state.scrollY` 갱신
  - `60px`부터 헤더 배경 변경
  - `300px`부터 맨 위로 버튼 표시
  - 스크롤 이벤트에 `passive: true` 적용
- **접근성**
  - 본문 건너뛰기 링크, 시맨틱 요소, 이미지 `alt` 제공
  - 메뉴와 테마 버튼에 상태와 접근성 이름 지정
  - 폼 `label`과 오류 메시지 연결, 키보드 포커스 표시

### 2.2 라이트·다크 테마

- **색상 관리:** CSS 사용자 지정 속성을 라이트·다크 테마별로 정의
- **전환:** 테마 버튼이 `state.theme`을 바꾸고 `renderTheme()`가 화면을 갱신
- **갱신 항목:** 문서의 `data-theme`, 주소창 테마 색, 버튼 접근성 상태
- **설정 저장:** `jihye-portfolio-theme` 키로 `localStorage`에 저장하고 다음 방문에 복원
- **저장소 접근 제한:** 기본 라이트 테마로 시작하되 현재 페이지의 전환은 가능
- **프로필 이미지:** 투명 배경으로 다크 테마에서도 흰 사각형이 생기지 않게 처리

### 2.3 GitHub 프로젝트 목록

- `loadProjects()`가 **GitHub REST API**에 비동기 요청
- 응답 결과에 따라 `projectsStatus`와 `projects` 상태 갱신

```text
페이지 초기화 → loading → GitHub API 요청
                         ├─ 공개 저장소 있음 → success → 카드 표시
                         ├─ 공개 저장소 없음 → empty → 빈 상태 안내
                         └─ 요청 실패 → error → 오류 및 다시 불러오기 버튼
```

- **요청:** `fetch`, `async/await`, `try/catch`로 GitHub API 호출과 오류 처리
- **정렬:** 포크 저장소를 제외하고 `created_at` 오름차순으로 표시
- **카드 정보:** 저장소 이름, 설명, 언어, 별 수, 생성 월, GitHub 링크
- **문자열 처리:** `escapeHTML()`로 API 문자열을 이스케이프
- **재시도:** 상태 컨테이너의 클릭 이벤트로 다시 불러오기 처리
- **주의:** 인터넷 연결과 GitHub 비인증 요청 제한의 영향을 받으며, 실패 시 오류·재시도 UI 표시

### 2.4 Contact 입력 확인 폼

- **입력 항목:** 이름, 보내는 사람 이메일, 메시지
- **입력 중 검사:** `input` 이벤트에서 필드별 오류와 `aria-invalid` 갱신
- **제출 검사:** `submit` 이벤트에서 필수값과 이메일 형식 확인
- **오류 처리:** 첫 번째 오류 필드로 포커스 이동
- **성공 처리:** 입력 초기화 후 확인 안내 표시
- **전송 여부:** 데모 폼이며 실제 전송이나 저장은 하지 않음

### 2.5 스크롤 등장 애니메이션

- `initReveal()`이 `.reveal` 요소를 **IntersectionObserver**에 등록
- 요소가 화면에 들어오면 `is-visible`을 추가하고 관찰 해제
- Observer 미지원 환경에서는 모든 요소를 바로 표시
- `prefers-reduced-motion` 설정에서 애니메이션과 스크롤 효과 최소화

### 2.6 초기화와 상태 업데이트

- `init()`에서 테마, 메뉴, 스크롤 UI, 현재 연도 초기화
- 버튼·폼·스크롤 이벤트 연결
- 등장 효과 등록 및 GitHub 프로젝트 요청 시작

주요 기능의 이벤트와 상태, 화면 갱신 흐름은 다음과 같습니다.

| 기능 | 이벤트·입력 | 변경 상태 | DOM 업데이트 |
| --- | --- | --- | --- |
| 테마 | 테마 버튼 `click` | `state.theme` | `renderTheme()`가 테마 속성, 버튼 상태와 저장값 갱신 |
| 모바일 메뉴 | 메뉴 버튼·링크 `click` | `state.menuOpen` | `renderMenu()`가 메뉴 클래스와 접근성 속성 갱신 |
| 스크롤 UI | 창 `scroll` | `state.scrollY` | `renderScrollUI()`가 헤더와 맨 위로 버튼 갱신 |
| 프로젝트 목록 | GitHub 응답·오류 | `projectsStatus`, `projects` | `renderProjects()`가 로딩·카드·빈 결과·오류 화면 표시 |
| 문의 폼 | 필드 `input`, 폼 `submit` | `state.formErrors` | `renderFormErrors()`가 오류 문구와 필드 상태 갱신 |
| 등장 효과 | 요소가 뷰포트에 진입 | 요소의 표시 클래스 | `IntersectionObserver`가 `is-visible` 클래스 적용 |

## 3. 미션 요구사항 반영

| 항목 | 적용 내용 |
| --- | --- |
| **HTML 구조** | 시맨틱 요소, 제목 계층, 이미지 대체 텍스트, 본문 건너뛰기 링크 |
| **CSS** | 사용자 지정 속성, Flexbox, Grid, 반응형 미디어 쿼리 |
| **JavaScript** | `const`, `let`, 이벤트 리스너, DOM 조작, 배열 메서드 |
| **인터랙션** | 메뉴·테마 전환, 부드러운 이동, 스크롤 UI와 등장 효과 |
| **데이터·폼** | GitHub API 비동기 처리, 상태별 화면, 입력값 검증 |
| **핵심 흐름** | 이벤트 → 상태 변경 → DOM 업데이트 |

## 4. 실행 방법

- 저장소를 내려받거나 복제합니다.
- `index.html`을 브라우저에서 열거나 Live Server로 실행합니다.
- GitHub 프로젝트 목록을 불러오려면 인터넷 연결이 필요합니다.

- Google Fonts를 불러오지 못하면 기본 산세리프 글꼴을 사용합니다.

## 5. 폴더 구조

```text
codyssey-M1/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── images/
│   ├── boardgame-ink.png
│   ├── guitar-ink.png
│   ├── profile-original.png
│   └── profile-transparent.png
├── docs/
│   └── screenshots/
│       ├── desktop-dark.png
│       ├── desktop-light.png
│       ├── mobile-light.png
│       └── projects-order.png
└── README.md
```

## 6. 화면 미리보기

### 6.1 데스크톱 — 라이트 테마 · 필수 과제

![데스크톱 라이트 테마](docs/screenshots/desktop-light.png)

### 6.2 모바일 — 햄버거 메뉴 · 필수 과제

![모바일 화면과 햄버거 메뉴 버튼](docs/screenshots/mobile-light.png)

### 6.3 데스크톱 — 다크 테마 · 필수 과제

![데스크톱 다크 테마](docs/screenshots/desktop-dark.png)

### 6.4 GitHub 프로젝트 목록 — 생성일 순서 · 필수 과제

![프로젝트 카드가 생성일 순서로 표시된 화면](docs/screenshots/projects-order.png)
