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

프레임워크나 빌드 도구 없이 정적 파일로 구성했습니다. `index.html`에서 CSS와 JavaScript 파일을 직접 불러옵니다.

## 2. 주요 기능 및 구현 방식

화면을 구성하는 HTML과 시각 표현을 담당하는 CSS, 상호작용을 처리하는 JavaScript를 역할별 파일로 분리했습니다. JavaScript는 이벤트를 받아 상태를 갱신하고, 렌더 함수가 상태에 맞춰 DOM을 업데이트하는 방식으로 동작합니다.

### 2.1 반응형 레이아웃과 내비게이션

| 기능 | 구현 방식 |
| --- | --- |
| 화면 크기별 배치 | 모바일 기본 스타일을 먼저 작성하고, CSS 미디어 쿼리의 768px·1024px 구간에서 메뉴와 그리드 배치를 확장합니다. Flexbox는 메뉴와 행 정렬에, Grid는 Hero·소개·프로젝트 등 다중 열 배치에 사용합니다. |
| 모바일 메뉴 | 메뉴 버튼 클릭 시 `state.menuOpen` 값을 반전하고 `renderMenu()`가 `is-open`, `aria-expanded`, `aria-label`을 함께 갱신합니다. 내비게이션 링크 선택 후에는 메뉴를 닫습니다. |
| 섹션 이동 | 메뉴와 주요 버튼은 `#about`, `#skills`처럼 문서 내 앵커를 가리킵니다. `scroll-behavior: smooth`로 이동을 부드럽게 처리합니다. |
| 스크롤 UI | 스크롤 이벤트에서 `state.scrollY`를 업데이트합니다. `renderScrollUI()`가 60px부터 헤더의 `is-scrolled` 클래스를 적용하고, 300px부터 맨 위로 버튼을 표시합니다. 스크롤 리스너에는 `passive: true`를 지정했습니다. |
| 접근성 | 건너뛰기 링크, 시맨틱 영역, 이미지별 대체 텍스트, 버튼의 상태·이름, 폼의 label과 오류 연결을 제공합니다. 키보드 포커스는 올리브색 외곽선으로 표시합니다. |

### 2.2 라이트·다크 테마

테마는 CSS 사용자 지정 속성으로 관리합니다. `html[data-theme="dark"]`가 설정되면 배경, 표면, 글자, 경계선, 강조색과 버튼 색이 함께 바뀝니다. JavaScript의 `state.theme`가 현재 테마를 보유하며, 테마 버튼 이벤트가 값을 바꾼 뒤 `renderTheme()`가 문서의 `data-theme`, 브라우저 주소창 테마 색, 버튼의 접근성 상태를 갱신합니다.

선택값은 `jihye-portfolio-theme` 키로 `localStorage`에 저장하고, 페이지 시작 시 저장된 `light` 또는 `dark` 값을 읽습니다. 저장소 접근이 제한된 환경에서는 기본 라이트 테마로 시작하며, 현재 페이지 안에서의 테마 전환은 계속 사용할 수 있습니다. 프로필에는 투명 배경 일러스트를 사용해 어두운 테마에서도 흰 사각형이 드러나지 않도록 했습니다.

### 2.3 GitHub 프로젝트 목록

`loadProjects()`가 GitHub REST API에 비동기 요청을 보내고, 결과에 따라 `projectsStatus`와 `projects` 상태를 갱신합니다.

```text
페이지 초기화 → loading → GitHub API 요청
                         ├─ 공개 저장소 있음 → success → 카드 표시
                         ├─ 공개 저장소 없음 → empty → 빈 상태 안내
                         └─ 요청 실패 → error → 오류 및 다시 불러오기 버튼
```

