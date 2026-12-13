# 이지혜 포트폴리오 — 코디세이 본과정 미션 1

코디세이에서 여러 코딩 분야를 배우며 프로젝트로 익혀 가는 과정을 소개하는 반응형 개인 웹페이지입니다.

## 실행

`index.html`을 브라우저에서 열면 됩니다. 프레임워크와 빌드 도구 없이 HTML, CSS, JavaScript로 구성했습니다. GitHub API 호출은 인터넷 연결이 필요합니다.

## 구성

- `index.html`: 소개, 학습 분야, GitHub 프로젝트, 연락 폼
- `css/style.css`: 반응형 레이아웃, 흑백 테마, 올리브 강조색, 다크 모드
- `js/main.js`: 메뉴·테마·스크롤·프로젝트·폼·등장 애니메이션 동작
- `images/`: 프로필 및 취미 일러스트
- `docs/screenshots/`: 과제 제출용 화면 캡처

밝은 테마는 흰 배경이며, 프로필 그림은 투명 배경 파일을 사용해 다크 모드에서도 흰 사각형이 생기지 않습니다. 원본 프로필 복사본은 `images/profile-original.png`에 보관했습니다. 프로젝트 카드는 회색 라운드 박스로 표시하고 생성일 오름차순으로 배치합니다.

## 동작 흐름

화면의 이벤트가 발생하면 `state`의 값을 갱신하고 해당 렌더 함수를 호출합니다. 예를 들어 테마 버튼 클릭은 `state.theme`을 바꾸고 `renderTheme()`이 화면 속성과 `localStorage`를 갱신합니다. 메뉴와 스크롤 UI도 같은 방식으로 상태와 화면을 연결합니다.

프로젝트 영역은 GitHub 공개 저장소 API를 비동기로 요청합니다. 로딩, 성공, 비어 있음, 오류 상태를 구분하고 마지막 상태에서 다시 불러올 수 있습니다. 공개 저장소는 생성일이 오래된 순서대로 배치합니다. 브라우저 또는 네트워크 환경에 따라 API 호출이 제한될 수 있습니다.

연락 폼은 이름, 보내는 사람 이메일, 메시지 입력을 검증하고 완료 안내를 보여주는 데모입니다. 메시지는 실제로 전송되지 않습니다.

## 구현 항목

- 시맨틱 HTML과 건너뛰기 링크
- 모바일 퍼스트 레이아웃과 768px·1024px 반응형 구간
- 모바일 메뉴와 부드러운 앵커 이동
- 스크롤 60px부터 헤더 배경 변경, 300px부터 맨 위로 버튼 표시
- 라이트·다크 모드와 `localStorage` 저장
- IntersectionObserver threshold 0.2 섹션 등장 효과와 모션 감소 설정 대응
- GitHub 프로젝트를 생성일이 오래된 순서대로 표시
- 필수 입력과 이메일 형식 검증

## GitHub Pages 배포

GitHub Pages 공개 주소: `https://jjerygirl-tech.github.io/codyssey-M1/`

## 화면 캡처

데스크톱 화면, 모바일 메뉴 버튼, 다크 모드와 생성일 순으로 표시되는 프로젝트 카드를 캡처했습니다.

![데스크톱 라이트 모드](docs/screenshots/desktop-light.png)

![모바일 메뉴](docs/screenshots/mobile-light.png)

![데스크톱 다크 모드](docs/screenshots/desktop-dark.png)

![프로젝트 카드 생성일 순서](docs/screenshots/projects-order.png)
