# 05 · AI 에이전트 디자인

얼굴(`/face`)은 장식이 아니라 **에이전트의 상태 표시기**다. 이 장은 (1) 상태 8종의 눈·몸 애니메이션 명세, (2) 투명성·통제·동의·신뢰·오류·음성·선제성 규칙, (3) HAX 18 가이드라인의 UI 매핑을 정의한다.

범례: ✅ 지금 코드에 있음 · 🔵 제안(아직 없음). **현재 구현된 것은 idle(시선·깜빡임·호흡·방황), sleeping, hover 확대, 클릭 bounce, 빠른 커서 jiggle 뿐이다.** 나머지 상태는 이 바이블이 정의하는 *설계 계약*이며, 구현 시 이 표를 기준으로 한다.

---

## 5.1 설계 원칙 (에이전트 한정)

1. **상태는 항상 읽힌다** — 사용자가 "지금 에이전트가 뭘 하고 있나?" 를 3초 안에 답할 수 있어야 한다. (Apple HIG Generative AI: "specific, reassuring feedback during generation… instead of 'Processing…'".)
2. **통제권은 사용자에게** — 중지·거절·되돌리기가 항상 보이고 안전하다. (HIG: "Keep people in control"; HAX G8/G9.)
3. **되돌릴 수 없는 일은 허락을 먼저** — "Avoid automating destructive actions… and actions that are hard to undo" (HIG). 읽기는 묻지 않고, 되돌릴 수 있는 쓰기는 기록+undo, 되돌릴 수 없거나 외부로 나가는 일은 개별 확인 (ai-agent-building-kit `agent-ux-design.md` 의 결정 규칙).
4. **AI 임을 숨기지 않는다** — "Never trick someone into thinking they're interacting with… a human" (HIG). 귀여운 얼굴은 *캐릭터*이지 *사람 흉내*가 아니다. 문구도 감정을 주장하지 않는다 (§5.9).
5. **신뢰는 보정(calibration)의 문제** — 많이 믿게 하는 게 목표가 아니라 *맞게* 믿게 하는 것 (Google PAIR: ability · reliability · benevolence).
6. **조용한 것이 기본** — 선제적 개입은 드물게, 끄기 쉽게, 맥락에 맞게 (HAX G3, HIG Live Activities "make it easy to turn them off").

## 5.2 에이전트 상태 표

우선순위(높음→낮음): **error > needs-approval > listening > working > thinking > success > idle > sleeping**.

> **몸체는 언제나 브랜드 파랑 `#2A92FE`.** 상태는 눈·몸 동작·배지·텍스트로 표현한다 (아이덴티티 보호 + 색약 안전 — [04 §4.3](04-accessibility.md)). 몸 색을 빨강/초록으로 바꾸지 않는다.

사용하는 기존 노브 (face.js): `gaze{x,y}`(눈 위치, 최대 `eyeTravel` 34), `eyeOpen`(짧은 축 스케일 0.04–1.15), `sleepy`(0–1: 짧은 축 ×0.75, 긴 축 ×0.38, 아래로 10 처짐), `widen`(hover 1.09), `lean/rot`(몸 이동 9, 회전 4.5°), `sqX/sqY`(squash), breath 3.6 s, blinker(2.4–6.5 s).

