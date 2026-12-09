# 02 · Motion — spring, 지속시간, 변형, 안무, 예산, reduced-motion

범례: ✅ 구현됨 · 🟡 일부 · 🔵 제안 · ⚠️ 감사. 숫자는 전부 **실제 코드에서 읽거나 실제 솔버로 시뮬레이션한 값**입니다 (`node design-bible/tools/springs.mjs`).

---

## 2.1 모션의 세 가지 질문

1. **왜?** 상태 변화 / 공간 관계 / 피드백 / 즐거움 중 무엇인가. 답이 없으면 뺀다. (Emil Kowalski, Fluent 2 "Functional")
2. **얼마나 자주?** 하루 수백 번 → 애니메이션 없음 또는 ≤100 ms. 키보드로 시작한 동작은 *절대* 애니메이션하지 않는다 (Kowalski, Raycast 예). 드물게(첫 실행, 완료) → 표현적으로.
3. **얼마나 빨라야?** UI 반응은 ≈180–300 ms 감각 (Kowalski: "UI animations should generally stay under 300ms", 180 ms 드롭다운이 400 ms 보다 반응적으로 느껴짐). Spring은 시간이 아니라 *물리*로 정해지므로 아래 표의 "90% 도달" 을 기준으로 고른다.

## 2.2 두 가지 스킴: Expressive vs Standard

Material 3 의 motion physics 는 **expressive**(overshoot, 핵심 순간·히어로) 와 **standard**(최소 바운스, 실용 제품) 두 스킴을 두고, spring 은 **spatial**(위치·크기·회전·모서리 — overshoot 허용) 과 **effects**(색·투명도 — overshoot 금지) 로 나눕니다. 감쇠값 1 은 바운스를 완전히 없앱니다. (M3 "How it works: Springs")

이 레포의 적용:

| 맥락 | 스킴 | 이유 |
|---|---|---|
| `/face/`, 갤러리, 데모 페이지 | **Expressive** | 캐릭터·쇼케이스 — 즐거움이 목적 |
| 데스크톱 오버레이 (island, widgets) | **Standard** 🔵 | 사용자의 작업 공간에 상주 — 튀지 않는 것이 목적. 현재 island 는 `SPRING.island` ζ=0.63 (오버슈트 6.7%)를 그대로 사용 → `spatial-default` 를 ζ≥0.8 로 가진 desktop 프로필 권장 |
| 에이전트 상태 전환 ([05](05-ai-agent-design.md)) | 상태별 | 에러·승인 대기는 Standard(차분), 성공은 Expressive 1회 |

## 2.3 Spring 레지스트리 (실측)

`ζ` = damping ratio c/(2√(k·m)). ζ<1 → overshoot, ζ=1 → critically damped. "90% 도달" 이 *체감 속도*, "정착" 은 ±2% 안에서 속도가 멈추는 시간입니다.

