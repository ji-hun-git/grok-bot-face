# 01 · Foundations — 색, 타이포, 간격, 라운드, 입체감, 재질

범례: ✅ 레포에 구현됨 · 🟡 일부 · 🔵 제안 · ⚠️ 감사 지적. 모든 토큰의 기계 판독 버전: [`tokens/tokens.json`](tokens/tokens.json) (W3C DTCG 2025.10 형식) / [`tokens/bible-tokens.css`](tokens/bible-tokens.css).

---

## 1.1 색 — 실제 팔레트와 역할

### 서피스 (다크가 기본)
| 토큰 | 값 | 용도 |
|---|---|---|
| `--bg` | `#070708` | 페이지/스테이지 배경 (얼굴 페이지도 동일) |
| `--bg-elev` | `#111114` | 한 단계 위 |
| `--card` | `#16161a` | 카드, 위젯 |
| `--card-2` | `#1c1c20` | 카드 안의 카드, hover |
| `--line` / `--line-strong` | `rgba(255,255,255,.08 / .16)` | 헤어라인 / 강조 경계 |

### 텍스트 위계
| 토큰 | 다크 | 라이트 | 용도 |
|---|---|---|---|
| `--text` | `#f2f2f5` | `#111114` | 본문, 제목 |
| `--text-2` | 62% | 62% | 보조 설명 |
| `--text-3` | **56%** ✅ (수정됨, 이전 38%) | **64%** ✅ (이전 38%) | 메타 정보, 태그, 힌트 — 그래도 *읽혀야 하는* 텍스트 |

