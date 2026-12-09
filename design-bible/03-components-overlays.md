# 03 · 컴포넌트 & 오버레이

범례: ✅ 구현됨 · 🟡 일부 · 🔵 제안 · ⚠️ 감사 항목([10](10-audit.md)). 상태 *의미*(색·아이콘·문구)는 [05](05-ai-agent-design.md), 접근성 상세는 [04](04-accessibility.md).

레포의 오버레이 7종: `live-activity` · `widgets` · `widget-board` · `tab-switchers` · `liquid-glass` · `side-drawer` · `voice-recorder` (`/overlays/*`) + 얼굴(`/face`) + 데스크톱 호스트(`/desktop`).

---

## 3.1 공통 원칙

1. **오버레이는 손님이다.** 사용자의 작업 위에 떠 있다. 포커스를 빼앗지 않고, 클릭을 가로채지 않고, 필요 없으면 사라진다. (→ §3.8)
2. **글래스는 컨트롤/내비 레이어에만.** 콘텐츠 레이어에는 쓰지 않는다 (Apple HIG Materials: Liquid Glass "forms a distinct functional layer for controls and navigation… above the content layer"; 콘텐츠 위에 글래스를 쌓지 말 것). ([01 §1.7](01-foundations.md))
3. **모든 상태는 색 + 모양/아이콘 + 텍스트** 중 둘 이상으로 (WCAG 1.4.1, HIG Motion "don't use motion as the only channel").
4. **모든 호버 동작에는 포커스 동등물이 있다** (WCAG 1.4.13, 2.1.1).
5. **모든 드래그/스와이프에는 단일 포인터 대안이 있다** (WCAG 2.5.7).
6. 같은 일을 하는 컴포넌트는 같은 spring ([02 §2.3](02-motion.md)).

## 3.2 Live Activity pill (`overlays/live-activity`)

기반: Apple HIG Live Activities. 이 레포는 이것을 **Windows 데스크톱의 에이전트 상태 표시줄**로 재해석한다.

### 크기·형태 (코드 실측)

| 상태 | 크기 | 모양 | 파일 |
|---|---|---|---|
| dot (모프 중간) | 14 × 14 | 원 | `live-activity.js` `startCollapse()` |
| compact | 높이 44, padding 8/16, `radius: 999px` | 알약 | `style.css` |
| expanded (hover) | min-height 64, padding 14/18, `radius: 36px` | 둥근 사각 | `style.css` `.is-expanded` |
| 배경 | `#000` 불투명 | | HIG: "Live Activities in the Dynamic Island use a black opaque background" ✅ |
| 아이콘 26 · 제목 15 · 보조 12.5 · 큰 숫자 24 | | | |

### 규칙 (HIG 원문 근거)

| # | 규칙 | HIG 근거 | 현재 |
|---|---|---|---|
| L1 | **시작과 끝이 있는 일**만 pill 로 (에이전트 작업, 타이머, 다운로드). 상시 정보판 금지 | "tasks and events that have a defined beginning and end… don't exceed eight hours" | ⚠️ 데스크톱 island 가 데모 13종을 계속 순환 |
| L2 | **광고·홍보 금지**, 관련 없는 내용 금지 | "Don't use a Live Activity to display ads or promotions" | ✅ |
| L3 | **민감 정보 금지**, 요약만 표시 후 앱에서 상세 | "Avoid displaying sensitive information… casual observers" | 🔵 화면 공유·발표 중엔 pill 내용 숨김 옵션 |
| L4 | **새 내용이 있을 때만 갱신** | "Update a Live Activity only when new content is available" | ⚠️ auto-cycle 은 내용이 *없는데* 바꿈 |
| L5 | 모든 애니메이션 **≤ 2 s** | "animations with a maximum duration of two seconds" | ✅ 모프 상한 1.2 s |
| L6 | 동심(concentric) 여백, 가장자리까지 그리지 않기 | "consistent margins and concentric placement" | ✅ (`radius = 외곽 − padding`, [01 §1.5](01-foundations.md)) |
| L7 | 상호작용은 **한 번 하거나 일시정지/재개** 정도의 단순 동작만 | "Focus on simple, direct actions" | ✅ 클릭=다음 (데모) → 실서비스: 클릭=상세 열기 |
| L8 | 시작은 예상 가능하게, **끄기 쉽게** | "make it easy for people to turn them off" | ⚠️ 트레이에서 island 끄기 ✅, 종류별 끄기 ❌ |
| L9 | 좁은 폭 → 28 pt 원 안에 들어가는 약어/아이콘 | "28pt-diameter circle" | 🔵 minimal(점+아이콘) 변형 |
| L10 | 키 라인(테두리)은 내용 색과 맞춤 | "Tint your Live Activity's key line color" | 🔵 에이전트 상태색 1px 링 |