| Spring | k | c | ζ | f (Hz) | 오버슈트 | 90% 도달 | 정착(±2%) | 쓰이는 곳 |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `SPRING.snappy` | 400 | 28 | 0.70 | 3.18 | 3.8% | 129 ms | 412 ms | tab-switchers 세그먼트, liquid-glass 라벨 폭, drawer 하이라이트, board Start→Stop 폭 |
| `SPRING.bouncy` | 320 | 16 | 0.45 | 2.85 | 20.1% | 112 ms | 742 ms | 버튼 눌림 squash (glass·recorder·board), drawer 트리 행, widgets 카드 |
| `SPRING.gentle` | 170 | 26 | 1.00 | 2.08 | 0.0% | 300 ms | 679 ms | 기본값: 위치/높이/Ticker/좌표 보간, face gaze·lean·rot |
| `SPRING.island` | 420 | 26 | 0.63 | 3.26 | 6.7% | 117 ms | 517 ms | Live Activity pill 폭/높이 (dot-collapse 모프) |
| `face.squash (sqX, sqY)` | 260 | 12 | 0.37 | 2.57 | 27.9% | 117 ms | 1000 ms | face/face.js 클릭 bounce |
| `face.jiggle` | 180 | 9 | 0.34 | 2.14 | 32.3% | 138 ms | 1396 ms | face/face.js 빠른 커서 → 어지러움 |
| `face.eyeOpen (blink)` | 520 | 30 | 0.66 | 3.63 | 5.5% | 108 ms | 458 ms | face/face.js 눈 깜빡임 |
| `face.sleepy` | 60 | 14 | 0.90 | 1.23 | 0.1% | 442 ms | 846 ms | face/face.js 졸림 블렌드 |
| `la.contentAlpha` | 500 | 40 | 0.89 | 3.56 | 0.0% | 154 ms | 325 ms | pill 내용 페이드 (opacity) |
| `drawer.width` | 260 | 26 | 0.81 | 2.57 | 0.9% | 188 ms | 529 ms | side-drawer 열림/닫힘 |
| `glass.lead / trail` | 300 | 22 | 0.64 | 2.76 | 6.8% | 142 ms | 604 ms | liquid-glass droplet 앞쪽 (trail 140/15) |
| `glass.wobble` | 260 | 9 | 0.28 | 2.57 | 39.8% | 108 ms | 1362 ms | liquid-glass 출렁임 |
| `tabs.spotlight` | 220 | 20 | 0.67 | 2.36 | 5.1% | 171 ms | 542 ms | tab-switchers 스포트라이트 |
| `tabs.rot (tilt)` | 180 | 12 | 0.45 | 2.14 | 20.3% | 150 ms | 983 ms | tab-switchers 기울기 카드 |
| `tabs.radial lead` | 380 | 26 | 0.67 | 3.10 | 5.2% | 129 ms | 521 ms | radial HUD (trail 170/18) |
| `board.chevron` | 320 | 16 | 0.45 | 2.85 | 20.1% | 112 ms | 742 ms | widget-board 쉐브론 |
| `board.swipe` | 300 | 24 | 0.69 | 2.76 | 4.2% | 150 ms | 475 ms | widget-board 스와이프 복귀 |
| `board.compass` | 90 | 8 | 0.42 | 1.51 | 22.9% | 208 ms | 1383 ms | widget-board 나침반 |
| `widgets.dial` | 120 | 10 | 0.46 | 1.74 | 19.5% | 183 ms | 1196 ms | widgets 다이얼 |

토큰 이름과 대응: `motion.spring.snappy|bouncy|gentle|island` ✅ 기존 프리셋, `face-squash|face-blink|face-sleepy|face-jiggle` (face.js 하드코딩값을 토큰화), `spatial-fast|default|slow`, `effects-default|slow` 🔵 (M3 방식 별칭). → [`tokens.json`](tokens/tokens.json) `motion.spring`.

### 어떤 spring 을 고를까

```mermaid
flowchart TD
  A{무엇을 움직이나?} -->|색·투명도·블러| E[effects: ζ≥0.85, 오버슈트 0\n→ gentle 또는 la.contentAlpha]
  A -->|작은 컨트롤 위치·크기| F[spatial-fast: snappy ζ0.70]
  A -->|pill·카드·패널 크기/위치| G[spatial-default: island ζ0.63\n데스크톱은 ζ≥0.8]
  A -->|서랍·시트 같은 큰 면| H[spatial-slow 170/22 ζ0.84 — 또는 drawer.width 260/26 ζ0.81]
  A -->|캐릭터 반응 squash| I[face-squash ζ0.37 — 캐릭터만]
  A -->|눈 깜빡임| J[face-blink ζ0.66 — 458ms 정착]
```

**규칙**
- **새 (k, c) 쌍을 만들기 전에** 위 표에서 고른다. 정말 필요하면 `ζ` 와 정착 시간을 계산해 이 표에 추가한다 (PR 체크리스트 [08](08-review-checklist.md)).
- 현재 레포에는 위 표처럼 **약 20종의 (k, c) 조합**이 흩어져 있다. 대부분 의미 있는 변주지만 `bouncy`(320/16) 와 `board.chevron`(320/16) 은 값이 같으니 프리셋을 재사용하고, `face.jiggle`(180/9)·`tabs.rot`(180/12)·`widgets.dial`(120/10) 처럼 가까운 값은 합치면 "느낌의 일관성"이 올라간다 🔵.
- **effects 에 overshoot 금지**: opacity 가 1 을 넘거나 색이 튀면 깜빡임/번쩍임으로 읽힌다 (WCAG 2.3.1 위험). `la.contentAlpha`(ζ0.89) ✅ 가 모범. 단 `widgets.dial`(ζ0.46) 같은 *각도/위치* 는 spatial 이라 OK.
- **중단 가능성**: `Spring` 은 위치+속도를 유지하므로 target 을 바꾸면 속도 연속으로 재조준된다 (M3: "handle gestures, interruptions, and retargeting seamlessly"). 진행 중인 모션을 `snap()` 하지 말고 `target` 만 바꾼다. (예외: reduced motion.)
- **솔버 안정성** ✅: `step()` 은 dt 를 1/120 s 이하로 서브스텝, 공유 루프는 dt 를 1/20 s 로 클램프 → 프레임 드랍에도 폭주 없음. 새 코드는 반드시 이 루프(`loop()`)를 쓴다.

