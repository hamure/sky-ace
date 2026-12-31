# 스카이 에이스 웹판

## 필요한 파일만 읽기

| 작업 | 원본 |
| --- | --- |
| 마크업, 화면별 CSS, 스크립트 순서 | src/page |
| 메뉴, 출격, 게임 루프, 설정, 랭킹, 키·터치 입력 | src/ui |
| 사수, 지상 탑승, 아이템 | src/ground |
| 플레이어, 적기, 지상 적, 탄환과 잔해 | src/entities |
| 날씨, 적 생성, 하늘, HUD, 효과음 | src/systems |
| 기체 그림, 보스와 기체 제원 | src/sprites |
| 진행, 보스전, 대전, 통신 등 나머지 기능 | js/progress.js, boss.js, vs.js, net.js 등 |
| 빌드 순서, 조립, 단일 HTML, 회귀 검사 | src/parts.json, tools/parts.cjs, build.cjs, browser.cjs |

## 빌드와 호환성

Node 22에서 저장소 루트를 기준으로 실행한다.

1. node tools/parts.cjs 로 36개 조각을 index.html 및 js의 ui, ground, systems, sprites, entities로 조립한다. 기존 웹 주소와 Android 치환 지점을 유지한다. 출력물도 함께 커밋한다.
2. node tools/parts.cjs --check 로 누락, 중복, 문법, 출력 차이를 확인한다. 첫 분리 시 6개 출력이 기존 바이트와 일치했다.
3. npm ci --prefix app --ignore-scripts 후 node tools/build.cjs 로 dist/SkyAce.html을 만든다. 앱 잠금 파일의 Fabric과 Matter를 포함한다. 온라인 대전은 네트워크가 필요하고 오프라인은 시스템 글꼴을 사용한다.
4. node app/build-www.mjs 는 앱용 변환만 검증한다. 웹판은 20개 스크립트를 원래 순서대로 실행한다. 기존 Android 워크플로는 main의 웹 출력물에도 반응하므로 병합 시 변경 경로를 확인한다.
5. .github/workflows/web-games.yml 에서 Playwright와 Chromium 설치 후 node tools/browser.cjs 를 실행한다. 가상 출처에서 기존 최고점·누적 점수·횟수·난이도 읽기, 출격, 일시정지, 저장 후 재실행을 확인한다. 실기기, 서명 빌드, 인터넷 두 기기 대전은 별도 검증한다.

저장소는 브라우저 출처별로 분리된다. skyace_best, skyace_settings, skyace_prog, skyace_keys, skyace_two, skyace_records 등 기존 키와 형식을 유지한다. 사용자의 브라우저 저장 데이터는 Git 백업에 들어 있지 않다.

기준 커밋 0827ab5, 백업 backup/pre-arcade-modules-20261231.
