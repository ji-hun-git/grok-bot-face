# 04 · 접근성 (Accessibility)

기준선: **WCAG 2.2 Level AA** (W3C Recommendation, 2023). WCAG 3.0 은 2026-09-10 자 **Working Draft** 일 뿐이므로 적합성 기준으로 쓰지 않고 방향 참고용으로만 본다 ([09](09-references.md)). 그 위에 APG(패턴), Microsoft Inclusive Design(원칙), Game Accessibility Guidelines(모션/입력/인지 기능 옵션)를 얹는다.

> 자동 도구는 접근성 문제의 **일부만** 잡는다. **자동 + 수동**이 둘 다 통과해야 "통과"다. 이 장의 마지막 §4.9 가 절차.

---

## 4.1 원칙 (Microsoft Inclusive Design)

*Recognize exclusion · Learn from diversity · Solve for one, extend to many* — 영구적(한 팔), 일시적(팔 부상), 상황적(아기를 안고 있음) 장애는 같은 해법을 공유한다. 우리 오버레이에 대입:

| 상황 | 해법 |
|---|---|
| 시각 장애 / 햇빛 아래 / 저가 모니터 | 대비 ≥4.5:1, 색 외 단서, 200% 확대 |
| 운동 장애 / 한 손 / 트랙패드 | 키보드 전체 지원, 큰 타겟, 드래그 대안 |
| 전정기관 민감 / 편두통 | reduced-motion, 장식 모션 끄기 |
| 인지 / ADHD / 집중 | 알림 최소화, 자동 순환 금지, 쉬운 말 |
| 청각 | 소리만으로 전달 금지, 자막/텍스트 |
| 발표·화면 공유 중 | 알림 숨기기, 민감정보 숨김 |

## 4.2 WCAG 2.2 AA 체크리스트 → 컴포넌트 매핑

`✅` 현재 충족 · `🟡` 부분 · `❌` 미충족(감사) · `—` 해당 없음. 근거는 이 레포에서의 axe 실행 + 코드 읽기([10](10-audit.md))이다. **셀 대부분은 스크린리더·확대·실기기 수동 검증 없는 추정**이며, `❌`/수정 항목만 확인된 사실이다. 수동 검증 후 갱신한다.

| SC | 요구 | face | pill | widgets/board | tabs | glass | drawer | recorder | desktop |
|---|---|---|---|---|---|---|---|---|---|
| **1.1.1** 비텍스트 대체 | 의미 있는 이미지에 대체 텍스트, 장식은 `aria-hidden` | ✅ 정적 `aria-label`(상태 문장 없음) | 🟡 | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| **1.3.1** 정보와 관계 | 구조를 마크업으로 | 🟡 h1 없었음(수정) | ✅ | 🟡 | ❌ tabpanel 없음 | — | 🟡 region | ❌ | — |
| **1.4.1** 색 단독 금지 | 색 외 단서 | ✅ (상태=모양) | ✅ | 🟡 | ✅ | — | 🟡 | 🟡 | — |
| **1.4.3** 텍스트 대비 4.5:1 (큰 글자 3:1) | | 🟡 힌트(수정) | ✅ | ❌ 일부 | ✅(수정) | — | ❌ 라이트 8곳 | ✅ | — |
| **1.4.4** 200% 확대 | 기능 손실 없이 | ✅ | 🟡 고정 px | 🟡 | ✅ | — | 🟡 | ✅ | — |
| **1.4.10** 리플로우 (320 px) | 가로 스크롤 없음 | ✅ | ✅ | 🟡 | ✅ | — | 🟡 | ✅ | — |
| **1.4.11** 비텍스트 대비 3:1 | UI 경계·아이콘·포커스 | ✅ (다크 6.37:1) | ✅(링 수정) | 🟡 | ✅ | ❌ 투명 배경 | 🟡 | ✅ | — |
| **1.4.12** 텍스트 간격 | 사용자가 줄/글자 간격을 바꿔도 | ✅ | 🟡 고정 높이 | 🟡 | ✅ | — | 🟡 | ✅ | — |
| **1.4.13** hover/focus 콘텐츠 | dismiss·hover·persistent | — | ❌ hover 전용 확대 | 🟡 | ✅ | — | — | — | ❌ |
| **2.1.1 / 2.1.2** 키보드 / 트랩 없음 | | ✅ (`S` 단축키) | ✅ | 🟡 | ❌ 화살표 | 🟡 | ✅ | ❌ div | 🟡 |
| **2.1.4** 문자 단축키 | 끄기/리매핑/포커스 시에만 | 🟡 `S` 단일 키 → 포커스 시에만 동작하게 | — | — | — | — | ✅ Ctrl+B | — | ✅ Ctrl+Alt+G |
| **2.2.2** 일시정지·중지·숨기기 | >5 s 자동 움직임 | 🟡 breath 등(reduced ✅) | ❌ 자동 순환 | ❌ | ✅ | ✅ | ✅ | 🟡 | ❌ island 순환 |
| **2.3.1** 3회 플래시 | | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **2.4.7** 포커스 보임 | | ✅ | ✅(수정) | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| **2.4.11** 포커스 가려지지 않음 (AA, 2.2 신규) | sticky/오버레이에 가려지면 안 됨 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ⚠️ (WCAG 범위 밖이지만 같은 취지) always-on-top 창이 다른 앱의 UI·포커스를 **가림** |
| **2.5.1** 포인터 제스처 | 멀티터치/경로 제스처 대안 | ✅ | ✅ | ❌ 스와이프 | ✅ | ✅ | ✅ | ✅ | — |
| **2.5.3** 이름에 보이는 레이블 포함 | | — | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ | — |
| **2.5.7** 드래그 동작 대안 (AA, 신규) | 단일 포인터 대안 | 🟡 얼굴 드래그 | ✅ | ❌ 스와이프/드래그 | ✅ | ✅ | ✅ | ✅ | 🟡 위젯 드래그 |
| **2.5.8** 타겟 크기 ≥24×24 (AA, 신규) | | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| **3.2.6** 일관된 도움말 (A, 신규) | | — | — | — | — | — | — | — | — |
| **3.3.7** 중복 입력 방지 (A, 신규) | | — | — | — | — | — | — | — | — |
| **3.3.8** 접근 가능한 인증 (AA, 신규) | 암호 인지 테스트 금지 | — | — | — | — | — | — | — | (로그인 도입 시) |
| **4.1.2** 이름·역할·값 | | 🟡 | 🟡 | 🟡 | 🟡 | ✅ | ✅ | ❌ nested | — |
| **4.1.3** 상태 메시지 | 포커스 없이 `role=status` | ❌ | ❌ | 🟡 | 🟡 | — | — | ❌ | — |