| 상태 | 눈 | 몸 | 배지 (모양 · 색 토큰) | 텍스트 (KO / EN) | 상태 | 구현 |
|---|---|---|---|---|---|---|
| **idle** | 커서 추적(gaze spring `gentle`), 깜빡임 2.4–6.5 s, 22% 이중 | breath 3.6 s, lean 9/4.5° | 없음 | "대기 중" / "Idle" | 기본 | ✅ |
| **sleeping** | `sleepy→1` (눈이 짧은 대시, 10 처짐), 깜빡임 없음 | breath 유지, lean 0 | 없음 (선택: 작은 "z" 글리프, 정적) | "절전 대기" / "Resting" | idle 12 s 후, 움직임·이벤트에 즉시 깨어남. **작업 중이거나 승인 대기 중엔 절대 안 잠** | ✅ |
| **listening** | 눈 확대 `widen 1.12`, `eyeOpen 1.08`, **시선을 입력 방향(마이크/입력창)에 고정** (커서 추적 중지), 첫 600 ms 깜빡임 억제 | 살짝 앞으로: `lean y +4`, 호흡 유지 | 🎙 마이크 글리프 + 레벨 막대(정적 3칸 폴백) · `state.listening #5EB0FF` | "듣는 중" / "Listening" | 사용자가 말하거나 입력 중. 입력이 끝나면 600 ms 후 해제 | 🔵 |
| **thinking** | `eyeOpen 0.85`(눈꺼풀 살짝 내림), 시선이 **위-왼쪽 근처 2점 사이를 1.6–2.8 s 마다 천천히 이동**(saccade, gentle spring), 깜빡임 정상 | 정지 (breath 만) | `…` 점 3개 — **불투명도 파동**만 (위치 이동 없음) · `state.thinking #BF5AF2` | "생각 중" → 8 s 후 구체화 "자료 찾는 중…" / "Thinking" | 응답 지연 **300 ms 초과 시에만** 표시 (깜빡임 방지) | 🔵 |
| **working** | `eyeOpen 0.9`, 시선이 **배지/pill 쪽 아래-중앙**으로 고정, 깜빡임 빈도 절반 | 정지. **단계 완료마다** 아주 작은 끄덕임 1회 (`sqY.velocity −1.2`) — 초당 최대 1회 | 진행 링 또는 `3/6` 숫자 · `state.working #0A84FF` | "작업 중 · 3/6 · 파일 정리" / "Working · 3 of 6" | 단계 수 알면 **단계+현재 행동**, 모르면 행동만. **가짜 진행률 금지** | 🔵 |
| **needs-approval** | **승인 카드 방향으로 시선 고정**, `eyeOpen 1.05`, 깜빡임 정상. 눈을 5° 위로 기울임(질문) | 등장 순간 **예고 동작(anticipation) 1회**: `sqY −2.0`(살짝 숙임) → 복귀. 이후 정지 | **사각 둥근** 배지 `⏸`/손 글리프 (다른 상태는 원형 → 모양으로 구분) · `state.needs-approval #FFB020` | "승인 필요 · 파일 12개 삭제" / "Approval needed" | 링 맥동 **최대 3회 후 정지** (WCAG 2.2.2, 잔소리 방지). **시간 제한 없음, 포커스 훔치지 않음, 소리 반복 없음** | 🔵 |
| **success** | `eyeOpen 0.35` + 위로 기울임 = **웃는 눈**(happy squint) 700 ms 유지 후 복귀 | `bounce()` 70% 강도(기존 squash). Expressive 1회만 | ✓ 체크 · `state.success #30D158` | "완료" / "Done" (+ 결과 요약 + 되돌리기) | 2.5 s 후 idle 로 복귀, 결과는 pill/기록에 남음 | 🔵 (bounce ✅) |
| **error** | 눈 **처짐**: `sleepy 0.35` 블렌드 + 처짐 10, 시선은 배지 쪽 아래. 깜빡임 느리게 | 몸 **−3° 기울임**, `gentle`(ζ1.00) 로 부드럽게 — **흔들림(shake) 없음, 몸 색 유지** | ✕ 또는 ! · `state.error #FF453A` | "실패 · 원인 한 줄 · 다시 시도" / "Failed" | **사용자가 닫거나 재시도할 때까지 유지.** 자동 사라짐 금지 | 🔵 |

상세 규칙
- **전환 최소 체류**: 300–400 ms 이하로 상태가 깜빡이지 않게 디바운스. 단 `error`/`needs-approval` 은 즉시.
- **전환 모션**: 기존 spring 만 사용 — gaze `gentle`, 깜빡임 `face-blink`, squash `face-squash` ([02 §2.3](02-motion.md)). 새 상태 때문에 새 spring 을 만들지 않는다.
- **needs-approval 중 깜빡임/방황/졸림 억제**, 사용자의 *결정*이 주인공.
- **동시 상태**: 우선순위 최상위만 얼굴에, 나머지는 pill 의 minimal 점/리스트에 ([03 §3.2](03-components-overlays.md)).
- 각 상태는 **스크린리더 문구**가 있다 (§5.2 표의 텍스트). 상태가 바뀔 때 `role="status"` 영역에 **한 번** 알린다. `error`/`needs-approval` 만 `role="alert"`.

### Reduced motion 변형