## 2.4 지속시간 & easing 스케일 (CSS transition)

Spring 을 쓰지 않는 CSS transition·keyframe 용. 레포의 실제 사용 빈도: `cubic-bezier(0.34,1.56,0.64,1)` **24회**, `(0.22,1,0.36,1)` **10회**, `(0.34,1.3,0.64,1)` **6회**, 그 외 `ease`/`linear`.

| 토큰 | 값 | 용도 |
|---|---|---|
| `--dur-instant` | 0 ms | 키보드 시작 동작, reduced-motion |
| `--dur-fast` | 120 ms | hover, 눌림, 포커스 |
| `--dur-base` | 200 ms | 색/투명도 전환, 툴팁 (M3 default effects 200 ms 와 동일) |
| `--dur-slow` | 320 ms | 패널 열림 (Kowalski ≤300 ms 근방) |
| `--dur-deliberate` | 500 ms | 드물게: 첫 등장, 완료 연출 (M3 default spatial 500 ms) |
| `--ease-out-expo` | `0.22, 1, 0.36, 1` ✅ | 진입·크기 변화 — 감속, 오버슈트 없음 (**Standard**) |
| `--ease-overshoot` | `0.34, 1.56, 0.64, 1` ✅ | 눌림 복귀, 팝 (**Expressive**, 데모 한정) |
| `--ease-overshoot-soft` | `0.34, 1.3, 0.64, 1` ✅ | 약한 팝 |
| `--ease-m3-effects-default` | `0.34, 0.8, 0.34, 1` | M3 web 변환표 default effects |
| `--ease-m3-expressive-fast-spatial` | `0.42, 1.67, 0.21, 0.9` | M3 web 변환표 expressive fast spatial (350 ms) |
| (문서용) M3 standard spatial | `0.27, 1.06, 0.18, 1.0` | M3 변환표 standard fast/default/slow spatial = 350/500/750 ms. 데스크톱 Standard 스킴의 곡선 대안 (토큰 파일에는 넣지 않음) |

규칙:
- `transition: all` **금지**. 바꿀 속성만 나열 (Josh Comeau: "Animation is like salt… be really precise with the properties we animate").
- 애니메이션 속성은 가능하면 `transform`/`opacity` (합성 레이어). `width/height/border-radius` 스프링(pill)은 매 프레임 layout 을 유발하므로 *작은 요소·소수*에 한정 (현재 pill 이 그렇게 구현 — 허용).
- 진입은 ease-out, 퇴장은 진입보다 짧게(≈70%), 큰 요소일수록 길게, 작은 요소는 짧게 (Fluent 2 Duration: "larger elements more time").
- **top-level 전환(페이지/탭 큰 영역)은 이동 대신 빠른 페이드** (Fluent 2 "Top level").

## 2.5 Squash & stretch 와 캐릭터 모션

Disney 12원칙 중 이 레포가 쓰는 것: **squash & stretch**(무게·유연성, 단 *부피 보존*), **anticipation**(행동 전 준비 동작), **staging**(시선을 중요한 곳으로), **secondary action**(몸의 breath 위에 얹는 lobe wobble), **slow in/out**(spring 이 자동), **appeal**(단순한 실루엣).

| 파라미터 | 값 (face.js) | 규칙 |
|---|---|---|
| 클릭 bounce | `sqY.velocity -= 3.2`, `sqX.velocity += 2.4` → scaleY **0.88–1.03**, scaleX **0.975–1.089**, 면적(sx·sy) **0.96–1.007** | 부피 ±5% 이내 유지 ✅. 새 반응도 `sx·sy≈1` 이 되게 (`squashStretch(v)` 는 `[1+s, 1/(1+s)]` 로 정확히 보존) |
| 눈 hover 확대 | `widen 1.09` | 캐릭터 외 UI 의 눌림/hover 변형은 ±8–15% 이내 |
| 호흡 | 주기 3.6 s, 진폭 3.2 단위(viewBox 544 폭의 0.6%) | 진폭 키우지 말 것 (§2.8) |
| lobe wobble | `sin(t·1.35)` 진폭 2.6, `sin(t·0.8)` 진폭 1.4 | 장식 2차 모션. reduced → 0 ✅ |
| 깜빡임 | 닫힘 90 ms, 열림 spring 520/30, 간격 2.4–6.5 s, 22% 이중 | 사람 평균과 비슷한 리듬. 에이전트 상태에서는 §05 표대로 변조 |
| 눈 이동 | 최대 34 단위, 시선 포화 거리 420 px, gaze spring `gentle` | 눈이 몸 밖으로 나가지 않게 한계 유지 ✅ |

