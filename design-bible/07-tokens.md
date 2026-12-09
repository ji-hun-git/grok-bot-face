# 07 · 디자인 토큰

토큰은 **디자인 결정의 단일 출처**다. 이 폴더는 두 가지 산출물을 제공한다.

| 파일 | 형식 | 용도 |
|---|---|---|
| [`tokens/tokens.json`](tokens/tokens.json) | **W3C DTCG Format Module 2025.10** | 도구 교환용 정본 (141개 값) |
| [`tokens/bible-tokens.css`](tokens/bible-tokens.css) | CSS 커스텀 프로퍼티 | `shared/tokens.css` **뒤에** import 하는 추가 변수 |
| [`tokens/generate.mjs`](tokens/generate.mjs) | Node 스크립트 | 위 둘을 *레포의 실제 값*에서 생성 |

두 파일은 **생성물이다 — 직접 고치지 않는다.** 값을 바꾸려면 `shared/tokens.css`·`shared/motion.js`(기존 토큰)나 `generate.mjs` 의 `EXTRA`(제안 토큰)를 고치고 다시 생성한다.

```bash
node design-bible/tokens/generate.mjs            # 생성
node design-bible/tokens/generate.mjs --check    # 낡았으면 exit 1 (PR 에서)
node design-bible/tools/validate-tokens.mjs      # 공식 DTCG 2025.10 JSON Schema 로 검증 (ajv 필요)
```

`tokens.json` 은 공식 스키마(`https://www.designtokens.org/schemas/2025.10/format.json`)로 **검증을 통과**한다 (이 바이블 작성 시 ajv 로 확인).

---

## 7.1 출처 상태 (`$extensions`)

모든 토큰에는 `$extensions["com.grok-bot-face"] = { status, source }` 가 있다:

| status | 의미 | 개수(값 단위) |
|---|---|---:|
| `existing` | 레포의 변수/상수에서 **읽어온 값** (`shared/tokens.css`, `shared/motion.js`) | 38 |
| `hardcoded` | 컴포넌트 파일에 *하드코딩돼 있던* 값을 토큰으로 승격 (예: `#2A92FE`, pill 크기) | 22 |
| `proposed` | 이 바이블이 **새로 제안**하는 값 (spacing 스케일, state 색, 지속시간 …) | 30 |

(나머지는 spring 의 stiffness/damping/mass 하위 값.) `proposed` 는 아직 코드에 쓰이지 않으므로 **채택 전까지 CSS 에 import 하지 않아도 된다.**

## 7.2 구조

```
color.dark.*        # shared/tokens.css :root (기본 = 다크)
color.light.*       # shared/tokens.css [data-theme=light]
color.brand.*       # blue #2A92FE, on-brand, text-on-light, eye
color.focus.*       # ring / ring-inner (이중 링)
color.state.*       # idle … sleeping  (에이전트 8상태, proposed)
color.pill.*        # pill 배경/전경 (#000 / #fff)
radius.*            # sm 12 / md 20 / lg 28 / pill 999 / pill-expanded 36
font.* / space.* / size.* / shadow.*
motion.duration.* / motion.easing.* / motion.spring.* / motion.face.*
```

- **라이트/다크는 별도 그룹**이다. DTCG 2025.10 에는 *모드(mode)* 개념이 없으므로 한 토큰에 값 2개를 넣을 수 없다 (스펙 확인). CSS 쪽은 기존대로 `:root` / `:root[data-theme="light"]` 에서 같은 변수명을 덮어쓴다.
- **값 타입** (스펙): `color` = `{colorSpace, components, alpha?, hex?}`, `dimension`/`duration` = `{value, unit}`, `cubicBezier` = 4개 숫자 배열, `shadow` 는 합성 타입. spring 은 DTCG 에 타입이 없어 `{stiffness, damping, mass}` 를 `number` 토큰 묶음으로 둔다 (확장).

### 예: 토큰 한 개

```json
"blue": {
  "$type": "color",
  "$value": { "colorSpace": "srgb", "components": [0.1647, 0.5725, 0.9961], "hex": "#2a92fe" },
  "$description": "The avatar body. 3.16:1 against white eyes: fine as a graphic, NEVER as text colour.",
  "$extensions": { "com.grok-bot-face": { "status": "hardcoded", "source": "face/index.html #blob fill; face/shape.js" } }
}
```

## 7.3 이름 규칙

1. `카테고리.역할.변형` — 값(`blue-500`)이 아니라 **역할**(`brand.blue`, `state.error`, `text-2`).
2. **상태색은 `state.*`** 한 곳에서만. 컴포넌트가 `#ff453a` 를 직접 쓰지 않는다.
3. CSS 변수 이름은 기존(`--bg`, `--text-2`, `--r-md`, …) **그대로 유지**, 새 것만 접두어(`--brand-`, `--state-`, `--focus-`, `--space-`, `--fs-`, `--dur-`, `--ease-`, `--spring-`).
4. 테마에 따라 뒤집히지 않는 *오버레이 전용 토큰*(`pill.bg/fg`)은 별도 그룹 — pill 은 라이트에서도 검정 (HIG: 다이내믹 아일랜드 배경은 검정 불투명).
5. 토큰 추가 = PR 체크리스트 항목 ([08](08-review-checklist.md)): 이름·역할·대비 표·사용처.

