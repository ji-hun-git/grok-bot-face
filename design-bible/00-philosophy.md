# 00 · 철학 & 원칙 (Philosophy & Principles)

> 이 레포는 "움직이는 UI 모음"이자 **봇의 얼굴(아바타)** 이 사는 곳입니다. 예쁜 모션 데모에서 끝나지 않고, 실제 Windows 바탕화면 위에 항상 떠 있는 **오버레이**로 쓰이기 때문에 — 눈에 띄는 것보다 **방해하지 않는 것**, 귀여운 것보다 **믿을 수 있는 것**이 더 중요합니다.

범례: ✅ 레포에 구현됨 · 🟡 일부 구현 · 🔵 이 바이블이 제안 · ⚠️ 감사에서 문제 확인(→ [10 감사](10-audit.md))

---

## 0.1 한 문장

**"부드럽고 물리적으로 느껴지되, 사람이 항상 주도권을 쥐고, 누구에게나 쓸 수 있고, 가짜 정보는 절대 보여주지 않는다."**

## 0.2 여덟 가지 원칙

| # | 원칙 | 의미 | 근거 |
|---|---|---|---|
| P1 | **Purposeful motion** (목적 있는 모션) | 모든 애니메이션은 "상태 변화를 알린다 / 공간 관계를 보여준다 / 피드백을 준다 / (드물게) 즐거움을 준다" 중 하나여야 한다. 하루 수백 번 보는 것에는 애니메이션을 빼라. | Emil Kowalski "You Don't Need Animations" (목적·빈도·속도), Fluent 2 Motion "Functional", Apple HIG Motion "Add motion purposefully" |
| P2 | **Physical, not mechanical** (물리적인 느낌) | 위치·크기·회전은 spring(관성·감쇠)으로, 색·투명도는 overshoot 없는 spring/ease로. 한 솔버(`shared/motion.js`)만 쓴다. | M3 Motion physics: *spatial* 은 overshoot, *effects* 는 overshoot 금지 |
| P3 | **Overlay etiquette** (예의 바른 오버레이) | 항상 위에 떠 있는 UI는 손님이다. 포커스를 뺏지 않고, 클릭을 막지 않고, 전체화면 앱·발표·게임을 방해하지 않는다. | Apple HIG Live Activities ("정의된 시작과 끝이 있는 일에만", 광고 금지), Electron 창 레벨 문서 |
| P4 | **Accessible by default** (기본이 접근 가능) | 접근성은 마지막 점검이 아니라 토큰·컴포넌트의 기본값. 키보드·스크린리더·reduced motion·고대비·확대. | WCAG 2.2 AA, WAI-ARIA APG, Microsoft Inclusive Design ("Solve for one, extend to many") |
| P5 | **Human in charge** (사람이 주도) | AI 에이전트 UI는 "무엇을 하는지 보여주고, 언제든 멈출 수 있고, 되돌릴 수 있게, 중요한 행동은 먼저 묻는다". | Microsoft HAX G8·G9·G16·G17, Apple HIG Generative AI ("get permission before irreversible tasks") |
| P6 | **Honest by construction** (정직) | 데모/가짜 데이터를 실제처럼 보이게 하지 않는다. 아는 것·모르는 것·할 수 있는 것·없는 것을 분명히. | HAX G1·G2, Google PAIR "trust calibration", Apple HIG Generative AI ("never trick someone…") |
| P7 | **Character with restraint** (절제된 캐릭터) | 얼굴은 눈 두 개와 몸 하나로 모든 감정을 표현한다. 입·동공·그림자를 더하지 않는다. 표현은 *속도·크기·방향*으로. | 아바타 원본(`face/shape.js`), Disney 12 principles (squash & stretch, anticipation, staging, appeal), Mori "Uncanny Valley" |
| P8 | **Fast and calm** (빠르고 차분) | UI 전환은 ≤300 ms 감각, 시선을 훔치는 반복 모션 금지, 한 화면에 "주인공" 모션은 하나. | Emil Kowalski (180 ms vs 400 ms), Fluent 2 ("모션은 포커스된 요소에 한정") |

## 0.3 Do / Don't