| 상태 | 일반 | reduced |
|---|---|---|
| listening | widen + 앞 기울임 + 레벨 막대 | 배지+텍스트만, 눈 모양 변화는 즉시(전환 없음) |
| thinking | 시선 saccade + 점 파동 | 시선 고정(위-왼쪽), 점 정적 `…` |
| working | 단계마다 끄덕임 | 끄덕임 없음, 텍스트 `3/6` 만 |
| needs-approval | 예고 동작 + 링 맥동 | 즉시 시선 이동, 링 맥동 없음, 배지 정적 |
| success | bounce + 웃는 눈 | 웃는 눈으로 즉시 교체 + ✓ |
| error | 처짐 + 기울임 | 즉시 처짐(전환 없음), 기울임 0 |

### 상태 기계

```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> sleeping: 12s 무입력 (작업 없음)
  sleeping --> idle: 움직임/이벤트
  idle --> listening: 입력 시작
  listening --> thinking: 입력 종료 (+600ms)
  thinking --> working: 첫 도구 호출
  working --> working: 단계 완료 (끄덕임 ≤1/s)
  working --> needs_approval: 되돌릴 수 없는 행동 직전
  needs_approval --> working: 승인
  needs_approval --> idle: 거절 → 보고
  working --> success: 완료
  working --> error: 실패
  thinking --> error: 실패
  success --> idle: 2.5s
  error --> idle: 닫기 / 재시도 → working
  note right of needs_approval: 포커스 훔치지 않음<br/>시간 제한 없음<br/>소리 1회
```

### 구현 계약 (제안 API)

```js
// face.js — 🔵 제안. 기존 window.botFace = { bounce, setSleepy } 를 확장.
botFace.setState("working", { step: 3, total: 6, label: "파일 정리" });
// 규칙: 우선순위 낮은 상태는 큐/무시, 같은 상태 재호출은 label 만 갱신(애니메이션 재시작 금지),
//       reduced-motion 이면 spring.snap(), 상태 문장은 onState 콜백으로 live region 에 1회 전달.
```

## 5.3 투명성

| 요소 | 규칙 | 근거 |
|---|---|---|
| **무엇을 할 수 있나 / 한계** | 첫 실행에 1줄 + 입력창 옆에 상시 한 줄. 푸터·아이콘 뒤에 숨기지 않음 | HAX G1·G2, HIG "Set clear expectations", 빌딩 키트 rule 1 |
| **AI 표시** | 에이전트가 만든 모든 메시지/알림에 출처 표시 (예: pill 에 `Grok Bot` 레이블) | HIG "Communicate where your app uses AI" |
| **계획 미리보기** | 길거나 중요한 작업은 단계 목록을 먼저 (진행/수정/직접 하기) | 빌딩 키트 rule 4 |
| **진행 상황** | 단계 단위 + 구체적 문장. 모르면 아는 만큼만 | HIG "specific feedback", rule 5 |
| **이유(explainability)** | 결정의 *입력*을 보여준다("당신이 X 라고 해서 Y 했어요") — 추론 과정 전문(chain-of-thought) 노출 금지 | HAX G11, 빌딩 키트 rule 12 |
| **출처(근거)** | 주장 단위 인용, 근거 없으면 모른다고 말하고 다음 행동 제안 | 빌딩 키트 rule 10–11 |
| **신뢰도 표시** | 숫자 % 대신 *행동과 묶인* 몇 개 범주(확실/확인 필요/모름) | PAIR, 빌딩 키트 |
| **행동 기록** | 시간·도구·인자·결과·승인자(사용자/정책/자동) — 열람·내보내기 | 빌딩 키트 rule 14, G11 |
| **데이터** | 어떤 데이터를 쓰는지, 로컬/서버 구분, 최소 수집, 끄기 | HIG "Ask permission before using personal information" |

## 5.4 통제 (Control)

- **Stop**: 항상 보임, 안전함 — *도구 호출 경계*에서 멈추고 "무엇이 끝났고 무엇이 안 됐는지" 보고 (빌딩 키트 rule 7, HAX G8).
- **Undo/Edit/Retry/Adjust** 를 결과 옆에 (HIG: "surfacing controls like Edit, Undo, Retry, or Adjust near generated content"), 되돌리기 가능 시간 명시("되돌리기 15분").
- **글로벌 컨트롤**: 에이전트 on/off, 자율성 단계, 얼굴/pill/위젯 개별 숨김, 알림 종류별 끄기, 전역 단축키 (HAX G17) — 현재 트레이 메뉴에서 island/widgets/face 토글 ✅, 단축키 Ctrl+Alt+G ✅.
- **자율성 단계** (작업 종류별, 보수적 기본값 🔵): ① 관찰/제안만 ② 계획 제안 ③ 확인 후 실행(기본) ④ 자동 실행(되돌릴 수 있는 범위에서만).
- **파괴적 승인 버튼**은 처음 0.5 s 비활성 또는 되돌리기 제공 (연타 방지 — GAG Advanced "cool-down period").