### compact / minimal / expanded 매핑

| HIG | 우리 | 언제 |
|---|---|---|
| compact | pill 44 px | 단일 활동 |
| minimal (최대 3개) | 점 + 아이콘 14–26 px | 활동이 여러 개 → 우선순위 상위 3개 🔵 |
| expanded | hover/focus/클릭으로 펼침 | 제목+부가 설명+주요 숫자 |

여러 에이전트/작업이 동시에 돌 때의 **우선순위**: `needs-approval` > `error` > `working` > `done` (가장 최근). 높은 우선순위가 나타나면 현재 것을 *큐 맨 뒤*로 보내는 것이 아니라 **minimal 로 접고** 새 것을 compact 로 (HIG 의 attached + detached 모델).

### 알림 정책 (interruptions)

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Showing: 이벤트
  Showing --> Showing: 같은 활동의 갱신(내용이 바뀐 경우만) → 모프 없이 값만 교체
  Showing --> Collapsing: 더 높은 우선순위 / 만료
  Collapsing --> Showing: 다음 항목
  Collapsing --> Idle: 비었음
  Showing --> Pinned: 포커스/hover/승인 대기
  Pinned --> Showing: 포커스 해제 + 10s
```

- 일반 정보 pill: **최소 체류 6 s** (`autoCycle: 6` 값이 있다 ✅), 만료 후 자동으로 사라짐.
- **승인 대기(needs-approval)** 는 만료 없음, 사용자가 응답할 때까지 유지, 단 **포커스를 훔치지 않고** 창을 새로 열지 않는다 ([05](05-ai-agent-design.md)).
- 에러/긴급 이벤트가 연속으로 와도 **음성·소리 반복 금지**. 8초 지나면 "이전 알림"으로 강등 (작성자의 비공개 프로젝트에서 검증된 패턴 — [09](09-references.md)).
- 호버는 **미리보기(비파괴)**, 클릭/Enter 는 **실행**. 호버로 상태가 바뀌어 pill 이 커지더라도 레이아웃을 밀어내지 않는다(오버레이 위에 얹힘 ✅).

### 접근성 (이 컴포넌트의 현재 상태)

현재 마크업: `<button class="la-pill" aria-live="polite" aria-label="Live activity. Click to show the next one.">` + 펼친 영역 `aria-hidden="true"`.

- ⚠️ **라벨-이름 불일치(WCAG 2.5.3 Label in Name)**: 보이는 텍스트가 "Your order is on the way" 인데 접근 가능한 이름은 고정 문구 → 음성 제어 사용자가 보이는 글자로 부를 수 없다 (axe `label-content-name-mismatch`).
- ⚠️ 버튼의 **정적 `aria-label` 때문에 `aria-live` 가 사실상 아무것도 알리지 않는다.** 올바른 패턴: 버튼은 동작 이름, **별도의 `role="status"`/`aria-live="polite"` 영역**에 상태 문장을 넣는다 (APG/WCAG 4.1.3). 단 **auto-cycle 은 알리지 않는다** (데모 회전이 스크린리더를 계속 방해).
- ⚠️ 확대(expanded)가 **호버에만** 연결 (`pointerenter`) → 키보드 포커스에는 안 열림 (1.4.13 위반 가능). `focusin/focusout` 에도 같이 연결, Esc 로 닫기, 포인터가 확대된 영역 위에 있는 동안 유지 (hoverable, persistent, dismissible).
- ✅ 키보드: 좌/우 화살표로 이전/다음.
- ✅ 포커스 링: `0 0 0 2px #000, 0 0 0 5px #5eb0ff` (이중 링, 모든 배경에서 ≥3:1 — 이번 감사에서 교체).