## 2.6 안무 (Choreography)

Fluent 2: 시선 이동은 **stagger**(짧은 오프셋), 중요한 것은 더 크고 길게, 덜 중요한 것은 묶어서 동시에, 안무가 길면 "싸구려처럼" 보인다.

**Live Activity pill dot-collapse** (`live-activity.js`, ✅ 현재 구현):

```mermaid
sequenceDiagram
  participant C as content (alpha spring 500/40)
  participant P as pill (w,h spring island 420/26)
  Note over C,P: ① collapsing — 내용 페이드 아웃 + 14px 점으로 수축 (점 근접 3px 또는 0.6 s 상한)
  C->>C: alpha → 0 (≈150ms 90%)
  P->>P: w,h → 14px  (근접 3px 이내 또는 최대 0.6s)
  Note over P: ② dot — 0.09 s 정지
  Note over P: ③ 내용 교체 + 새 크기 측정
  P->>P: w,h → 새 크기 (overshoot ≈6.7%)
  C->>C: 0.08 s 뒤 alpha → 1
  Note over P: ④ settled(위치 오차 <0.5px) 또는 1.2s 상한 → idle
```

규칙 🔵: ① 모프 중 들어온 새 요청은 큐에 넣고 *마지막 것만* 반영(현재 `pending` 이 이미 그렇게 동작 ✅). ② 모프 총 시간 상한 ≈ 1.2 s (코드 상수) — 알림이 연속으로 와도 사용자가 "계속 출렁인다"고 느끼지 않게 **최소 체류 시간**(데스크톱 ≥ 6 s, `autoCycle: 6` ✅)을 둔다. ③ 호버/포커스 중에는 모프하지 않는다 (`expanded` 일 때 autoCycle 정지 ✅).

## 2.7 60 fps 예산

16.7 ms/프레임 중 **우리 JS 는 ≤ 4 ms**, 나머지는 스타일·레이아웃·페인트·합성에 남긴다.

실측 (headless Chrome, 소프트웨어 렌더링 클라우드 박스, rAF 콜백 안의 JS 시간만 — 합성·페인트 제외, 마우스 이동 중):

| 페이지 | 평균 | p95 | 최대 |
|---|---:|---:|---:|
| face (120점 outline 재생성 + setAttribute) | 0.31 ms | 0.40 ms | 3.40 ms |
| live-activity | 0.10 | 0.20 | 1.90 |
| tab-switchers | 0.10 | 0.20 | 0.30 |
| liquid-glass | 0.16 | 0.20 | 0.30 |
| widgets (15 카드) | **0.91** | 1.20 | 1.70 |
| voice-recorder | 0.23 | 0.30 | 0.50 |
| widget-board | 0.17 | 0.30 | 0.40 |
| side-drawer | 0.10 | 0.20 | 0.30 |

JS 비용은 예산의 ~5% 이하로 매우 여유롭다. **병목은 JS 가 아니라 합성/페인트(특히 `backdrop-filter`, 큰 SVG 필터)** 이므로 그 부분은 DevTools Performance 패널의 *Rendering → Frame rendering stats* 로 실기기에서 측정해야 하고, 이 바이블은 그 측정값을 갖고 있지 않다.

