# 10 · 현재 상태 감사 (Audit)

작성 시점의 `main` 을 이 바이블의 기준으로 직접 점검한 결과다. 방법: ① axe-core 4.x + Playwright(Chrome) 로 갤러리·얼굴·오버레이 7종 = **9페이지** 자동 검사 (`tools/axe-audit.py`), ② 토큰/대비 계산 (`tools/contrast.mjs`), ③ spring 시뮬레이션 (`tools/springs.mjs`), ④ 헤드리스 Chrome 프레임 JS 비용 측정, ⑤ 코드 읽기. **Windows 실기기 테스트, 스크린리더 테스트는 하지 못했다.** 심각도: **P1** 사용자에게 해/정직성/보안 · **P2** 접근성·사용성 결함 · **P3** 일관성·유지보수.

---

## 10-1 요약

| 구분 | 수정 전 | 수정 후 |
|---|---:|---:|
| axe 위반 노드 (9페이지) | **52** | **21** |
| axe 위반 규칙×페이지 | 11 | 7 |
| 클릭/탭 타겟 < 24×24 (WCAG 2.5.8) | 상단 링크 64×17 (6페이지) + 입력 1 | 입력 1 (`side-drawer` 검색창 220×19) |
| `color-contrast` 노드 | 47 | 17 (widgets 1, widget-board 8, side-drawer 8) |

남은 21개는 대부분 **라이트 테마/위젯 강조색을 텍스트로 쓴 것**과 **구조적 ARIA 문제**라서 디자인 결정이 필요한 비자명 수정이다 → 아래 표에 기록하고 **고치지 않았다**.

**가장 중요한 발견 5가지**

1. **[P1·보안] 데스크톱 로컬 알림 API 에 인증이 없다** — 아무 웹 페이지가 `POST 127.0.0.1:47653/notify` 로 사용자 데스크톱에 임의 문구를 에이전트 알림처럼 띄울 수 있다 (사칭/피싱). `innerHTML` 주입은 고쳤으나 *텍스트 사칭*은 남아 있다. (F-01)
2. **[P1·정직성] island 가 가짜 데모 데이터(항공편, 점수, 심박수 등)를 6초마다 사용자 데스크톱에 순환 표시**한다. (F-02)
3. **[P1·에티켓] island 가 `screen-saver` 레벨**이라 작업표시줄과 전체화면 앱 위까지 올라온다. (F-03)
4. **[P2·접근성] 자동 순환·호버 전용 확장·정적 `aria-label` 가 겹쳐** 스크린리더/키보드/음성제어 사용자에게 pill 이 사실상 쓸 수 없다. (F-06)
5. **[P2] 라이트 테마와 위젯 강조색 텍스트의 대비 실패**, 탭 키보드 패턴 부재, 녹음기 nested-interactive, 스와이프 전용 동작. (F-08–F-11)

---

## 10-2 수정한 것

사소하고 위험이 낮은 것만 고쳤다. 모두 `git diff` 로 확인 가능하며 이 바이블과 같은 커밋 묶음에 들어 있다.

| # | 파일 | 변경 | 근거 |
|---|---|---|---|
| X-1 | `shared/tokens.css` | `--text-3` 알파 다크 0.38→**0.56**, 라이트 0.38→**0.64** | 3.2:1 / 2.4:1 → ≥4.5:1 (WCAG 1.4.3). axe `color-contrast` 노드 47→17 의 대부분 |
| X-2 | `face/style.css` | `.hint` 알파 .38→.56, `.sr-only` 클래스 추가 | 1.4.3 |
| X-3 | `face/index.html` | `<h1 class="sr-only">Grok Bot Face — the bot avatar, alive</h1>` | axe `page-has-heading-one` |
| X-4 | `overlays/live-activity/style.css` | `.la-pill:focus-visible` → `0 0 0 2px #000, 0 0 0 5px #5eb0ff` (이중 링) · `.topbar a` 최소 높이 24 | 기존 링 대비 2.59:1 (<3:1, 1.4.11) · 2.5.8 |
| X-5 | `shared/demo.css` | `.topbar a` 최소 높이 24 (`inline-flex`) | 2.5.8 (64×17 → 24 이상) |
| X-6 | `desktop/renderer/island.js` | `notify` 의 `title/body` 를 `escapeHtml` 처리 | 이전엔 이스케이프 없이 `innerHTML` → HTML 주입. **Windows 실기기에서 실행해 보지 못함** (정적 코드 변경) |

수정하지 않은 것(요청 범위 밖이거나 디자인 결정 필요)은 모두 아래 표에 있다.

## 10-3 발견 사항

### 데스크톱 / 오버레이 에티켓