```html
<!-- 🔵 권장 구조 -->
<div class="la" >
  <button class="la-pill" type="button" aria-describedby="la-status">
    <span class="la-visible">Your order is on the way · 22m</span>   <!-- 접근 가능한 이름 = 보이는 글자 -->
  </button>
  <p id="la-status" role="status" class="sr-only"><!-- 새 이벤트만, 한 번 --></p>
</div>
```

## 3.3 위젯 & 위젯 보드 (`overlays/widgets`, `overlays/widget-board`)

- **카드 = 불투명 어두운 표면 위 텍스트**. 반투명 카드 위 텍스트 금지 (배경에 따라 대비가 변함 → [01 §1.7](01-foundations.md)).
- 카드 하나 = 정보 하나 + 선택적 동작 하나. 라이브 값(CPU, 시계)은 **숫자 + 단위 텍스트** 필수, 게이지만 두지 않는다 (WCAG 1.4.1, 1.1.1).
- 값 갱신 주기: 초당 1회 이하로 *표시*하고 애니메이션은 spring 보간 ✅. 스크린리더에 매초 알리지 않는다 (`aria-live="off"`, 요청 시 읽기).
- **스와이프-아카이브(widget-board)**: 포인터 전용 ⚠️ → WCAG 2.5.7 위반. 카드에 **"보관" 버튼 또는 컨텍스트 메뉴 + 키보드(Delete/E)** 를 추가 🔵.
- 위젯 창(데스크톱)은 1120×720 의 큰 투명 창이므로 **카드 바깥 영역은 클릭 통과** 해야 한다 (§3.8). *현재 구현이 카드 바깥을 통과시키는지는 이 감사에서 실기기로 검증하지 못함.*
- 위젯 색은 [01](01-foundations.md) 의 상태 색 토큰만. 라이트 테마 액센트(`#34c759`, `#ff5a1f` 등)를 **텍스트로** 쓰지 않는다 (대비 실패, [10](10-audit.md)).

## 3.4 탭 / 세그먼트 (`overlays/tab-switchers`)

5가지 변형(segmented, spotlight, radial HUD, elastic, sidebar). **변형이 달라도 의미는 하나: APG Tabs 패턴.**

| 요구 | APG (opened) | 현재 |
|---|---|---|
| `role=tablist` > `role=tab` | ✅ | ✅ |
| 선택 탭 `aria-selected="true"` | ✅ | ✅ |
| 탭 ↔ 패널 `aria-controls` + `role=tabpanel` + `aria-labelledby` | 필수 | ❌ 패널 없음 (데모 장식) |
| **Roving tabindex**: 선택 탭만 `tabindex=0`, 나머지 `-1` | 필수 | ❌ |
| ←/→ (세로면 ↑/↓), Home/End 로 이동 | 필수 | ❌ |
| Space/Enter 로 활성화 (수동 활성화 모델) 또는 이동 즉시 활성화 | 선택 | 🟡 클릭만 |
| 아이콘만 있는 탭은 `aria-label` | 필수 | ✅ (radial) |

**애니메이션과 구조는 별개**: 스포트라이트·기울기·탄성은 *장식 레이어*이고 DOM 의 탭 구조 위에 얹는다. 화살표로 이동해도 같은 모션이 나와야 한다 (키보드 시작 모션은 **줄이는** 쪽이 낫다: [02 §2.1](02-motion.md)).

```js
// 🔵 최소 roving tabindex 구현
tablist.addEventListener("keydown", (e) => {
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const i = tabs.indexOf(document.activeElement);
  const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
  if (next == null) return;
  e.preventDefault();
  const t = tabs[(next + tabs.length) % tabs.length];
  tabs.forEach((x) => x.tabIndex = x === t ? 0 : -1);
  t.focus(); t.click();            // 이동 즉시 활성화(탭 패널이 가벼울 때)
});
```