## 5.5 동의 · 승인 카드 (Consent card)

```
┌────────────────────────────────────────────┐
│ ⏸  승인이 필요해요                          │  ← role=alertdialog 가 아니라 비모달 카드 (기본)
│                                            │
│  동작   파일 12개 삭제                      │  ← "무엇을" 동사+대상
│  대상   ~/Downloads/old-*.zip (1.8 GB)     │  ← mono, 정확한 값
│  결과   휴지통으로 이동 · 30일간 복구 가능   │  ← 되돌릴 수 있는가
│  이유   "다운로드 폴더 정리해줘" 요청 때문   │  ← 입력 기반 설명
│                                            │
│  [ 거절 ]   [ 내용 보기 ]   [ 삭제 승인 ]    │  ← 동사 레이블, 'OK' 금지
└────────────────────────────────────────────┘
```

- **정확한 행동·대상·결과**를 보여준다. 일반적인 "계속할까요? 확인/취소" 금지 (빌딩 키트 rule 8 — 반사적 클릭 유발).
- 버튼: **동사 레이블**("삭제 승인" / "거절"). 주 버튼 1개, 보조는 시각적으로 낮춤. 파괴적 동작의 주 버튼은 빨강이 아니라 **텍스트가 명확한 중립 강조**(색에 의존 금지).
- **초기 포커스**(모달일 때): 가장 덜 파괴적인 버튼 ("거절"). APG Dialog: "focus on the least destructive action".
- **포커스를 훔치지 않는 것이 기본**: 비모달 카드 + 얼굴 배지 + pill. 사용자가 `Ctrl+Alt+A`(제안) 또는 클릭으로 카드에 진입.
- **승인 피로 방지**: 개별 명령 대신 **계획 단위**로 한 번 승인, 읽기 전용은 묻지 않음, 반복 승인은 **범위가 한정된 상시 허용**("이 폴더에서 파일 편집, 이번 세션") (빌딩 키트 rule 9; 해당 문서의 통계 수치는 *volatile* 로 표시되어 이 바이블이 직접 검증하지 않았으므로 인용하지 않는다).
- 결정 후: 결과를 한 줄로 확인("12개를 휴지통으로 이동했어요 · 되돌리기"), 얼굴은 working/success 로 전환.
- **타임아웃 없음.** 응답이 없으면 *조용히 기다린다*(배지 정적). 에이전트가 임의로 "시간 초과 → 자동 승인" 금지.
- 자격 증명/비밀번호는 **채팅/카드에 입력받지 않는다**: 사용자가 직접 입력하는 takeover (빌딩 키트 rule 17).

## 5.6 신뢰 · 오류

**신뢰 (PAIR)**: 신뢰 = ability(유능) · reliability(일관성) · benevolence(선의). *신뢰를 과하게 끌어올리지 말고 보정하라* — 에이전트가 틀릴 수 있는 지점(근거 없음, 높은 불확실성)을 정직하게 표시하면 장기 신뢰가 높아진다. 얼굴이 "확신에 찬" 표정을 지을 일은 없다(표정 어휘가 작음) — 대신 **텍스트와 근거**로 확신을 전달한다.

**오류 문구 공식** (빌딩 키트 rule 15, HIG "Help people improve requests when blocked"):
`무엇이 실패했나 · 지금 상태(무엇이 이미 됐나) · 다음에 할 수 있는 것`
> "결제 단계가 실패했어요: 카드가 거절됐어요. 주문은 만들어졌지만 결제는 되지 않았어요. [다른 카드로 다시 시도] [주문 취소]"

- 에러 모션은 **차분하게**: 처짐 + 기울임, 흔들기·번쩍임 없음, 몸 색 유지, 소리 없음(또는 1회 부드러운 톤 — 옵션).
- 같은 에러가 반복되면 같은 연출을 반복하지 않고 **한 줄 요약으로 접는다**("같은 오류 3회").
- 에러에서 *사용자를 탓하는 문구* 금지, 사과는 한 번만(과도한 사과는 신뢰를 깎는다 — 06장).
- 모델 오류(환각 가능성)는 HIG: "Raise awareness about and minimize the chance of hallucinations" — 사실 주장에는 근거, 없으면 모른다고.