(2.4.11, 2.5.7, 2.5.8, 3.3.7, 3.3.8 은 WCAG 2.2 에서 추가, 4.1.1 Parsing 은 2.2 에서 삭제.)

### 이번 감사에서 고친 접근성 항목

- 얼굴 `.hint` 대비: α 0.38 → 0.56 (1.4.3). `--text-3` 토큰 α 올림 (다크 0.38→0.56, 라이트 0.38→0.64).
- 얼굴 페이지에 `<h1 class="sr-only">` 추가 (1.3.1 / 2.4.6).
- pill 포커스 링을 이중 링으로 교체 — 기존 60% 파랑 링은 대비 2.59:1 (1.4.11 실패).
- 상단 바 링크 타겟 64×17 → 최소 높이 24 (2.5.8).
- 데스크톱 notify 텍스트 이스케이프 (4.1.x 아님, 보안 — [10](10-audit.md)).

## 4.3 색 & 대비

계산표는 [01 §1.3](01-foundations.md) (`node design-bible/tools/contrast.mjs`). 핵심:

- **#2A92FE**: 어두운 배경(#070708) 위에서 6.37:1 (텍스트·그래픽 모두 통과). **흰 배경 위 텍스트 3.16:1 → 4.5:1 실패, 큰 글자(≥24px 또는 ≥18.66px bold)만 3:1 통과.** 라이트 배경(#f3f3f5) 위 그래픽 대비는 2.85 (<3:1 — 1.4.11 실패, 보더/아이콘으로 단독 사용 금지, `brand.text-on-light #1a66c8` 사용).
- **흰 눈 on #2A92FE 몸체**: 3.16:1 — 3:1 그래픽 기준은 넘지만 4.5:1 텍스트 기준은 아니다. 얼굴은 *캐릭터 일러스트*라 텍스트 대비 대상이 아니지만, **눈의 상태 변화(깜빡임·모양)를 의미 있게 쓰는 순간부터** 몸체/눈 대비가 정보가 된다 → 상태는 눈 모양 + 배지 + 텍스트로 이중 부호화 (§4.4).
- 라이트 테마 상태색(`#34c759`, `#ff9f0a` 등)은 **흰/연한 면 위 텍스트로 쓰지 않는다** — 장식 점/아이콘 + 진한 `--text` 레이블.