- **탭 vs 세그먼트 구분**: 콘텐츠 영역을 바꾸면 Tabs, 같은 영역의 *필터/뷰 모드*를 바꾸면 `role="radiogroup"` + `radio` 가 더 맞다 (clawmacine 의 `radiogroup` 사용 — [09](09-references.md)).
- 타겟 ≥ 24×24 CSS px (WCAG 2.5.8 AA), 터치 ≥ 44 (권장).

## 3.5 글래스 컨트롤 (`overlays/liquid-glass`)

- 기술: `backdrop-filter: blur(14px) saturate(1.6) url(#lg-refract)` (SVG 굴절 필터) + droplet spring (lead 300/22, trail 140/15, wobble 260/9 ζ0.28).
- **적용 범위**: 버튼·스위치·슬라이더·탭바 같은 *컨트롤*. 본문 카드/리스트/텍스트 블록에는 쓰지 않는다 (HIG).
- **변형 선택** (HIG Materials: *regular* vs *clear*): 아래가 밝은 사진/영상 → clear + **약 35% 어두운 딤 레이어** 필수. 그 외 → regular. 텍스트가 올라가는 곳은 regular + 충분한 불투명도.
- **폴백 3종 (현재 모두 없음 ⚠️)**:

```css
.glass { background: rgb(30 30 34 / .92); }                      /* 1) 기본: 불투명 */
@supports (backdrop-filter: blur(1px)) {                          /* 2) 지원 시 글래스 */
  .glass { background: rgb(30 30 34 / .55); backdrop-filter: blur(14px) saturate(1.6); }
}
/* 굴절 url() 필터는 Chromium 전용 — 지원 여부를 @supports 로 신뢰성 있게 감지하기 어려우므로
   Electron 데스크톱(Chromium 고정) 에서만 켜고, 웹 갤러리는 blur+saturate 까지만 보장 */
@media (prefers-reduced-transparency: reduce) { .glass { background: rgb(30 30 34) ; backdrop-filter: none; } }
@media (forced-colors: active) { .glass { background: Canvas; border: 1px solid CanvasText; backdrop-filter: none; } }
```

  `prefers-reduced-transparency` 는 MDN 기준 *실험적·지원 제한적* 이므로 **Progressive enhancement** 로만 사용하고, 기능 자체에 의존하지 않는다. 사용자가 OS 에서 "투명도 줄이기"를 켜도 우리가 감지하지 못할 수 있으므로 앱 내 **"투명 효과 끄기"** 설정도 같이 제공 🔵. `url()` 필터를 `backdrop-filter` 에서 쓰는 것은 Chromium 한정이다.
- 글래스 위 텍스트 대비는 **가장 나쁜 배경**(밝은 흰색, 어두운 검정, 고채도)으로 측정한다. 못 하면 불투명으로.
- 모션: 출렁임 `ζ0.28 (39.8% overshoot)` 은 *순간 피드백*에만. 지속 루프 금지.

## 3.6 사이드 드로어 (`overlays/side-drawer`)

- 구조: `<nav aria-label="Sections">` 레일 + `<aside id="drawer" aria-label="Navigation drawer">` + 토글 버튼 `aria-expanded`, **Ctrl+B** 단축키 ✅ (WCAG 2.1.4: 글자 하나 단축키가 아니므로 OK).
- 트리 노드 `aria-expanded` ✅. 아이콘 전용 레일 버튼에 `aria-label` ✅.
- 열림 spring `drawer.width` (260/26, ζ0.81, 정착 529 ms) — 큰 면은 느리고 오버슈트 거의 없게 ✅ ([02 §2.3](02-motion.md)).
- 모달이 아닌 **내비 영역**이므로 포커스 트랩 금지. 닫힐 때 접힌 항목은 `inert`/`hidden` 처리해 탭 순서에서 제외 🔵 (시각적으로만 접히고 포커스가 들어가는 문제 방지).
- ⚠️ 라이트 테마에서 상태 색 텍스트 대비 실패 8곳 ([10](10-audit.md)), `region` 랜드마크 누락.
- 사이드 시트가 **모달**이 되는 경우(예: 승인 카드)만 APG Dialog: 포커스 이동, 트랩, Esc, **가장 덜 파괴적인 버튼에 초기 포커스**, 닫으면 호출 요소로 복귀.

