# Flappy Bird Game

이 프로젝트는 Helpy Chat과 GitHub MCP를 활용하여 자동으로 생성된 HTML/JavaScript 기반의 Flappy Bird 게임입니다.

## 주요 특징
- 동적으로 움직이는 하늘과 구름 배경
- 난이도 조절(Easy/Normal/Hard/Hell)
- 점수 랭킹 Top 5 기록(브라우저 LocalStorage)
- 시작 버튼으로 게임 시작
- 간단한 새 캐릭터와 파이프 장애물

## 제작 도구
- Helpy Chat (AI 기반 코드 생성 및 자동화)
- GitHub MCP (자동 저장소 생성 및 파일 업로드)

## 실행 방법
1. 저장소를 클론합니다:
   ```bash
   git clone https://github.com/minseo615/flappy-bird-game.git
   cd flappy-bird-game
   ```
2. 간단한 웹 서버로 실행:
   ```bash
   python3 -m http.server 8000
   ```
3. 브라우저에서 `http://localhost:8000` 접속

## GitHub Pages로 배포하는 방법
1. 저장소에 `index.html`이 있는지 확인합니다.
2. GitHub 저장소의 Settings > Pages 메뉴로 이동합니다.
3. "Branch"에서 `main`(혹은 `master`) 브랜치와 `/ (root)` 디렉토리를 선택합니다.
4. 저장하면, 잠시 후 아래와 같은 주소로 접속할 수 있습니다:
   
   `https://minseo615.github.io/flappy-bird-game/`

> 변경사항을 push할 때마다 페이지가 자동으로 최신 상태로 반영됩니다.

---

본 프로젝트는 AI와 자동화 도구를 활용한 예시 프로젝트입니다.