### 색약/색각 이상 시뮬레이션 (상태 팔레트)

Machado 외(2009) 행렬(심각도 1.0, 선형 sRGB)로 `state.*` 색을 변환하고 쌍별 CIE76 ΔE 를 계산 (`python3 design-bible/tools/cvd.py`). **ΔE<20 은 색만으로 구분 불가로 간주.**

| 쌍 | 정상 | 적색약(P) | 녹색약(D) | 청색약(T) |
|---|---:|---:|---:|---:|
| idle / listening | 21 | 18 | 20 | 10 | ⚠️
| idle / thinking | 55 | 14 | 9 | 63 | ⚠️
| idle / working | 11 | 8 | 9 | 4 | ⚠️
| idle / needs-approval | 139 | 133 | 143 | 78 |
| idle / success | 133 | 116 | 110 | 26 |
| idle / error | 125 | 92 | 121 | 126 |
| idle / sleeping | 61 | 55 | 65 | 36 |
| listening / thinking | 68 | 31 | 12 | 70 | ⚠️
| listening / working | 32 | 25 | 28 | 14 | ⚠️
| listening / needs-approval | 124 | 117 | 126 | 81 |
| listening / success | 114 | 101 | 93 | 19 | ⚠️
| listening / error | 119 | 80 | 105 | 131 |
| listening / sleeping | 46 | 42 | 49 | 41 |
| thinking / working | 49 | 6 | 18 | 61 | ⚠️
| thinking / needs-approval | 144 | 143 | 134 | 33 |
| thinking / success | 169 | 127 | 101 | 81 |
| thinking / error | 108 | 101 | 112 | 69 |
| thinking / sleeping | 86 | 65 | 56 | 33 |
| working / needs-approval | 147 | 139 | 151 | 76 |
| working / success | 144 | 123 | 118 | 30 |
| working / error | 129 | 98 | 129 | 124 |
| working / sleeping | 69 | 62 | 73 | 34 |
| needs-approval / success | 88 | 17 | 33 | 86 | ⚠️
| needs-approval / error | 60 | 49 | 27 | 53 |
| needs-approval / sleeping | 82 | 78 | 79 | 44 |
| success / error | 135 | 38 | 15 | 136 | ⚠️
| success / sleeping | 83 | 63 | 46 | 49 |
| error / sleeping | 85 | 38 | 56 | 90 |

ΔE<20 쌍: 9개

**해석**
1. `idle / listening / working` 은 **정상 시야에서도** ΔE 11–32 — 모두 파랑 계열이다. 의도된 것이다 (몸체는 항상 브랜드 파랑, 아이덴티티 유지 — [00 P5](00-philosophy.md)). 따라서 이 세 상태는 **눈 모양 + 몸 동작 + 배지 아이콘 + 텍스트**로만 구분하고, 색으로 구분한다고 쓰지 않는다 ([05](05-ai-agent-design.md)).
2. `success / error` 는 녹색약(D)에서 ΔE 15 — 고전적 적/녹 문제. **반드시 ✓ / ✕ 아이콘과 문구**를 같이 쓴다.
3. `needs-approval`(앰버) 은 다른 모든 상태와 ΔE≥17(P 에서 success 와 17) — 색이 거의 쓸 만하지만 역시 **배지 모양(⏸/손/물음표)** 과 텍스트가 필수.
4. 색을 바꿀 때마다 이 스크립트를 다시 돌린다 ([08](08-review-checklist.md)).

## 4.4 상태의 다중 부호화 (Redundant coding)

모든 상태 표시는 **최소 3중**: ① 모양/모션(눈·몸), ② 아이콘 또는 글리프, ③ 텍스트 레이블(스크린리더 포함). 색은 보조. (WCAG 1.4.1, HIG Motion "don't use motion as the only channel", GAG Basic: "no essential information conveyed by a fixed colour alone / by sounds alone".) 상세 표 → [05 §5.2](05-ai-agent-design.md).

## 4.5 키보드 & 포커스