## 7.4 사용법

```html
<link rel="stylesheet" href="../../shared/tokens.css">
<link rel="stylesheet" href="../../design-bible/tokens/bible-tokens.css"> <!-- 선택 -->
```

```css
.agent-badge[data-state="error"]   { background: var(--state-error); }
.btn:focus-visible { box-shadow: 0 0 0 2px var(--focus-ring-inner), 0 0 0 5px var(--focus-ring); }
.sheet { transition: transform var(--dur-slow) var(--ease-out-expo); }
```

JS(spring): `shared/motion.js` 의 `SPRING` 프리셋(`snappy|bouncy|gentle|island`)을 계속 쓰고, 제안 프리셋은 `tokens.json` 의 `motion.spring.*` 값으로 `new Spring(v, {stiffness, damping})` 에 넘긴다.

## 7.5 전체 값 일람

### 색 — 다크 (기본)

| 변수 | 값 | 용도 |
|---|---|---|
| `--bg` | `#070708` | 페이지 배경 |
| `--bg-elev` | `#111114` | 한 단계 위 |
| `--card` / `--card-2` | `#16161a` / `#1c1c20` | 카드 |
| `--line` / `--line-strong` | `rgba(255,255,255,.08)` / `.16` | 구분선 |
| `--text` | `#f2f2f5` | 본문 |
| `--text-2` | `rgba(242,242,245,.62)` | 보조 |
| `--text-3` | `rgba(242,242,245,.56)` | 3차 (이번 감사에서 0.38→0.56, 대비 상향) |
| `--accent --green --blue --yellow --red --purple --pink` | `#ff5a1f #30d158 #0a84ff #ffd60a #ff453a #bf5af2 #ff5588` | 위젯 강조 (텍스트 사용 시 대비 확인) |

라이트 값·전체는 [`tokens.json`](tokens/tokens.json) / [`bible-tokens.css`](tokens/bible-tokens.css) 참고. 색 쌍별 대비는 [01 §1.3](01-foundations.md).

### 상태색 (제안)

`idle #2A92FE` · `listening #5EB0FF` · `thinking #BF5AF2` · `working #0A84FF` · `needs-approval #FFB020` · `success #30D158` · `error #FF453A` · `sleeping #8F8F92` — 색각 이상 시뮬레이션과 한계는 [04 §4.3](04-accessibility.md).

### 간격 (제안 4pt 스케일)

`space-1 4` · `2 8` · `3 12` · `4 16` · `5 20` · `6 24` · `8 32` · `10 40` (px). ji-hun-git.github.io 의 `--space-1: 4px` 스케일 규칙과 맞춤 ([09](09-references.md)). 현재 레포 컴포넌트의 padding/gap 은 임의 px 이며 이 스케일로의 이행은 점진적 🔵.

### 글자

`fs-xs 12` · `sm 13` · `md 15` · `lg 17` · `xl 20` · `2xl 24` · `3xl 34` · `4xl 48`. 본문 최소 13px(보조)·15px(기본), 한글 line-height ≥1.55. 폰트 스택(`shared/tokens.css --font`): `"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, …` 현재 **Inter 는 선언만 되고 로드되지 않는다**(감사). 한국어 폴백(예: Pretendard/Noto Sans KR/Malgun Gothic) 추가 🔵.

### 모션

지속시간 `instant 0 · fast 120 · base 200 · slow 320 · deliberate 500 ms`, easing 5종, spring 프리셋 — [02 §2.3–2.4](02-motion.md).

## 7.6 한계와 주의

- **DTCG 2025.10 은 W3C 표준이 아니다**: "Final Community Group Report" 로, 스펙 본문이 직접 *"not a W3C Standard nor is it on the W3C Standards Track"* 이라고 밝힌다. 안정적이지만 도구 지원 수준은 도구마다 다르며, 이 바이블은 변환 도구(Style Dictionary 등)와의 호환성을 직접 검증하지 않았다 — 위 검증은 *공식 JSON Schema* 통과만 의미한다.
- `proposed` 토큰의 값은 *제안*이다. 실제 UI 에 적용하며 대비·색각 표를 다시 돌려 확정한다.
- `bible-tokens.css` 는 기존 변수(`--bg` 등)를 *같은 값으로 다시 선언*하고 새 변수를 더한 생성물이다. `shared/tokens.css` **뒤에** 로드해야 값이 같아 충돌하지 않고, 값을 바꿀 때는 원본(`shared/tokens.css`)을 먼저 고치고 재생성한다.