### 모션
| ✅ Do | ❌ Don't |
|---|---|
| 위치·크기·회전은 `spatial` spring (ζ 0.45–0.7) | opacity/color에 overshoot spring (깜빡이거나 색이 튐) |
| 사용자 입력이 중단하면 **현재 속도를 유지한 채 새 target으로** 재조준 (Spring은 velocity 보존) | 진행 중 애니메이션을 끝날 때까지 기다리게 하기 |
| 키보드로 시작한 동작은 즉시 반영 (≤100 ms) | 단축키·화살표 이동에 전환 애니메이션 (Raycast 사례) |
| reduced motion이면 *위치 이동 → 짧은 페이드/즉시 전환* 으로 대체 | reduced motion에서 모션만 끄고 **정보도 같이 사라지게** 하기 |
| 한 번의 상태 변화 = 한 번의 모션 | 2 s 넘게 지속되는 장식 루프 (특히 ~0.2 Hz 진동) |

### 오버레이
| ✅ Do | ❌ Don't |
|---|---|
| 평소엔 click-through, 호버/포커스일 때만 입력 받기 | 투명 창이 뒤 앱의 클릭을 가로채기 |
| `showInactive()`로 띄우고 **포커스를 훔치지 않기** | 알림이 올 때마다 창 활성화 |
| 전체화면/발표/방해금지에서는 조용히 | `screen-saver` 레벨로 작업표시줄·전체화면 위까지 덮기 (현재 ⚠️) |
| 실제 데이터(시계·배터리·CPU·알림)만 | 데모 데이터("KE 023 → LAX 탑승 중")를 사용자 바탕화면에 순환 표시 (현재 ⚠️) |

### AI 에이전트
| ✅ Do | ❌ Don't |
|---|---|
| 상태를 *눈 + 라벨 + 색* 세 채널로 (색만 X) | 감정 표현만으로 상태를 전달 (스크린리더/색약 사용자 배제) |
| 되돌릴 수 없는 행동은 정확한 대상·결과를 보여주고 동사 버튼 ("메일 보내기") | "확인하시겠어요? [확인]" 같은 일반 확인창 |
| 에러 때도 얼굴은 브랜드 블루 유지, 눈의 방향·크기로 표현 | 에러에서 흔들기(shake)·빨간 깜빡임 |
| 사람 같은 척 하지 않기 (AI 라벨 유지) | 입·표정 추가로 "사람처럼" 보이게 하려는 시도 (uncanny) |

## 0.4 의사결정 순서 (충돌할 때)

```mermaid
flowchart TD
  A[안전·접근성] --> B[정직·사용자 통제]
  B --> C[방해하지 않음 · 오버레이 예절]
  C --> D[명료함 · 정보 위계]
  D --> E[성능 60fps · 배터리]
  E --> F[캐릭터·즐거움]
```

예: "눈이 반짝이는 연출"과 "reduced motion/전정기관 안전"이 충돌하면 앞쪽이 이긴다. "예쁜 glass"와 "대비 4.5:1"이 충돌하면 대비가 이긴다 (→ [01 §1.3, §1.7](01-foundations.md)).

## 0.5 이 레포의 디자인 정체성

- **얼굴 = 아바타 그대로.** `#2A92FE` 평평한 구름 모양 blob + 흰색 기울어진 캡슐 눈 두 개. 입·동공·외곽선·그림자(몸에는) 없음. 모든 감정은 눈의 *위치·두께·길이·기울기* 와 몸의 *squash·lean·breath* 로 (→ [05](05-ai-agent-design.md)).
- **다크 우선, 라이트 지원.** `shared/tokens.css` 가 두 테마의 단일 출처.
- **Pill은 검정.** Live Activity pill은 Dynamic Island처럼 불투명 `#000`; 색은 *내용*(아이콘·숫자)에만.
- **Glass는 컨트롤 층에만.** Apple HIG: Liquid Glass는 "controls and navigation" 층, content 층에는 쓰지 않는다 (→ [01 §1.7](01-foundations.md)).
- **한국어 우선, 영어 병기.** UI 문구는 [06](06-writing-microcopy.md) 규칙.

## 0.6 이 바이블 사용법

1. 새 컴포넌트 → [03](03-components-overlays.md)의 규칙과 [07 토큰](07-tokens.md)으로 시작.
2. 모션 값 고르기 → [02](02-motion.md)의 spring 표에서 고르고 **새 숫자를 만들지 말 것**.
3. PR 올리기 전 → [08 체크리스트](08-review-checklist.md) + `node design-bible/tools/contrast.mjs` + `design-bible/tools/axe-audit.py`.
4. 의심스러운 곳 → [10 감사](10-audit.md)에 이미 알려진 문제인지 확인.
