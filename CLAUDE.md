UI를 만들거나 고치기 전에 반드시 DESIGN.md를 읽고, 규칙과 다르게 해야 하면 먼저 물어볼 것.

케이스 상세 페이지(work/<id>.html)는 index.html의 .case-store에서 생성한다. 케이스 본문을 고친 뒤에는 `python3 tools/build-work.py`를 실행할 것.

## 2026-12 구조 변경
- 케이스 상세 본문은 `src/cases.html`에 있다 (index.html에서 분리, 배포하지 않음). 고친 뒤 `python3 tools/build-work.py .` 실행.
- build-work.py는 공통 CSS/JS를 `assets/wk/*.<hash>.css|js`로 내보낸다. 이전 해시 파일은 `_archive/assets-wk/`로 옮겨진다.
- 쓰지 않는 에셋은 `_archive/`로 옮겼다. `tools/ src/ old/ cv/ _archive/ Claude outputs/`는 `.vercelignore`로 배포 제외.
- 예전 `/cv/*` 주소는 vercel.json에서 `/work/*`, `/projects`, `/`로 리다이렉트한다.
- AI 검색용 `llms-full.txt`(케이스 전문, 영어)와 `llms.txt` 목록은 `python3 tools/build-llms.py .`로 src/cases.html에서 만든다. 케이스를 고치면 build-work.py와 함께 실행.