## 3.7 음성 레코더 (`overlays/voice-recorder`)

- ⚠️ `role="button" tabindex="0"` 인 `div` 안에 진짜 `<button>` → *nested-interactive* (axe). 키보드 핸들러도 없음(Enter/Space 미동작). **`div` 를 `<button>` 으로 교체**하고 안쪽 컨트롤은 형제로.
- 녹음 상태는 **색 + 아이콘 + 텍스트("녹음 중 00:12")** + `role="status"` 로 알림. 녹음 시작/종료는 가청 신호 없이 시각만 있으면 안 된다 (WCAG 4.1.3).
- 마이크 사용 중임을 **항상 보이게** (프라이버시 표시, 빨간 점 + 문구 — 임의로 끌 수 없음). 에이전트 음성 규칙은 [05 §5.7](05-ai-agent-design.md).
- 파형(bars/spheres)은 *장식*(`aria-hidden` ✅) — 레벨 정보를 쓰려면 텍스트로도.

## 3.8 Windows 데스크톱 오버레이 에티켓 (`/desktop`)

호스트는 Electron: island(520×150, 상단 중앙), widgets(≤1120×720), face(220). 세 창 모두 `frame:false, transparent:true, alwaysOnTop:true, skipTaskbar:true, hasShadow:false`, `show()` 대신 **`showInactive()`** ✅ (포커스 비탈취).

공식 문서에서 확인한 사실 (Electron BrowserWindow):
- `setAlwaysOnTop(flag, level)` — Windows 에서 `pop-up-menu` 이상 레벨은 **작업표시줄 위**까지 올라온다.
- `setIgnoreMouseEvents(true, {forward:true})` — 마우스 이벤트 *전달(mousemove)* 은 **권한이 높은(elevated) 창이 포커스를 가진 동안 동작하지 않는다** (UIPI) — 즉 관리자 권한 앱 위에서는 hover 감지가 끊길 수 있다.
- `setBackgroundMaterial` 는 Windows 전용 (Mica/Acrylic 등).

### 에티켓 규칙

| # | 규칙 | 현재 |
|---|---|---|
| W1 | **포커스를 훔치지 않는다**: `showInactive()`, 알림이 와도 `focus()` 호출 금지 | ✅ island/widgets/face 모두 `showInactive` |
| W2 | **always-on-top 레벨은 필요한 최소로.** 풀스크린 게임/영상/발표 위에 올라오면 안 됨. `floating` 이 기본, `screen-saver` 는 사용 금지 | ⚠️ island 가 `setAlwaysOnTop(true,"screen-saver")` → 작업표시줄·전체화면 앱 위까지 올라옴. `floating` 또는 `status` 로 내리고, 풀스크린 감지 시 숨김 🔵 |
| W3 | **클릭 통과(click-through)**: 상호작용하지 않는 영역은 입력을 받지 않는다 (`ignoreMouseEvents + forward`) | ✅ island: 커서가 pill 위일 때만 `set-interactive`. face/widgets 는 별도 검증 필요 |
| W4 | **관리자 권한 창 위에서 hover 끊김** 가능 → 호버에만 의존하지 말고 *클릭/단축키* 대안 | 🟡 단축키 Ctrl+Alt+G(전체 토글) ✅ |
| W5 | **멀티 모니터/DPI**: 위치는 *디스플레이 id + 상대 좌표*로 저장, 복원 시 현재 디스플레이 `workArea` 로 **클램프**, `display-added/removed/metrics-changed` 처리 | ⚠️ `getPrimaryDisplay()` 만 사용, 이벤트 처리 없음, 저장 좌표 클램프 없음 → 모니터를 뽑으면 창이 화면 밖에 남을 수 있음 |
| W6 | **방해 금지**: Windows 집중 지원(Focus Assist)/DND, 화면 공유/발표 중에는 pill 숨기기 | 🔵 |
| W7 | **상시 숨김/종료가 쉬워야**: 트레이 메뉴 + 전역 단축키(Ctrl+Alt+G) + 개별 토글 | ✅ |
| W8 | **데모 데이터를 사용자 데스크톱에 표시하지 않는다.** 가짜 항공편("KE 023 → LAX"), 점수, 심박수 등 | ⚠️ island 가 13개 변형을 6 s 마다 자동 순환 — "정직" 원칙(P1/P2, [00](00-philosophy.md)) 위반. 데스크톱에서는 `autoCycle: 0`, 실제 이벤트(알림 API, 에이전트 상태)만 |
| W9 | **외부 입력은 신뢰하지 않는다**: 로컬 API 도 마찬가지 | ⚠️ 아래 §3.9 |
| W10 | **전력/CPU**: 숨김 창의 루프 정지, 폴링은 필요할 때만 | ⚠️ 커서 폴링 16 ms 상시, 설정 저장 5 s 상시 `setInterval`, `backgroundThrottling:false` |
| W11 | **드래그 영역**: `-webkit-app-region: drag` 영역은 *모든 포인터 이벤트를 삼킨다* → 얼굴(`.bot`)을 드래그 핸들로 겸용하면 클릭/호버가 안 됨. 얼굴 몸체는 `no-drag`, 가장자리 핸들만 `drag` | ⚠️ 얼굴 창 |
| W12 | **고대비/강제 색상**: Windows 고대비 모드에서 `transparent`·그림자·그라데이션은 사라진다. `forced-colors` 에서 경계선·텍스트가 유지되는지 확인 | ⚠️ 미대응 |
| W13 | **설정 존중**: Windows "애니메이션 효과" 끄기 → `prefers-reduced-motion` ✅ (Chromium 이 반영) | ✅ |