| ID | 심각도 | 파일 | 발견 | 권장 | 상태 |
|---|---|---|---|---|---|
| F-01 | **P1** | `desktop/src/main.js` `startApi()` (≈L205–235) | `POST /notify` 인증·Host/Origin·Content-Type 검사 없음. 브라우저의 `text/plain` 단순 요청으로 호출 가능 → 사칭. 길이/속도 제한 없음 | [03 §3.9](03-components-overlays.md) 권장안 ①–⑥ (토큰, 415, Host 검사, 길이·속도 제한, 출처 표시) | **미수정** (텍스트 이스케이프만 수정, X-6) |
| F-02 | **P1** | `desktop/renderer/island.js` L9 `autoCycle: 6`, `live-activity.js` VARIANTS | 13개 데모 변형이 6초마다 순환. 시계·CPU·배터리 외 항공편("KE 023 → LAX"), 점수, 심박수 등 **허구 정보**가 실제 알림처럼 표시 | 데스크톱에선 `autoCycle: 0`, 실제 이벤트만. 데모는 `?demo=1` 에서만 | 미수정 |
| F-03 | **P1** | `desktop/src/main.js` L85 `setAlwaysOnTop(true,"screen-saver")` | 작업표시줄·전체화면 앱 위까지 노출 (Electron 문서: `pop-up-menu` 이상은 작업표시줄 위) | `floating`/`status` 로 낮추고 전체화면 감지 시 숨김 | 미수정 |
| F-04 | P2 | `desktop/src/main.js` L74,92,108 | `getPrimaryDisplay()` 만 사용, `display-added/removed/metrics-changed` 처리 없음, 저장된 face 위치(`moved` → `facePosition`) 복원 시 클램프 없음 → 모니터 분리 후 창이 화면 밖 | 디스플레이 기준 상대 좌표 + `workArea` 클램프 | 미수정 |
| F-05 | P2 | `desktop/src/main.js` L130 `.bot { -webkit-app-region: drag; }` | drag 영역은 포인터 이벤트를 삼켜 얼굴의 클릭/hover(bounce, hover 확대)가 동작하지 않을 수 있음 (Electron 동작; **실기기 미검증**) | 몸체 `no-drag`, 핸들만 drag | 미수정 |
| F-05b | P3 | `desktop/src/main.js` L155 `setInterval(…, 16)`, L195, L310 | 커서 폴링 16ms 상시, 2초 stats, **5초마다 설정 파일 쓰기(변경 없어도)**, `backgroundThrottling:false` — 숨김 상태에서도 돎 | 창 hide 시 폴링 정지, 변경 시에만 저장 | 미수정 |

### Live Activity pill (`overlays/live-activity`)

| ID | 심각도 | 파일 | 발견 | 권장 |
|---|---|---|---|---|
| F-06 | **P2** | `live-activity.js` L168 | `<button aria-live="polite" aria-label="Live activity. Click to show the next one.">` — (a) 정적 `aria-label` 때문에 상태 변화가 알려지지 않고, (b) 보이는 글자와 이름이 달라 **2.5.3 위반**(axe `label-content-name-mismatch`), (c) 자동 순환이 있어 알려도 소음 | 버튼 이름=보이는 글자, 별도 `role=status` 영역, 자동 순환은 알림 제외 ([03 §3.2](03-components-overlays.md)) |
| F-07 | P2 | `live-activity.js` L191–195 | 확장이 `pointerenter/leave` 전용 → 키보드 포커스로는 확장 안 됨 (1.4.13 / 2.1.1) | `focusin/focusout` + Esc 해제 + 포인터가 확장 영역 위에 있는 동안 유지 |

### 접근성 (구조/대비)

| ID | 심각도 | 파일 | 발견 | 권장 |
|---|---|---|---|---|
| F-08 | P2 | `overlays/tab-switchers/index.html`, `tab-switchers.js` | `role=tablist/tab` + `aria-selected` 만 있고 **화살표 키 roving, tabpanel/aria-controls 없음** (APG Tabs 불충족) | [03 §3.4](03-components-overlays.md) 스니펫 |
| F-09 | P2 | `overlays/voice-recorder/index.html` L21 `div#rec role=button tabindex=0`, `recorder.js` | 안에 실제 `<button>` 중첩(axe `nested-interactive`), **keydown 핸들러 0개**(Enter/Space 불가), 이름 불일치 | `<button>` 으로 교체, 안쪽 컨트롤은 형제로 |
| F-10 | P2 | `overlays/widget-board/board.js` L79–110 | 스와이프-아카이브가 포인터 전용 (**2.5.7**) | 보관 버튼/키보드(Delete)/메뉴 |
| F-11 | P2 | `overlays/widgets`, `widget-board`, `side-drawer` (라이트 테마) | 강조색을 텍스트로 사용해 대비 실패 17곳: 흰 위 `#ff3b30` 3.54, `#ff5a1f` 3.11~, `#8e8e93` on white 3.26, `#34c759` on tint 1.92, `#a1a1a6` 2.3 등 | 라이트 전용 텍스트 토큰 도입(예: `brand.text-on-light`), 강조색은 아이콘/큰 도형에만 |
| F-12 | P3 | `overlays/side-drawer` | `region` 랜드마크 누락(`.back-link`), 검색 `input` 220×19 (<24) | 랜드마크 래핑, 입력 높이 ≥24 |
| F-13 | P2 | `overlays/liquid-glass/style.css` L41–42 | `backdrop-filter: blur() saturate() url(#lg-refract)` — **@supports 폴백 없음**, `prefers-reduced-transparency`·`forced-colors` 미대응 | [03 §3.5](03-components-overlays.md) 폴백 3종 |
| F-14 | P3 | `overlays/widgets/widgets.js`, `widget-board/board.js`, `gallery.js` | JS 모션에 reduced-motion 분기 없음 (CSS 전역 규칙 `shared/tokens.css` L66 만 존재) — spring 은 계속 움직임 | `watchReducedMotion` + `snap()` ([02 §2.8](02-motion.md)) |
| F-14b | P3 | `face/` | 얼굴 페이지에는 CSS reduced-motion 규칙이 없고 JS(`watchReducedMotion`)로만 처리 — 동작은 OK, 단 JS 비활성 시 정지 이미지가 나오는지는 확인하지 않음 | — |
| F-15 | P3 | `shared/tokens.css` L66 전역 규칙 | `animation-iteration-count:1` 로 무한 루프(스피너 등)를 멈추므로 reduced-motion 에서 "진행 중" 표시가 사라질 수 있음 (개별 컴포넌트 확인은 하지 않음) | 정적 대체 + 텍스트 |