> **수정 내역**: `--text-3` 이 38%일 때 다크 3.2:1, 라이트 2.4:1 로 WCAG 1.4.3(4.5:1) 실패였고, axe 측정에서 index/tab-switchers/widgets 등 **여러 페이지의 색 대비 위반 대부분**이 이 토큰 하나에서 나왔습니다. 이 커밋에서 값만 올려 해결했습니다 ([10 감사](10-audit.md#10-2-수정한-것)).
> "더 흐린 텍스트"가 필요하면 투명도를 더 낮추지 말고 **크기/굵기/위치로 위계를 만드세요**. 장식 전용(읽을 필요 없는 워터마크)만 예외이며 `aria-hidden` 을 붙입니다.

### 강조색 (iOS 계열 시스템 색)
`--accent #ff5a1f` · `--green #30d158` · `--blue #0a84ff` · `--yellow #ffd60a` · `--red #ff453a` · `--purple #bf5af2` · `--pink #ff5588`

- **다크 서피스/검정 pill 위**에서는 모두 텍스트로 써도 4.9:1 이상 통과 (아래 표).
- **라이트 서피스 위에서는 전부 텍스트 4.5:1 실패** (노랑 1.41, 초록 2.02 …). 라이트 테마에서 강조색은 *아이콘·도형·굵은 큰 글자(≥24px 또는 ≥18.66px bold, 3:1)* 에만 쓰고, 텍스트는 `--text`/`--brand-text-on-light` 를 쓰세요. 🔵 제안: 라이트 전용 강조 텍스트 팔레트 (예: `#c2410c` 5.18, `#1a7f37` 5.08, `#0a63d0` 5.66, `#d1242f` 5.24 — 흰 배경 기준 직접 계산).

## 1.2 브랜드 색 `#2A92FE` — 어디에 써도 되고, 어디에 쓰면 안 되나

아바타의 파랑은 **그래픽**으로는 훌륭하지만 **텍스트 색/텍스트 배경**으로는 접근성 한계가 있습니다.

| 사용 | 대비 | 판정 |
|---|---:|---|
| 흰 눈 on 파랑 몸 (그래픽) | 3.16 | ✅ 그래픽 3:1 통과 (캡슐이 크고 단순해서 충분) |
| 파랑 몸 on `#070708` (그래픽) | 6.37 | ✅ |
| 파랑 몸 on 흰색 | 3.16 | ✅ 그래픽 / ❌ 텍스트 |
| 파랑 몸 on `#f3f3f5` (라이트 배경) | **2.85** | ❌ 그래픽 3:1 미달 → 라이트 페이지에서 얼굴을 쓸 땐 윤곽·그림자·배경 패널 필요 |
| **흰 글씨 on 파랑** | **3.16** | ❌ 텍스트 4.5 미달 (큰 글자 3:1 만 통과) |
| `#070708` 글씨 on 파랑 | 6.37 | ✅ → `--brand-on-brand` |
| 파랑 글씨 on 흰색 | 3.16 | ❌ → 라이트에서는 `--brand-text-on-light #1A66C8` (5.56) |

규칙: **브랜드 파랑 버튼의 라벨은 흰색이 아니라 `#070708`**, 또는 버튼 배경을 더 어두운 파랑(예: `#1A66C8`, 흰 글씨 5.56:1)으로.

## 1.3 대비 측정표 (자동 생성)

`node design-bible/tools/contrast.mjs` 가 `tokens.json` 에서 직접 계산합니다 (반투명 텍스트는 올라가는 서피스와 합성 후 계산). 토큰을 바꾸면 이 표도 다시 생성하세요.

| 그룹 | 조합 | 전경 → 배경 | 대비 | 기준 | 결과 |
|---|---|---|---:|---|---|
| 다크 텍스트 | text on bg | `#f2f2f5` → `#070708` | **18.02** | 텍스트 4.5 | ✅ 통과 |
| 다크 텍스트 | text-2 on bg | `#99999b` → `#070708` | **7.06** | 텍스트 4.5 | ✅ 통과 |
| 다크 텍스트 | text-3 on bg | `#8b8b8d` → `#070708` | **5.89** | 텍스트 4.5 | ✅ 통과 |
| 다크 텍스트 | text on card | `#f2f2f5` → `#16161a` | **16.15** | 텍스트 4.5 | ✅ 통과 |
| 다크 텍스트 | text-2 on card | `#9e9ea2` → `#16161a` | **6.79** | 텍스트 4.5 | ✅ 통과 |
| 다크 텍스트 | text-3 on card | `#919195` → `#16161a` | **5.76** | 텍스트 4.5 | ✅ 통과 |
| 다크 텍스트 | text on card-2 | `#f2f2f5` → `#1c1c20` | **15.20** | 텍스트 4.5 | ✅ 통과 |
| 다크 텍스트 | text-2 on card-2 | `#a1a1a4` → `#1c1c20` | **6.57** | 텍스트 4.5 | ✅ 통과 |
| 다크 텍스트 | text-3 on card-2 | `#949497` → `#1c1c20` | **5.61** | 텍스트 4.5 | ✅ 통과 |
| 다크 강조색(텍스트) | accent on card | `#ff5a1f` → `#16161a` | **5.79** | 텍스트 4.5 | ✅ 통과 |
| 다크 강조색(텍스트) | green on card | `#30d158` → `#16161a` | **8.92** | 텍스트 4.5 | ✅ 통과 |
| 다크 강조색(텍스트) | blue on card | `#0a84ff` → `#16161a` | **4.95** | 텍스트 4.5 | ✅ 통과 |
| 다크 강조색(텍스트) | yellow on card | `#ffd60a` → `#16161a` | **12.78** | 텍스트 4.5 | ✅ 통과 |
| 다크 강조색(텍스트) | red on card | `#ff453a` → `#16161a` | **5.30** | 텍스트 4.5 | ✅ 통과 |
| 다크 강조색(텍스트) | purple on card | `#bf5af2` → `#16161a` | **5.12** | 텍스트 4.5 | ✅ 통과 |
| 다크 강조색(텍스트) | pink on card | `#ff5588` → `#16161a` | **5.93** | 텍스트 4.5 | ✅ 통과 |
| 필 위(#000) 강조색 | accent on pill | `#ff5a1f` → `#000000` | **6.73** | 텍스트 4.5 | ✅ 통과 |
| 필 위(#000) 강조색 | green on pill | `#30d158` → `#000000` | **10.39** | 텍스트 4.5 | ✅ 통과 |
| 필 위(#000) 강조색 | blue on pill | `#0a84ff` → `#000000` | **5.76** | 텍스트 4.5 | ✅ 통과 |
| 필 위(#000) 강조색 | yellow on pill | `#ffd60a` → `#000000` | **14.87** | 텍스트 4.5 | ✅ 통과 |
| 필 위(#000) 강조색 | red on pill | `#ff453a` → `#000000` | **6.16** | 텍스트 4.5 | ✅ 통과 |
| 필 위(#000) 강조색 | purple on pill | `#bf5af2` → `#000000` | **5.96** | 텍스트 4.5 | ✅ 통과 |
| 필 위(#000) 강조색 | pink on pill | `#ff5588` → `#000000` | **6.91** | 텍스트 4.5 | ✅ 통과 |
| 라이트 텍스트 | text on bg | `#111114` → `#f3f3f5` | **17.01** | 텍스트 4.5 | ✅ 통과 |
| 라이트 텍스트 | text-2 on bg | `#676769` → `#f3f3f5` | **5.10** | 텍스트 4.5 | ✅ 통과 |
| 라이트 텍스트 | text-3 on bg | `#626265` → `#f3f3f5` | **5.46** | 텍스트 4.5 | ✅ 통과 |
| 라이트 텍스트 | text on card | `#111114` → `#ffffff` | **18.85** | 텍스트 4.5 | ✅ 통과 |
| 라이트 텍스트 | text-2 on card | `#6b6b6d` → `#ffffff` | **5.28** | 텍스트 4.5 | ✅ 통과 |
| 라이트 텍스트 | text-3 on card | `#676769` → `#ffffff` | **5.67** | 텍스트 4.5 | ✅ 통과 |
| 라이트 텍스트 | text on card-2 | `#111114` → `#f0f0f3` | **16.57** | 텍스트 4.5 | ✅ 통과 |
| 라이트 텍스트 | text-2 on card-2 | `#666669` → `#f0f0f3` | **5.05** | 텍스트 4.5 | ✅ 통과 |
| 라이트 텍스트 | text-3 on card-2 | `#616164` → `#f0f0f3` | **5.40** | 텍스트 4.5 | ✅ 통과 |
| 라이트 강조색(텍스트) — 실패 예상 | accent on white card — 라이트에서는 텍스트로 쓰지 말 것 (아이콘/큰 도형만) | `#ff5a1f` → `#ffffff` | **3.12** | 텍스트 4.5 | ❌ 실패 |
| 라이트 강조색(텍스트) — 실패 예상 | green on white card — 라이트에서는 텍스트로 쓰지 말 것 (아이콘/큰 도형만) | `#30d158` → `#ffffff` | **2.02** | 텍스트 4.5 | ❌ 실패 |
| 라이트 강조색(텍스트) — 실패 예상 | blue on white card — 라이트에서는 텍스트로 쓰지 말 것 (아이콘/큰 도형만) | `#0a84ff` → `#ffffff` | **3.65** | 텍스트 4.5 | ❌ 실패 |
| 라이트 강조색(텍스트) — 실패 예상 | yellow on white card — 라이트에서는 텍스트로 쓰지 말 것 (아이콘/큰 도형만) | `#ffd60a` → `#ffffff` | **1.41** | 텍스트 4.5 | ❌ 실패 |
| 라이트 강조색(텍스트) — 실패 예상 | red on white card — 라이트에서는 텍스트로 쓰지 말 것 (아이콘/큰 도형만) | `#ff453a` → `#ffffff` | **3.41** | 텍스트 4.5 | ❌ 실패 |
| 라이트 강조색(텍스트) — 실패 예상 | purple on white card — 라이트에서는 텍스트로 쓰지 말 것 (아이콘/큰 도형만) | `#bf5af2` → `#ffffff` | **3.52** | 텍스트 4.5 | ❌ 실패 |
| 라이트 강조색(텍스트) — 실패 예상 | pink on white card — 라이트에서는 텍스트로 쓰지 말 것 (아이콘/큰 도형만) | `#ff5588` → `#ffffff` | **3.04** | 텍스트 4.5 | ❌ 실패 |
| 브랜드 #2A92FE | white eyes on brand blue (graphic) | `#ffffff` → `#2a92fe` | **3.16** | UI/그래픽 3 | ✅ 통과 |
| 브랜드 #2A92FE | white TEXT on brand blue — 텍스트 금지 | `#ffffff` → `#2a92fe` | **3.16** | 텍스트 4.5 | ❌ 실패 |
| 브랜드 #2A92FE | on-brand (#070708) text on brand blue | `#070708` → `#2a92fe` | **6.37** | 텍스트 4.5 | ✅ 통과 |
| 브랜드 #2A92FE | brand blue blob on dark bg (graphic) | `#2a92fe` → `#070708` | **6.37** | UI/그래픽 3 | ✅ 통과 |
| 브랜드 #2A92FE | brand blue as text on dark bg | `#2a92fe` → `#070708` | **6.37** | 텍스트 4.5 | ✅ 통과 |
| 브랜드 #2A92FE | brand blue blob on white (graphic) | `#2a92fe` → `#ffffff` | **3.16** | UI/그래픽 3 | ✅ 통과 |
| 브랜드 #2A92FE | brand blue blob on light bg #f3f3f5 (graphic) — 3:1 미달 → 라이트 배경 위에서는 윤곽/그림자 필요 | `#2a92fe` → `#f3f3f5` | **2.85** | UI/그래픽 3 | ❌ 실패 |
| 브랜드 #2A92FE | brand blue as text on white — 텍스트 금지 | `#2a92fe` → `#ffffff` | **3.16** | 텍스트 4.5 | ❌ 실패 |
| 브랜드 #2A92FE | text-on-light #1A66C8 on white | `#1a66c8` → `#ffffff` | **5.56** | 텍스트 4.5 | ✅ 통과 |
| 포커스 링 | focus ring #5EB0FF on pill #000 | `#5eb0ff` → `#000000` | **9.13** | UI/그래픽 3 | ✅ 통과 |
| 포커스 링 | focus ring #5EB0FF on dark bg | `#5eb0ff` → `#070708` | **8.75** | UI/그래픽 3 | ✅ 통과 |
| 포커스 링 | inner ring #000 on light bg | `#000000` → `#f3f3f5` | **18.95** | UI/그래픽 3 | ✅ 통과 |
| AI 상태색 (다크 배경 위) | state.idle on bg | `#2a92fe` → `#070708` | **6.37** | UI/그래픽 3 | ✅ 통과 |
| AI 상태색 (다크 배경 위) | state.listening on bg | `#5eb0ff` → `#070708` | **8.75** | UI/그래픽 3 | ✅ 통과 |
| AI 상태색 (다크 배경 위) | state.thinking on bg | `#bf5af2` → `#070708` | **5.71** | UI/그래픽 3 | ✅ 통과 |
| AI 상태색 (다크 배경 위) | state.working on bg | `#0a84ff` → `#070708` | **5.52** | UI/그래픽 3 | ✅ 통과 |
| AI 상태색 (다크 배경 위) | state.needs-approval on bg | `#ffb020` → `#070708` | **11.01** | UI/그래픽 3 | ✅ 통과 |
| AI 상태색 (다크 배경 위) | state.success on bg | `#30d158` → `#070708` | **9.96** | UI/그래픽 3 | ✅ 통과 |
| AI 상태색 (다크 배경 위) | state.error on bg | `#ff453a` → `#070708` | **5.91** | UI/그래픽 3 | ✅ 통과 |
| AI 상태색 (다크 배경 위) | state.sleeping on bg | `#8f8f92` → `#070708` | **6.24** | UI/그래픽 3 | ✅ 통과 |
| AI 상태색 (필 #000 위) | state.idle on pill | `#2a92fe` → `#000000` | **6.64** | UI/그래픽 3 | ✅ 통과 |
| AI 상태색 (필 #000 위) | state.listening on pill | `#5eb0ff` → `#000000` | **9.13** | UI/그래픽 3 | ✅ 통과 |
| AI 상태색 (필 #000 위) | state.thinking on pill | `#bf5af2` → `#000000` | **5.96** | UI/그래픽 3 | ✅ 통과 |
| AI 상태색 (필 #000 위) | state.working on pill | `#0a84ff` → `#000000` | **5.76** | UI/그래픽 3 | ✅ 통과 |
| AI 상태색 (필 #000 위) | state.needs-approval on pill | `#ffb020` → `#000000` | **11.48** | UI/그래픽 3 | ✅ 통과 |
| AI 상태색 (필 #000 위) | state.success on pill | `#30d158` → `#000000` | **10.39** | UI/그래픽 3 | ✅ 통과 |
| AI 상태색 (필 #000 위) | state.error on pill | `#ff453a` → `#000000` | **6.16** | UI/그래픽 3 | ✅ 통과 |
| AI 상태색 (필 #000 위) | state.sleeping on pill | `#8f8f92` → `#000000` | **6.51** | UI/그래픽 3 | ✅ 통과 |


> "기준" 열: 텍스트 4.5:1 (WCAG 1.4.3), UI 컴포넌트·그래픽 3:1 (WCAG 1.4.11). 큰 글자(≥24px 또는 ≥18.66px bold)는 3:1.
> 설명이 붙은 ❌ 는 **알려진 제약**(해당 조합을 텍스트로 쓰지 말라는 뜻)이고, 설명이 없는 ❌ 는 **버그**입니다 — 스크립트는 후자만 exit 1 로 실패시킵니다.

## 1.4 타이포그래피

현재: `--font: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;` — 웹폰트 로드 없음. 즉 Inter는 *사용자 PC에 설치돼 있을 때만* 쓰이고, 대부분 시스템 폰트로 렌더됩니다.

| 항목 | 규칙 |
|---|---|
| 한글 폴백 | 🔵 `"Pretendard Variable", "Pretendard", "Apple SD Gothic Neo", "Malgun Gothic"` 를 Latin 폰트 *뒤*에 명시. (작성자의 포트폴리오 `ji-hun-git.github.io/assets/site.css` 가 이미 Barlow + Pretendard Variable 조합 사용) |
| 크기 스케일 🔵 | 12 / 13 / 15 / 17 / 20 / 24 / 34 / 48 px (`--fs-*`). 레포에서 실제로 쓰는 11–64 px 중 빈도 상위값을 정리한 것. |
| 최소 크기 | 읽어야 하는 텍스트 ≥ **12px**. 11px는 대문자 태그처럼 *없어도 되는* 정보만. Apple HIG Live Activities: "큰 글자·medium 이상 굵기, 작은 글자는 아껴서". |
| 굵기 | 400 본문 · 500 라벨 · 600 제목/숫자 · 700 큰 수치. |
| 숫자 | 시간·퍼센트·카운터는 `font-variant-numeric: tabular-nums` ✅ (`.tabular`, `Ticker`) — 숫자가 바뀔 때 레이아웃이 흔들리지 않게. |
| 행간 | 본문 1.5 (한글은 1.55–1.6), 제목 1.2–1.3. |
| 자간 | 영문 제목 −0.02em 까지 허용. **한글은 −0.01em 이하 금지** (획이 붙음). `word-break: keep-all` 로 어절 단위 줄바꿈 🔵. |
| 확대 | `rem` 사용 🔵 (현재 px). 200% 확대에서 잘리지 않아야 함 (WCAG 1.4.4, Apple HIG Accessibility "최소 200%"). |
| 폰트 렌더링 | `-webkit-font-smoothing: antialiased` ✅, `text-rendering: optimizeLegibility` ✅. Windows에서 Mac 같은 선명함은 ClearType/MacType 영역이라 CSS로는 한계 → 데스크톱 앱은 시스템 설정을 존중. |

## 1.5 간격·그리드·라운드

- **4-pt 스케일** 🔵: `4 8 12 16 20 24 32 40` (`--space-1…10`). 현재 레포는 ad-hoc px (6, 14, 18 …). 새 코드는 스케일을, 기존은 점진 이전.
- **라운드 토큰** ✅ `--r-sm 12 · --r-md 20 · --r-lg 28 · --r-pill 999`, + pill 확장 시 36 (`la-pill.is-expanded`).
- **동심(concentric) 규칙**: 안쪽 요소의 반지름 = 바깥 반지름 − 안쪽 여백. Apple HIG Live Activities: "콘텐츠를 라운드 모서리에 동심으로 배치, 가장자리까지 그리지 말 것". → pill(radius 36, padding 14/18) 안의 아이콘 칩은 radius ≈ 22.
- **그리드**: 갤러리는 12-col 아님. 카드 그리드 3→2→1열 (960 / 760 / 600 px 브레이크포인트 ✅). 오버레이 데모는 중앙 정렬 스테이지.
- **터치/포인터 타깃**: 최소 24×24 CSS px (WCAG 2.5.8, AA), 권장 44×44 (`--target-min`, `--target-comfortable`). 아이콘 버튼은 시각 크기가 작아도 *히트 영역* 은 패딩으로 확보.

## 1.6 입체감 (Elevation)

| 레벨 | 토큰 | 용도 |
|---|---|---|
| 0 | 없음 | 페이지, 카드 (카드는 `--line` 헤어라인으로 구분) |
| 1 | `--shadow` `0 20px 50px rgba(0,0,0,.45)` ✅ | 갤러리 카드 hover, 떠 있는 패널 |
| 2 | pill 그림자 `0 20px 40px rgba(0,0,0,.35)` + `inset 0 0 0 1px rgba(255,255,255,.06)` ✅ | Live Activity pill |

- 어두운 UI에서 그림자는 *분리* 효과가 약하므로 **헤어라인 + 미세한 밝기 차이(--card vs --card-2)** 로 위계를 만든다.
- `forced-colors: active`(Windows 고대비)에서는 `box-shadow` 가 **강제로 none** 이 됨 (MDN) → 그림자만으로 구분되던 경계는 사라진다. 경계가 정보인 요소에는 투명 `border: 1px solid` 를 같이 둔다 🔵.

## 1.7 재질 (Materials)

| 재질 | 이 레포에서 | 규칙 |
|---|---|---|
| **Solid** | 카드, 위젯, 드로어 | 기본. 텍스트가 많은 곳은 항상 solid. |
| **Opaque black** | Live Activity pill | Dynamic Island 방식. 색은 내용물에만. |
| **Glass (blur + refraction)** | `overlays/liquid-glass`, voice recorder | **컨트롤 층에만**, 콘텐츠 층 금지, 화면당 ≤ 2–3 개 |
| **Mica / Acrylic** (Windows) | 데스크톱 앱 `backgroundMaterial` 🟡 | Mica = 불투명·바탕화면 색이 살짝 비침, **기본 창 배경**. Acrylic = 반투명 frosted, **팝오버·메뉴 같은 일시적(light-dismiss) 표면**. Smoke = 모달 아래를 어둡게. (Fluent 2 Material) |

### Glass 규칙
1. **층 분리** — Apple HIG Materials: Liquid Glass는 "controls and navigation 이 콘텐츠 위에 떠 있는 기능 층", "콘텐츠 층에는 쓰지 말 것", "남용 금지". 텍스트가 많으면 *regular*(더 불투명), 풍부한 미디어 위 소수 컨트롤에만 *clear*.
2. **가독성 보강** — 밝은 배경 위의 clear glass 에는 어두운 dimming 레이어(HIG 예: 35%) 를 깔아 대비를 확보. 우리 CSS 에서는 `rgba(0,0,0,.35)` 배경 오버레이를 glass 뒤에 둔다 🔵.
3. **시스템 설정 존중** — 사용자가 "투명 효과 끄기/Reduce transparency"를 켰다면 glass → solid. `@media (prefers-reduced-transparency: reduce)` (MDN: *실험적, 일부 브라우저만* 지원) + 앱 내 토글 병행 🔵. 고대비(`forced-colors`)에서는 `backdrop-filter` 무시되고 시스템 색으로 대체됨을 전제로 경계/텍스트 색을 지정.
4. **폴백** — `backdrop-filter` 미지원/비활성이면 `background` 알파를 올려 solid 에 가깝게. `@supports not (backdrop-filter: blur(1px))` 블록 필수 🔵. ⚠️ 현재 `liquid-glass/style.css` 는 `backdrop-filter: … url(#lg-refract)`(SVG 필터 참조)를 표준 선언에 쓰는데, 이 형태의 지원은 브라우저마다 다르니 폴백 선언을 앞에 두고 실제 브라우저에서 확인하세요 (이 바이블 작성 중에는 Chrome 에서만 렌더 확인).
5. **성능** — `backdrop-filter` 는 뒤 콘텐츠를 매 프레임 다시 샘플링해서 비싸다. (a) blur 반경 ≤ 14–20px, (b) 움직이는 영역 위의 큰 glass 지양, (c) glass 요소는 `will-change: transform` 만 최소 사용, (d) 창이 숨겨지면(rAF 자동 정지 + Electron `backgroundThrottling`) 애니메이션 중단, (e) 저사양/배터리에서는 solid 로 폴백하는 토글 🔵.
6. **Windows 데스크톱 창** — 투명 창(`transparent: true`)의 렌더링은 GPU·원격 데스크톱 환경에 따라 달라질 수 있으니(이 바이블 작성 중 실제 Windows 에서는 검증하지 못함) 실기기 확인이 필요하고, `backgroundColor: '#00000000'` ✅ 를 함께 둔다 + Mica/Acrylic(`setBackgroundMaterial`, Windows 전용 API — Electron 문서) 은 *창 전체* 에 적용되므로 둥근 pill 처럼 모양 있는 오버레이에는 부적합 → pill 은 CSS 로 불투명 검정, 큰 패널(위젯 보드)에만 시도.

## 1.8 한눈에: 색 사용 결정 트리

```mermaid
flowchart TD
  Q{무엇에 쓰는 색?} -->|본문/제목| T[--text]
  Q -->|보조/메타| T2[--text-2 · --text-3 — 이제 ≥4.5:1]
  Q -->|상태: 성공/에러/경고| S[--green/--red/--yellow + 아이콘 + 라벨]
  Q -->|브랜드 얼굴| B[#2A92FE 그래픽만]
  Q -->|브랜드 버튼 글씨| BT[#070708 on #2A92FE]
  Q -->|라이트 배경 위 강조 텍스트| L[라이트 전용 어두운 변형]
  Q -->|포커스| F[2-tone ring #000 + #5EB0FF]
```