## 5.7 음성 (Voice)

외부 음성 UI 가이드라인을 이 바이블 작성 중 직접 열람하지 못했으므로, 아래는 **프로젝트 원칙 + WCAG/GAG + HIG 에서 도출한 규칙**이다(🔵 설계 제안).

- 음성은 **항상 텍스트·시각 동등물과 함께**(자막). 소리만으로 전달 금지 (GAG Basic "Ensure no essential information is conveyed by sounds alone").
- **항상 보이는 마이크 표시**: 듣는 중에는 얼굴 listening + 마이크 배지. 사용자가 끌 수 있어야 하며 숨길 수 없음.
- 응답은 **짧게**(1–2문장 + "자세히 보기"), 긴 내용은 화면으로.
- **Barge-in**: 사용자가 말하면 에이전트 음성은 즉시 멈춘다.
- **긴급 이벤트는 음성을 반복하지 않는다** — 한 번 말하고 시각 알림으로 유지. (비공개 프로젝트에서 검증된 원칙 — [09](09-references.md))
- 음성 볼륨은 효과음/음성 **분리 조절** (GAG Basic).
- 음성 인식 결과는 **실행 전에 보여주고** 되돌릴 수 없는 행동은 음성 확인만으로 실행하지 않는다 (오인식 위험).

## 5.8 선제성 (Proactivity)

- **언제 개입하나** (HAX G3 "Time services based on context"): 사용자가 집중 중(타이핑, 전체화면, 화면 공유)일 땐 개입하지 않는다.
- **알림은 거의 안 한다**: 진짜 *새로운 정보*가 있을 때만 (HIG Live Activities: "Update a Live Activity only when new content is available").
- 선제적 제안은 **제안 → 사용자가 수락** 의 형태. 자동 실행은 되돌릴 수 있는 범위 + 사후 보고 + undo.
- 선제 기능은 **켜기 쉬운 만큼 끄기 쉬워야** 한다 (HIG: "make it easy for people to turn them off").
- **적응·변경 알림**: 에이전트 행동이 바뀌면(새 기능, 새 모델) 알린다 (HAX G14 "Update and adapt cautiously", G18 "Notify users about changes").
- 얼굴의 *idle 방황*(4 s 후 시선이 돌아다님)과 *졸림*(12 s)은 선제성이 아니라 **존재감** — 사용자의 작업을 방해하지 않는 진폭을 유지한다.

## 5.9 캐릭터 디자인 — 친근하되 속이지 않기

- **추상 유지**: 얼굴은 눈 2개(흰 캡슐)와 구름형 몸체뿐. 입·눈썹·피부·사실적 표정을 더하지 않는다. Mori 의 uncanny valley(IEEE Spectrum 에서 열람한 설명: 인간과 유사해질수록 호감이 올라가다 *거의 같지만 다른* 지점에서 급락)를 피하는 가장 안전한 방법은 *사람처럼 보이려 하지 않는 것*.
- **어휘가 작을수록 일관성**: 표현은 눈 모양·시선·squash 의 조합으로만. 새 표정이 필요하면 [02 §2.5](02-motion.md) 의 노브 안에서.
- **Disney 12원칙 중 쓰는 것**: squash&stretch(무게감), anticipation(승인 요청의 예고 동작), staging(시선으로 주의 유도), secondary action(호흡+lobe wobble), appeal(단순 실루엣).
- **감정을 주장하지 않는다**: "기뻐요/미안해요/걱정돼요" 같은 문구 금지(빌딩 키트 rule 20: 인간적 어휘는 신뢰를 *능력 이상으로* 부풀린다). 얼굴의 웃는 눈은 "완료"라는 *상태*를 꾸며주는 것이지 감정 선언이 아니다.
- **시선 = 의도**: 눈이 어디를 보는지는 에이전트가 *무엇에 주의를 두는지*를 뜻한다. 사용자 커서를 따라가는 것(idle) 외에 *응답 불가능한 곳*(화면 밖, 사용자가 안 보는 곳)을 오래 쳐다보지 않는다.
- **프라이버시**: 커서/시선 추적은 *얼굴 창 안 좌표*로만 쓰고 저장·전송하지 않는다 ✅. 카메라·마이크 사용은 반드시 표시.

## 5.10 HAX 18 가이드라인 → UI 매핑

Microsoft *Guidelines for Human-AI Interaction* (Amershi 외, CHI 2019). 표 1 의 4단계 분류를 따르되 표에서 G7–G11 은 "When wrong" 그룹이다.