### 3.9 로컬 알림 API 보안

`POST http://127.0.0.1:47653/notify` ( `desktop/src/main.js` `startApi()` ): JSON `{title, body}` → island 에 표시.

- 인증 없음, `Host`/`Origin` 검사 없음, `Content-Type` 검사 없음. 브라우저 안의 **아무 웹 페이지**가 `fetch("http://127.0.0.1:47653/notify", {method:"POST", mode:"no-cors", body: JSON.stringify(...)})` 로 *CORS preflight 없이* 보낼 수 있다 (`text/plain` 단순 요청 — 응답은 못 읽지만 부작용은 발생). (최신 Chrome 계열은 공개 사이트→로컬 네트워크 요청에 권한 프롬프트를 도입하는 중이지만 버전·브라우저마다 달라 **의존하면 안 된다**.) → 사용자 데스크톱에 **임의 문구를 에이전트처럼** 띄울 수 있어 **피싱/사칭** 벡터가 된다 ("Grok Bot: 승인하려면 …").
- (수정함) `desktop/renderer/island.js` 가 이 `title/body` 를 `innerHTML` 에 **이스케이프 없이** 넣던 것을 `escapeHtml` 로 처리 → HTML/스크립트 주입은 막음. **그러나 텍스트 사칭은 여전히 가능.**
- 🔵 권장 (미구현): ① 시작 시 랜덤 토큰을 사용자 설정 폴더 파일(권한 제한)에 쓰고 `Authorization: Bearer` 요구, ② `Content-Type: application/json` 아니면 415, ③ `Host` 헤더가 `127.0.0.1:47653`/`localhost` 가 아니면 403 (DNS rebinding 방지), ④ 길이 제한(title ≤ 80, body ≤ 240)과 분당 N 회 속도 제한, ⑤ 출처 표시(예: "from: CLI") — 사용자가 사칭을 구별할 수 있게, ⑥ 승인 요청처럼 *행동을 유도하는* 알림은 이 API 로 허용하지 않음.

### 3.10 얼굴(`/face`) 창

- 220 px, 우하단 기본, 드래그로 이동, 위치 저장 ✅ (클램프 ⚠️ W5).
- 커서 추적: 전역 좌표를 IPC 로 받는다 — **개인 정보 관점**에서 커서 위치는 창 안 좌표로만 쓰고 저장·전송하지 않는다 ✅.
- **얼굴이 시선으로 사용자 작업을 가리지 않게**: 기본 `floating` 레벨, 사용자가 쓰는 모서리 회피(드래그), `Ctrl+Alt+G` 로 즉시 숨김.