### 디자인 시스템

| ID | 심각도 | 파일 | 발견 | 권장 |
|---|---|---|---|---|
| F-16 | P3 | `shared/tokens.css` L34 | `--font: "Inter", …` 를 **선언만 하고 로드하지 않음**, 한국어 폴백 없음 | 폰트 로드 또는 시스템 스택 + `Pretendard`/`Noto Sans KR`/`Malgun Gothic` 폴백 |
| F-17 | P3 | 전반 | 간격이 임의 px, 스케일 없음. spring 20여 종 흩어짐 ([02 §2.3](02-motion.md)) | `space-*` 스케일 / spring 레지스트리 채택 |
| F-18 | P3 | 라이트 테마 | `#2A92FE` 라이트 배경 위 그래픽 대비 **2.85:1 (<3)** | 윤곽/그림자 또는 `brand.text-on-light` |
| F-19 | P3 | `PLAN.md` | **낡은 문서**: 얼굴 mood(1/2/3), 테마(T), "happy squint on proximity" 등이 현재 `face.js` 에 없음. `.github/workflows/release.yml` 구조도 실제와 다름(`desktop/ci/` 로 이동) | PLAN.md 갱신 |
| F-20 | P3 | `face/face.js` | 키보드 단축키가 `S`(졸림 토글) 하나뿐 — 단일 문자 단축키(2.1.4)는 끌 수 있거나 포커스 한정 필요. 얼굴 `svg` 는 `role="img"` + 정적 `aria-label`(외형 설명)은 있으나 **상태 문장은 없음** — 에이전트 상태(05장)를 붙이려면 label 갱신 + live region 필요 | 상태 변화 시 aria-label 갱신 + `role=status` |

### 모션/성능 관찰 (문제는 아니지만 주의)

- **호흡 0.28 Hz, lobe wobble 0.215 Hz** 는 HIG 가 지속 진동에 민감하다고 한 ≈0.2 Hz 근방이다. 진폭이 몸의 ~0.5% 로 매우 작아 **저위험**; 키우지 말 것 ([02 §2.8](02-motion.md)).
- spring **정착 시간 400–1400 ms** 는 Kowalski 의 "UI < 300 ms" 감각보다 길다. 단, 체감(90% 도달)은 108–300 ms 로 허용 범위. 큰 오버슈트(`glass.wobble` 39.8%, `face.jiggle` 32.3%)는 *순간 피드백*에만.
- 프레임당 JS 비용은 모든 페이지에서 평균 ≤0.91 ms ([02 §2.7](02-motion.md)) — 병목은 합성/페인트 쪽일 가능성이 높으나 **실기기 측정은 하지 못했다**.

## 10-4 우선순위 로드맵

| 순서 | 항목 | 작업량 |
|---|---|---|
| 1 | F-01, F-02, F-03 (데스크톱 보안·정직성·에티켓) | 작음–중간 |
| 2 | F-06, F-07, F-09 (pill·녹음기 접근 이름/키보드) | 작음 |
| 3 | F-08, F-10 (탭 키보드, 스와이프 대안) | 중간 |
| 4 | F-11, F-13, F-14 (라이트 대비, 글래스 폴백, JS reduced-motion) | 중간 |
| 5 | 상태 기계 + 에이전트 상태 8종 구현 ([05](05-ai-agent-design.md)) | 큼 |
| 6 | F-16–F-19 정리 | 작음 |

## 10-5 재현

```bash
python3 -m http.server 8765                          # 레포 루트
npm i axe-core && pip install playwright             # 한 번
python3 design-bible/tools/axe-audit.py --channel chrome
node design-bible/tools/contrast.mjs
node design-bible/tools/springs.mjs
python3 design-bible/tools/cvd.py
```

수치는 측정 환경(클라우드 박스, 헤드리스 Chrome, 소프트웨어 렌더링)에 의존한다. axe 결과는 환경과 무관하게 재현되지만 프레임 비용은 환경에 따라 다르다.