규칙:
- 루프 하나(`loop()`)를 공유, 요소별 `requestAnimationFrame` 금지. dt 로 frame-rate 독립 ✅.
- 화면 밖/숨김 → 루프에서 제외. 브라우저는 숨겨진 탭의 rAF 를 멈추지만, **Electron 은 `backgroundThrottling: false` ✅ 로 설정돼 있어 숨긴 창에서도 계속 돌 수 있다** (공식 문서 확인 필요 — 미검증) → 🔵 창 hide 시 IPC 로 `loop` 정지.
- `will-change` 는 실제로 움직이는 요소에만, 끝나면 제거.
- 레이아웃 읽기(`getBoundingClientRect`)를 프레임 안에서 쓰기와 섞지 않기 (pill 은 `measure()` 를 상태 변경 시에만 호출 ✅).
- 저사양/배터리: `navigator.getBattery()` ✅ 가 이미 있으니 배터리 절약 모드에서 glass→solid, wobble 끄기 🔵.

## 2.8 Reduced motion & 전정기관 안전

OS 설정 위치 (MDN): Windows 11 *설정 > 접근성 > 시각 효과 > 애니메이션 효과*, macOS *손쉬운 사용 > 디스플레이/동작 > 동작 줄이기*.

원칙: **모션을 줄이되 정보는 줄이지 않는다.** Apple HIG Motion: 모션을 중요한 정보의 *유일한* 전달 수단으로 쓰지 말 것 / Accessibility: Reduce Motion 시 "자동·반복 애니메이션 — 줌, 스케일, 주변부 모션"을 줄일 것.

| 효과 | reduced-motion 처리 | 현재 |
|---|---|---|
| spatial spring (위치·크기) | `snap()` 즉시 이동 + 필요하면 ≤120 ms 페이드 | live-activity ✅, drawer ✅, tabs ✅, glass ✅, recorder ✅ / **widgets·widget-board ❌ (reduced 분기 없음)** |
| overshoot·bounce | 제거 | face `bounce()` ✅ |
| 반복 장식 (breath, lobe wobble, float, blink, wander) | 0 / 정지 | face ✅ (`motion=0`, 깜빡임·방황 off) |
| 시선 추적 | 유지(작은 이동) + lean/rot 0 | face ✅ |
| 무한 CSS 루프 (spinner, EKG, bars, 비, 김) | 정지 또는 정적 아이콘. **진행 중** 이라는 정보는 텍스트로 | 전역 CSS 규칙 ✅ (`animation-iteration-count:1`, 0.001ms) — 단, 스피너가 사라져 "로딩 중" 정보가 없어지는 곳은 텍스트 대체 필요 ⚠️ |
| auto-cycle (pill 13종 순환) | 정지, 사용자가 넘김 | ⚠️ reduced 에서도 계속 순환; 데스크톱에는 일시정지 UI 없음 |
| parallax tilt, 큰 면 이동 | 제거 | tab-switchers tilt ✅ reduced 분기 있음 |
| 3회/초 초과 깜빡임 | 금지 (WCAG 2.3.1 A) | 해당 없음 (가장 빠른 loop 가 heartbeat 1.1 s) ✅ |

**전정기관 주의 — 0.2 Hz 근처의 지속 진동**: Apple HIG Motion(visionOS 항목)은 "주파수 약 0.2 Hz 의 지속적 진동은 사람이 매우 민감하다 — 진폭을 낮게" 라고 한다. 얼굴의 호흡은 0.28 Hz(3.6 s), lobe wobble 중 하나는 0.215 Hz(`sin(1.35 t)`, 주기 4.65 s). 진폭이 몸 크기의 ~0.5% 로 매우 작아 문제 수준은 아니지만 **진폭을 키우지 말 것**, reduced-motion 에서는 0 으로 ✅.

**WCAG**: 2.2.2 Pause, Stop, Hide (A) — 5초 넘게 자동 시작하는 움직임/자동 갱신은 일시정지 수단. 2.3.1 Three Flashes (A). 2.3.3 Animation from Interactions (AAA) — 상호작용이 일으키는 모션은 끌 수 있게.

🔵 구현 패턴 (JS 스프링 + CSS 한 번에):

```js
// shared/motion.js watchReducedMotion 가 이미 있다. 전역 상태를 한 곳에 두고 구독한다.
import { watchReducedMotion } from "../../shared/motion.js";
let reduced = watchReducedMotion((v) => (reduced = v));
const go = (spring, target) => { spring.target = target; if (reduced) spring.snap(target); };
```

```css
/* 전역 안전망은 이미 shared/tokens.css 에 있다. 개별 컴포넌트는 '대체 표현'만 추가한다. */
@media (prefers-reduced-motion: reduce) {
  .la-pill { transition: none; }
  .spinner { animation: none; }
  .spinner::after { content: "진행 중…"; } /* 모션 대신 텍스트 */
}
```