| # | 가이드라인 | 이 레포의 UI | 상태 |
|---|---|---|---|
| **Initially** | | | |
| G1 | Make clear what the system can do | 첫 실행 1줄 + 입력창 옆 능력 문장, pill 레이블 | 🔵 |
| G2 | Make clear how well it can do what it can do | 한계 문장, 신뢰도 3범주, "확인 필요" 표시 | 🔵 |
| **During interaction** | | | |
| G3 | Time services based on context | 집중/전체화면/발표 중 숨김 (DND 존중) | 🔵 ([03 W6](03-components-overlays.md)) |
| G4 | Show contextually relevant information | pill 은 *현재 작업*만, 데모 순환 금지 | ⚠️ 현재 순환 |
| G5 | Match relevant social norms | 존댓말/해요체 일관, 과한 친밀감 금지 ([06](06-writing-microcopy.md)) | 🔵 |
| G6 | Mitigate social biases | 얼굴은 성별·인종 신호가 없는 추상 형태 ✅; 문구에서 고정관념 회피 | ✅/🔵 |
| **When wrong** | | | |
| G7 | Support efficient invocation | 전역 단축키(Ctrl+Alt+G), 트레이, 얼굴 클릭 | ✅ |
| G8 | Support efficient dismissal | Esc, 닫기, 알림 종류별 끄기, 스누즈 | 🟡 |
| G9 | Support efficient correction | Edit/Undo/Retry, 계획 수정 | 🔵 |
| G10 | Scope services when in doubt | 모호하면 한 가지 질문, 점진적 축소(읽기 전용으로 강등) | 🔵 |
| G11 | Make clear why the system did what it did | "X 라서 Y" 한 줄 + 입력/근거 | 🔵 |
| **Over time** | | | |
| G12 | Remember recent interactions | 최근 작업 목록 / "방금 하던 일 이어서" | 🔵 |
| G13 | Learn from user behavior | 자주 승인하는 안전한 작업 → 정책 제안 | 🔵 |
| G14 | Update and adapt cautiously | 행동 변경 시 알림, 점진 적용 | 🔵 |
| G15 | Encourage granular feedback | 👍/👎 + "왜?" 한 줄 (선택) | 🔵 |
| G16 | Convey the consequences of user actions | "항상 허용" 선택 시 이후 동작을 문장으로 설명 | 🔵 |
| G17 | Provide global controls | 트레이 토글, 자율성 단계, 알림 설정 | 🟡 |
| G18 | Notify users about changes | 새 기능/권한 변경 시 pill + 기록 | 🔵 |

## 5.11 Shape of AI 패턴 → 이 레포

Shape of AI(shapeof.ai)의 분류(Wayfinders · Prompt actions · Tuners · Governors · Trust builders · Identifiers)를 열람했다. 우리의 대응 (각 분류의 설명은 이 문서의 요약·해석):

| 분류 | 의미 | 우리 구현 |
|---|---|---|
| **Wayfinders** | 시작을 돕는 안내(제안, 예시) | 첫 실행 제안 칩, 빈 상태 문구 |
| **Prompt actions** | 입력/실행 액션 | 입력창, 음성, 단축키 |
| **Tuners** | 결과·행동 조정 | 자율성 단계, 모션 속도, "다시/더 짧게" |
| **Governors** | 진행 통제 | Stop, 계획 승인, 승인 카드, 되돌리기 |
| **Trust builders** | 근거, 인용, 설명, 한계 | 출처 미리보기, 신뢰도 범주, 행동 기록 |
| **Identifiers** | AI 임을 표시하는 요소 | 얼굴 자체 + "Grok Bot" 레이블 + AI 표시 |

## 5.12 한눈에 — 에이전트 UI 체크 (요약)

- [ ] 상태 8종 모두 눈 + 배지 모양 + 텍스트 + ARIA 문구가 있다
- [ ] 되돌릴 수 없는 행동은 정확한 행동·대상·결과를 보여주는 카드 + 동사 버튼
- [ ] Stop 이 항상 보이고 안전하다
- [ ] 승인 대기는 포커스·소리·시간 제한 없이 **조용히** 기다린다
- [ ] 에러는 "무엇이/상태/다음 행동", 몸 색 변경·흔들림 없음
- [ ] 데모/가짜 데이터가 사용자 화면에 없다
- [ ] 음성은 텍스트 동등물 + 마이크 표시