- **모든 기능은 키보드로**. 오버레이(데스크톱)는 기본적으로 포커스를 받지 않으므로 **전역 단축키**(Ctrl+Alt+G 로 보이기/숨기기 ✅) 와 **트레이 메뉴**가 키보드/보조기기 진입점. 🔵 `Ctrl+Alt+A`(가칭) 로 "현재 승인 요청에 포커스" — 사용자가 원할 때만 포커스를 받는다.
- **포커스 링**: 레포 표준 `0 0 0 2px #000, 0 0 0 5px #5eb0ff` (어두운 면), 밝은 면은 `outline: 2px solid #0b5fcc; outline-offset: 2px`. 어떤 배경에서도 인접 색 대비 ≥3:1 (WCAG 1.4.11, 2.4.7) + 최소 2 px (2.4.13 AAA 참고). `:focus-visible` 사용, `outline: none` 단독 금지.
- 포커스 순서 = 시각 순서. `tabindex > 0` 금지. 숨은(접힌) 영역은 `inert`/`hidden`.
- **Roving tabindex**: 탭, 툴바, 라디오 그룹 ([03 §3.4](03-components-overlays.md)).
- **Esc**: 확장된 pill, 팝오버, 드로어(모달일 때)는 Esc 로 닫힌다.
- **단일 문자 단축키**(`S` 로 졸림)는 WCAG 2.1.4: 끌 수 있거나 *컴포넌트에 포커스가 있을 때만* 동작하게 🟡.
- 모달(승인 카드): APG Dialog — 열면 첫 포커서블(가능하면 **가장 덜 파괴적인 버튼**)로 이동, Tab 트랩, Esc 닫기, 닫으면 원래 요소로 복귀. `aria-modal="true"` 는 *실제로* 뒤를 막을 때만.
- 오버레이가 **다른 앱의 포커스 링을 가리지** 않게 한다 (WCAG 2.4.11): 얼굴/위젯은 사용자가 이동 가능, 화면 가장자리 스냅.

## 4.6 ARIA 규칙

1. **네이티브 먼저**: `<button>`, `<a>`, `<input>`. `div role=button` 은 금지 (✅ 감사에서 recorder 가 위반).
2. **이름 = 보이는 글자**를 포함 (2.5.3). 아이콘 전용은 `aria-label`.
3. **상태 알림은 별도 live region** 하나: `role="status"`(polite) / `role="alert"`(assertive, 에러·승인 필요에만). 컨트롤에 `aria-live` 를 붙이지 않는다. 같은 문장 반복 금지, **자동 순환·애니메이션 진행률은 알리지 않는다.**
4. 장식 SVG/이모지: `aria-hidden="true"` (+ `focusable="false"`).
5. 얼굴 `<svg>`/캔버스: `role="img"` + `aria-label` = **현재 상태 문장** ("Grok Bot, 생각하는 중"), 상태가 바뀔 때 label 갱신 + live region 으로 한 번만.
6. `aria-expanded`(펼침), `aria-selected`(탭), `aria-pressed`(토글), `aria-current`(현재 항목), `aria-busy`(작업 중) 를 *상태가 있는 곳에만* 사용.
7. `aria-modal`/`inert`/`dialog` 는 APG 패턴 그대로.

## 4.7 색각·시각·청각·운동·인지 체크

**시각**: 200% 확대·텍스트 간격 변경에서 잘리지 않을 것(고정 높이 pill ⚠️ → `min-height`), 최소 본문 ≥14–15 px(agent-white-hat 규칙: 축소 시 ≥15 px — [09](09-references.md)), 고대비 모드(`forced-colors`) 에서 경계·텍스트 유지, 투명도 줄이기 대응.

**전정기관/광과민**: [02 §2.8](02-motion.md). 3회/초 초과 플래시 금지, 큰 면의 이동·줌·패럴랙스 금지(reduced), 지속 진동의 0.2 Hz 근방 진폭 최소화.

**청각**: 소리 알림이 있다면 **시각 동등물**, 음성(TTS)은 자막/텍스트 동시 표시, 볼륨 분리(효과/음성) (GAG Basic·Intermediate).

**운동**: 타겟 ≥24 px(AA)·권장 44 px, 드래그 대안(2.5.7), **길게 누르기/연타/정밀 타이밍 요구 금지** (GAG Intermediate: avoid repeated inputs / holding), 호버 의존 금지, 오버레이 위치 재배치 허용 (GAG: "Allow interfaces to be moved/resized").

**인지**: 간결한 말 (06장), 자동 순환·자동 사라짐이 정보를 가져가지 않게 — **중요한 알림은 사용자가 닫을 때까지** 유지하거나 알림 기록에서 다시 볼 수 있게, 갑작스러운 움직임 금지 (GAG Advanced: "Avoid any sudden unexpected movement or events"), 모달리티 간 일관성.

## 4.8 게임/인터랙티브 접근성에서 가져올 것

