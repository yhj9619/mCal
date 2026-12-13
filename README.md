# mCal (메산기 - 메이플스토리 통합 계산기)

메산기(mCal)는 메이플스토리의 복잡한 재화 가치를 직접 입력한 현재 시세에 맞춰 정확하게 계산해 주는 웹 기반 통합 계산기입니다. [Jekyll](https://jekyllrb.com/)을 활용한 정적 사이트로 구축되어 있어 빠르고 안정적인 서비스를 제공합니다.

## ✨ 주요 기능

*   **다양한 계산기 지원**: 보상 분배, 주간 보스 시급, 큐브/아이템 현실 가치, 메소가치 비교 등 10종 이상의 전문 계산 기능 제공.
*   **데이터 유지**: `localStorage`를 활용하여 페이지를 이동하거나 새로고침해도 입력한 시세와 설정값이 유지됩니다.
*   **강력한 메뉴 검색**: '엠작', '주보', '주흔' 등 게임 내 약어를 포함한 키워드 검색으로 필요한 기능을 빠르게 찾을 수 있습니다.
*   **다크모드 지원**: 사용자의 눈 피로도 감소를 위한 시스템 및 수동 테마 전환 기능을 제공합니다.
*   **결과 이미지 공유**: `html2canvas`를 통해 계산 결과를 깔끔한 이미지로 캡처하여 클립보드 복사 및 즉시 공유가 가능합니다.
*   **한글 단위 도우미**: '억/만' 단위를 즉시 표시하여 큰 숫자 입력 시 발생할 수 있는 실수를 방지합니다.
*   **가이드 시스템**: 메이플스토리 이용에 도움이 되는 팁과 정보성 포스트를 제공합니다.

## 🚀 개발 환경 설정

본 프로젝트는 Ruby 기반의 Jekyll을 사용하여 관리됩니다.

### 1. 필수 소프트웨어 설치
*   **Ruby 3.3 + Devkit**: [RubyInstaller](https://rubyinstaller.org/downloads/)에서 **Ruby+Devkit 3.3.x (x64)** 를 설치합니다.
    *   GitHub Pages가 Ruby 3.3 계열로 빌드하므로 로컬도 3.3에 맞춥니다. Ruby 3.4/4.0에서는 일부 gem(nokogiri 등) 설치가 실패할 수 있습니다.
    *   설치 마지막의 `ridk install` 창에서 **3**(MSYS2 and MINGW development toolchain)을 선택합니다.
    *   설치 후 VS Code·터미널을 완전히 껐다 켜야 `ruby`, `bundle` 명령이 인식됩니다.
*   Jekyll은 따로 설치하지 않습니다. `bundle install`이 `Gemfile`에 고정된 GitHub Pages용 버전(Jekyll 3.10)을 설치합니다.

> **Windows 11 주의**: 설치 중 `Error 4551: 애플리케이션 제어 정책에서 이 파일을 차단했습니다`가 나오면 **스마트 앱 컨트롤**이 켜져 있는 것입니다.
> 설정 → 개인 정보 및 보안 → Windows 보안 → 앱 및 브라우저 컨트롤 → 스마트 앱 컨트롤 설정에서 끈 뒤 다시 설치하세요.

### 2. 프로젝트 실행
루트 디렉토리에서 다음 명령어를 실행하여 로컬 서버를 구동합니다.
```shell
ruby -v                  # 3.3.x 확인
bundle install
bundle exec jekyll serve
```
웹 브라우저에서 `http://127.0.0.1:4000`으로 접속하여 결과를 확인하십시오.

## 🔄 정기 갱신 항목

*   **주간보스 결정석 가격**: 패치로 가격이 바뀌면 `assets/js/pages/weeklyBoss.js`의 `bossData`와 `BOSS_PRICE_INFO.date`(마지막 결정석 패치일)를 함께 수정합니다.
*   **최저시급**: 매년 7~8월 다음 해 최저임금이 확정되면 `weeklyBoss.js`의 `MINIMUM_WAGE_BY_YEAR`에 한 줄 추가합니다. 1월 1일에 자동으로 적용됩니다.
*   **보스 이미지**: `images/boss_v2/`에 웹용 JPEG(`이름.jpg` 720px, `이름_s.jpg` 160px)를 둡니다. 원본 PNG는 `images/boss_v2/_original/`에 보관하며 배포·커밋되지 않습니다.

## 📂 프로젝트 구조

*   **`pages/`**: 각 계산기 기능의 HTML 페이지.
*   **`assets/js/global.js`**: 전역 상태 관리, 데이터 지속성, 공통 유틸리티(검색, 테마 등).
*   **`assets/js/pages/`**: 각 페이지별 독립된 계산 로직.
*   **`_posts/`**: Markdown 기반의 가이드 포스트.
*   **`_includes/`, `_layouts/`**: Jekyll 공통 컴포넌트 및 레이아웃.

## 🛠️ 기술 스택

*   **Frontend**: HTML5, CSS3, JavaScript (ES6+), jQuery
*   **Library**: [html2canvas](https://html2canvas.hertzen.com/), FontAwesome 5
*   **Framework**: [Jekyll](https://jekyllrb.com/) (Static Site Generator)

상세한 개발 지침 및 구조 설명은 `AGENTS.md` 파일을 참조하십시오.

---
**문의 및 제안**: [카카오톡 오픈채팅](https://open.kakao.com/me/mesangi)