`fetch`와 `async/await`, `try/catch`로 요청과 예외를 처리합니다. 포크 저장소를 제외한 뒤 `created_at` 오름차순으로 정렬해 오래된 항목을 왼쪽부터 표시합니다. 카드에는 저장소 이름, 설명, 언어, 별 수, 생성 월과 GitHub 링크가 들어갑니다. API에서 받은 문자열은 카드 HTML에 넣기 전에 `escapeHTML()`로 이스케이프합니다. 오류 상태의 다시 불러오기 버튼은 프로젝트 상태 컨테이너에 등록한 클릭 이벤트로 처리합니다.

공개 API 요청이므로 네트워크 연결이 필요하며 GitHub의 비인증 요청 제한에 영향을 받을 수 있습니다. 요청이 제한되거나 실패하면 오류와 재시도 UI를 표시합니다.

### 2.4 Contact 입력 확인 폼

폼은 이름, 보내는 사람 이메일, 메시지 세 항목으로 구성됩니다. `input` 이벤트에서는 변경된 항목을 검사해 해당 오류 메시지와 `aria-invalid` 값을 갱신하고, `submit` 이벤트에서는 전체 항목을 다시 확인합니다. 검증에 실패하면 첫 번째 오류 필드에 포커스를 옮깁니다. 통과하면 폼을 초기화하고 확인 안내를 표시합니다.

이 폼은 과제 시연을 위한 클라이언트 측 데모입니다. 서버나 이메일 전송 서비스를 연결하지 않아 입력 내용은 실제로 전송되거나 저장되지 않습니다.

### 2.5 스크롤 등장 애니메이션

`initReveal()`이 `.reveal` 요소를 `IntersectionObserver`에 등록합니다. 요소가 화면에 들어오면 `is-visible` 클래스를 추가하고 관찰을 해제합니다. 관찰 기능이 없는 브라우저에서는 모든 항목을 즉시 보이도록 처리합니다. CSS의 `prefers-reduced-motion` 설정을 존중해 모션을 줄이도록 요청한 사용자에게 애니메이션과 스크롤 효과를 최소화합니다.

### 2.6 초기화와 상태 업데이트

`init()`에서 테마, 메뉴, 스크롤 UI와 현재 연도를 초기화한 뒤 버튼·폼·스크롤 이벤트를 연결합니다. 마지막으로 등장 효과와 GitHub 프로젝트 요청을 시작합니다. 상태를 변경하는 코드와 DOM을 갱신하는 `renderTheme()`, `renderMenu()`, `renderScrollUI()`, `renderProjects()`를 나눠 각 기능의 화면 갱신 흐름을 따라가기 쉽게 구성했습니다.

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
| HTML 문서 구성 | 시맨틱 요소, 제목 계층, 이미지 대체 텍스트, 본문 건너뛰기 링크 |
| CSS 레이아웃 | 사용자 지정 속성, Flexbox, Grid, 반응형 미디어 쿼리 |
| JavaScript 문법 | `const`, `let`, 함수, 배열 처리, 조건 분기, 이벤트 리스너 |
| 사용자 상호작용 | 모바일 메뉴, 테마 전환, 부드러운 이동, 맨 위로 버튼 |
| DOM 조작 | 테마·메뉴 상태, GitHub 프로젝트 카드, 폼 오류와 안내 표시 |
| 비동기 처리 | `fetch`, `async/await`, `try/catch`, 로딩·성공·빈 결과·오류 상태 |
| 폼 입력 확인 | 필수값과 이메일 형식 검사, 오류 메시지 및 포커스 처리 |
| 동적 효과 | `IntersectionObserver` 기반 섹션 등장 애니메이션 |

## 4. 실행 방법

1. 저장소를 내려받거나 복제합니다.
2. `index.html`을 브라우저에서 엽니다. 또는 편집기에서 Live Server를 실행합니다.
3. GitHub 프로젝트 목록을 보려면 인터넷에 연결되어 있어야 합니다.

Google Fonts를 불러오지 못하면 브라우저의 기본 산세리프 글꼴로 표시됩니다.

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