얼굴은 "게임 캐릭터" 같은 *인터랙티브 라이브 엔티티*이므로 Game Accessibility Guidelines(gameaccessibilityguidelines.com, Full list 열람) 를 직접 적용한다:

| GAG 항목 (등급) | 우리 적용 |
|---|---|
| Provide an option to turn off / hide background movement (Intermediate, 인지·시각) | **"장식 모션 끄기"** 토글 — OS reduced-motion 과 별개로 앱 설정 🔵 (Modus 의 ambient-motion 토글 선례 — [09](09-references.md)) |
| Allow interfaces to be resized / rearranged (Intermediate) | 얼굴 크기 슬라이더, 오버레이 위치 이동 ✅(위치) 🔵(크기) |
| Avoid any sudden unexpected movement (Advanced) | 알림이 올 때 얼굴이 갑자기 튀지 않음: anticipation → 이동 |
| Ensure no essential information is conveyed by text alone / sound alone / colour alone (Basic/Intermediate) | §4.4 3중 부호화 |
| Provide separate volume controls (Basic) | 에이전트 음성·효과음 분리 |
| Allow controls to be remapped (Basic) | 전역 단축키(Ctrl+Alt+G) 변경 가능하게 🔵 |
| Include an option to adjust the game speed (Basic) | **모션 속도/감도 슬라이더** (spring 시간 스케일, 시선 추적 감도) 🔵 |
| Avoid flickering images and repetitive patterns (Basic) | ✅ |
| Do not make precise timing essential (Advanced) | 승인 요청은 **시간 제한 없음** |
| Include a cool-down period between inputs (Advanced) | 파괴적 승인 버튼은 연속 클릭으로 의도치 않게 실행되지 않게(0.5 s 지연 후 활성/되돌리기) |

Xbox Accessibility Guidelines (Microsoft) 는 열람했으나(아카이브 페이지) 항목별 매핑은 하지 않았고, 위 GAG 만 명시적으로 인용한다.

## 4.9 테스트 절차

### A. 자동 (PR 마다)

```bash
# 1) 토큰/대비 — 문서와 코드가 어긋나지 않는지
node design-bible/tokens/generate.mjs --check
node design-bible/tools/contrast.mjs
python3 design-bible/tools/cvd.py

# 2) axe-core (Playwright + Chrome) 로 모든 데모 페이지
python3 -m http.server 8765 &                       # 레포 루트에서
python3 design-bible/tools/axe-audit.py             # axe-report.json 생성
```

`axe-audit.py` 는 갤러리 + 7개 오버레이 + 얼굴 페이지를 열어 `wcag2a, wcag2aa, wcag21aa, wcag22aa, best-practice` 태그로 검사하고 위반 수를 요약한다. 이 레포의 현재 수치와 기준은 [10](10-audit.md).

### B. 수동 (자동이 못 잡는 것)

1. **키보드만**: 마우스 뽑고 Tab/Shift+Tab/Enter/Space/Esc/화살표만으로 모든 기능. 포커스가 보이는가? 갇히는 곳은?
2. **스크린리더**: NVDA(Windows) + Firefox/Chrome, 또는 VoiceOver(macOS/iOS). 상태 변화가 *한 번만* 읽히는가? 이름이 보이는 글자와 같은가?
3. **200% / 400% 확대**, 텍스트 간격 북마클릿(1.4.12), 320 px 너비.
4. **OS 설정 토글**: 애니메이션 끄기, 투명 효과 끄기, 고대비(Windows 대비 테마), 다크/라이트.
5. **색각**: Chrome DevTools → Rendering → *Emulate vision deficiencies* (적/녹/청/무채색) 로 모든 상태를 눈으로 구분.
6. **포인터 대안**: 드래그/스와이프 기능을 한 번의 클릭으로 대체할 수 있는지(2.5.7).
7. **오버레이(데스크톱)**: 관리자 권한 창·풀스크린 앱·다중 모니터·DPI 150%/200%·집중 지원 켜기 상태에서 확인 (실제 Windows 필요 — *이 바이블 작성 환경에서는 검증하지 못함*).
8. **인지**: 새 사용자 3명에게 5분 시연 후 "지금 에이전트가 뭘 하고 있나?"를 물어 상태를 맞히는지.

### C. 기록
PR 설명에 "자동 도구 통과 + 수동 항목 번호 + 미검증 항목"을 적는다 ([08](08-review-checklist.md)). *"자동 검사 통과"를 "접근성 적합"이라고 쓰지 않는다* — ji-hun-git.github.io `AGENTS.md` 의 규칙과 같음.
