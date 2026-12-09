# 09 · 참고 자료 (References)

**"열람"** = 이 바이블 작성 중(2026-12-09) 실제로 페이지를 열어 내용을 읽었음. 열람하지 못했거나 일부만 본 것은 *그렇게 적었다.* 인용은 열람한 내용에 한정한다. 링크가 바뀔 수 있으므로 날짜를 함께 적는다.

> **Apple HIG 열람 방법**: developer.apple.com 의 HIG 페이지는 JavaScript 로 렌더링되어 단순 HTML 요청에는 본문이 비어 있다. 같은 사이트의 페이지 데이터(`/tutorials/data/design/human-interface-guidelines/<page>.json`)를 직접 읽어 본문을 확인했다. 아래 링크는 사람이 읽는 정식 페이지 URL 이다.

---

## 플랫폼 디자인 시스템

| 출처 | 링크 | 이 바이블에서 쓴 것 | 상태 |
|---|---|---|---|
| Apple HIG — Materials (Liquid Glass) | <https://developer.apple.com/design/human-interface-guidelines/materials> | 글래스는 컨트롤/내비 레이어, regular/clear 변형, 밝은 콘텐츠 위 clear 의 ~35% 딤 | 열람 |
| Apple HIG — Live Activities | <https://developer.apple.com/design/human-interface-guidelines/live-activities> | 시작·끝 있는 일(≤8h), compact/minimal/expanded, 최대 3 minimal, 검정 불투명 배경, 광고·민감정보 금지, 애니메이션 ≤2 s, 28 pt 원, 동심 여백, 새 내용 있을 때만 갱신 | 열람 |
| Apple HIG — Motion | <https://developer.apple.com/design/human-interface-guidelines/motion> | 모션을 유일한 전달 수단으로 쓰지 말 것, ≈0.2 Hz 지속 진동 주의, Reduce Motion | 열람 |
| Apple HIG — Generative AI | <https://developer.apple.com/design/human-interface-guidelines/generative-ai> | 사용자 통제, AI 표시, 되돌릴 수 없는 일 허락, Edit/Undo/Retry, 구체적 진행 문구, 환각 인식 | 열람 |
| Apple HIG — Accessibility | <https://developer.apple.com/design/human-interface-guidelines/accessibility> | Reduce Motion 등 접근성 설정 존중 | 열람 |
| Material 3 — Motion: How it works (springs) | <https://m3.material.io/styles/motion/overview/how-it-works> | spatial vs effects spring, damping 1 = 바운스 없음, expressive/standard 스킴, 중단·재조준 | 열람 |
| Material 3 — Motion specs | <https://m3.material.io/styles/motion/overview/specs> | 웹 cubic-bezier·지속시간 변환표 (expressive fast spatial `0.42,1.67,0.21,0.90` 350 ms; default effects `0.34,0.80,0.34,1.00` 200 ms) | 열람 |
| Fluent 2 — Motion | <https://fluent2.microsoft.design/motion> | 모션 원칙(기능적·집중된 요소), 큰 요소는 길게, 안무는 짧게, 모션 끄기 설정 | 열람 |
| Fluent 2 — Material | <https://fluent2.microsoft.design/material> | Solid / Acrylic(일시적 표면) / Mica(베이스 창) / Smoke | 열람 |

## 접근성

| 출처 | 링크 | 용도 | 상태 |
|---|---|---|---|
| WCAG 2.2 (W3C Recommendation) | <https://www.w3.org/TR/WCAG22/> | 1.4.1, 1.4.3, 1.4.11, 1.4.13, 2.2.2, 2.3.1, 2.3.3, 2.4.7, 2.4.11, 2.5.3, 2.5.7, 2.5.8, 4.1.3 등 | 열람 |
| WCAG 3.0 (Working Draft, 2026-09-10) | <https://www.w3.org/TR/wcag-3.0/> | **초안이므로 적합성 기준으로 쓰지 않음** — 방향 참고 | 열람(상태 확인) |
| WAI-ARIA APG — Tabs | <https://www.w3.org/WAI/ARIA/apg/patterns/tabs/> | roving tabindex, 화살표/Home/End, `aria-selected`, `aria-controls`, tabpanel | 열람 |
| WAI-ARIA APG — Modal Dialog | <https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/> | 포커스 이동·트랩, Esc, 덜 파괴적 버튼에 초기 포커스, `aria-modal` | 열람 |
| Microsoft Inclusive Design | <https://inclusive.microsoft.design/> | 3원칙 (Recognize exclusion · Learn from diversity · Solve for one, extend to many) | 열람 |
| Game Accessibility Guidelines — Full list | <https://gameaccessibilityguidelines.com/full-list/> | 모션·입력·인지 옵션 (§4.8) | 열람 |
| Xbox Accessibility Guidelines | <https://learn.microsoft.com/en-us/gaming/accessibility/guidelines> | 일반 참고 (보관 안내 페이지; 항목별 매핑 안 함) | 부분 열람 |
| MDN — `prefers-reduced-motion` | <https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion> | OS 설정 위치, 쿼리 사용 | 열람 |
| MDN — `prefers-reduced-transparency` | <https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-transparency> | **실험적, 지원 제한** → 점진적 향상으로만 | 열람 |
| MDN — `forced-colors` | <https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors> | 강제 색상에서 `box-shadow` 등 제거 | 열람 |

## 모션 실무

| 출처 | 링크 | 용도 | 상태 |
|---|---|---|---|
| Emil Kowalski — You don't need animations | <https://emilkowal.ski/ui/you-dont-need-animations> | UI 애니메이션 <300 ms, 자주 쓰는/키보드 시작 동작은 애니메이션 금지 | 열람 |
| Josh W. Comeau — CSS transitions | <https://www.joshwcomeau.com/animation/css-transitions/> | 애니메이션 속성을 정확히, `transition: all` 지양 | 열람 |
| Josh W. Comeau — prefers-reduced-motion | <https://www.joshwcomeau.com/react/prefers-reduced-motion/> | reduced-motion 구현 패턴 | 열람 |
| Twelve basic principles of animation | <https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation> | Disney 12원칙 (squash&stretch, anticipation 등) | 열람 (2차 자료) |

## 디자인 토큰

| 출처 | 링크 | 용도 | 상태 |
|---|---|---|---|
| Design Tokens Format Module 2025.10 | <https://www.designtokens.org/TR/2025.10/format/> | color/dimension/duration/cubicBezier/shadow 값 구조, `$extensions`, 모드 없음. **W3C 표준이 아니라 Community Group Final Report** (스펙 본문 명시) | 열람 |
| DTCG JSON Schema 2025.10 | <https://www.designtokens.org/schemas/2025.10/format.json> | `tokens.json` 검증 (통과) | 열람/사용 |

## AI·에이전트 UX

| 출처 | 링크 | 용도 | 상태 |
|---|---|---|---|
| Amershi 외, *Guidelines for Human-AI Interaction* (CHI 2019) — HAX 18 | <https://doi.org/10.1145/3290605.3300233> · 프로젝트: <https://www.microsoft.com/en-us/research/project/guidelines-for-human-ai-interaction/> | G1–G18 (Initially G1–2 · During G3–6 · When wrong G7–11 · Over time G12–18) 와 "체크리스트가 아니다" 주의 | 논문 PDF 열람 |
| Google PAIR — Explainability + Trust | <https://pair.withgoogle.com/chapter/explainability-trust/> | 신뢰 = ability·reliability·benevolence, 신뢰 보정, 신뢰도 표시 | 열람 (가이드북 루트는 비어 있었고 장 페이지로 열람) |
| Shape of AI | <https://www.shapeof.ai/> | Wayfinders · Prompt actions · Tuners · Governors · Trust builders · Identifiers 분류 | 열람 |
| Mori, uncanny valley (IEEE Spectrum) | <https://spectrum.ieee.org/the-uncanny-valley> | 인간 유사도와 호감도 곡선 | 열람 (2차 자료) |
| Microsoft Research Blog — HAX | <https://www.microsoft.com/en-us/research/blog/guidelines-for-human-ai-interaction-design/> | 가이드라인은 체크리스트가 아니라 설계 판단 보조 | 검색 결과 발췌로 확인 |

## 플랫폼 문서

| 출처 | 링크 | 용도 | 상태 |
|---|---|---|---|
| Electron — BrowserWindow | <https://www.electronjs.org/docs/latest/api/browser-window> | `setAlwaysOnTop` 레벨(Windows 에서 `pop-up-menu` 이상은 작업표시줄 위), `setIgnoreMouseEvents` forward 와 elevated 창(UIPI), `setBackgroundMaterial` Windows 전용 | 열람 |

**열람하지 못한 것 (그러므로 인용하지 않은 것)**: Material 3 Expressive 의 전체 컴포넌트 가이드, Windows 알림/토스트 가이드(404), 음성 UI 전용 가이드라인, Xbox AG 항목별 본문, WCAG 3.0 세부 항목, Apple *Applying Liquid Glass* 개발 문서.

---

## 작성자의 레포에서 가져온 관례

**공개 레포** (링크 가능):

| 레포 | 경로 | 가져온 것 |
|---|---|---|
| [ji-hun-git/ji-hun-git.github.io](https://github.com/ji-hun-git/ji-hun-git.github.io) | [`assets/site.css`](https://github.com/ji-hun-git/ji-hun-git.github.io/blob/main/assets/site.css) (4pt `--space-*` L73, `--ease-spacex` L44, `:focus-visible` L226, skip-link L360, reduced-motion L434, forced-colors L445) · [`AGENTS.md`](https://github.com/ji-hun-git/ji-hun-git.github.io/blob/main/AGENTS.md) | 토큰만 쓰기, 4pt 스케일, 이중 포커스·강제 색상·reduced-motion, **"자동 접근성 검사는 WCAG 적합성 인증이 아니다"**, 데스크톱/모바일·두 언어·두 테마·키보드·reduced motion·no-JS·인쇄 점검 |
| [ji-hun-git/ai-agent-building-kit](https://github.com/ji-hun-git/ai-agent-building-kit) | [`skill/building-ai-agents/references/agent-ux-design.md`](https://github.com/ji-hun-git/ai-agent-building-kit/blob/main/skill/building-ai-agents/references/agent-ux-design.md) | 에이전트 UX 20개 설계 규칙 (계획 미리보기, 승인 배급, 정확한 행동 확인, 단계 진행, 안전한 Stop, 인용, 비인격 어휘, 접근성 있는 스트리밍). *[volatile]* 표시된 통계는 직접 검증하지 않아 인용하지 않음 |
| [ji-hun-git/agent-white-hat](https://github.com/ji-hun-git/agent-white-hat) | [`docs/design.md`](https://github.com/ji-hun-git/agent-white-hat/blob/main/docs/design.md) | "장식보다 증거", 판정 색은 항상 단어/아이콘과 함께, 대비 검증, 축소돼도 15 px 이상 텍스트, 라이트/다크 토큰 표 |
| [ji-hun-git/clawmacine](https://github.com/ji-hun-git/clawmacine) | [`css/style.css`](https://github.com/ji-hun-git/clawmacine/blob/main/css/style.css) (`:focus-visible` L28, 2 px, offset 4 px) · `index.html` (`role="radiogroup"`) | 포커스 링 관례, 모드 선택에 radiogroup 사용 |
| [ji-hun-git/Modus](https://github.com/ji-hun-git/Modus) | [`entry/frontend/src/ambient-motion.css`](https://github.com/ji-hun-git/Modus/blob/main/entry/frontend/src/ambient-motion.css) · [`service-design.css`](https://github.com/ji-hun-git/Modus/blob/main/entry/frontend/src/service-design.css) | **"Ambient motion is decorative. Values, text and interactive positions stay still."**, 44 px 모션 토글/타겟, 3 px 포커스 아웃라인, `:lang(ko) { letter-spacing: normal }` |
| [ji-hun-git/universe-25-simulation](https://github.com/ji-hun-git/universe-25-simulation) | [`viewer/viewer.css`](https://github.com/ji-hun-git/universe-25-simulation/blob/master/viewer/viewer.css) | `prefers-color-scheme` + `data-theme` 수동 오버라이드, 그림자 대신 선 |

**비공개 레포**: 작성자의 비공개 프로젝트 4개를 검토했고, 거기서 **일반화한 교훈만** 이 공개 문서에 반영했다(레포 이름·경로·코드 비공개). 반영한 일반 원칙: 오버레이 패널은 불투명해야 입력을 받는다 · 텍스트는 반투명이 아니라 거의 검정인 단색 카드 위 · 오버레이 전용 색 토큰은 테마에 따라 뒤집히지 않는다 · 상태는 항상 단어와 모양으로 반복한다 · 진폭/진행률을 지어내지 않고 안정적인 경계로 표현 · 긴급 이벤트는 창을 열거나 포커스를 훔치거나 음성을 반복하지 않으며 일정 시간 후 "이전 알림"으로 강등 · 종료 확인은 가장 덜 파괴적인 버튼에 초기 포커스, Esc 복귀, 중복 입력 합침, 5초 복구 · 200% 텍스트 단계, 44 px 타겟, KO/EN, forced-colors · 토큰만 사용, 4의 배수 간격, 한글 line-height ≥1.55 · 도구 사용 동의 카드(스크림, 요약, 승인/거절) · 증거 정직성("통과한 테스트가 많다 ≠ 사용자 검증"). 작성자가 원하면 레포 이름을 밝혀 출처로 표기할 수 있다.

> 공개 레포의 링크는 이 바이블 작성 시점의 기본 브랜치(`main`/`master`)를 가리킨다. 파일이 이동하면 링크가 깨질 수 있다.

---

## 읽는 법

- 규칙마다 근거를 적었다: `HIG`, `M3`, `Fluent`, `WCAG x.y.z`, `APG`, `HAX Gn`, `GAG`, `PAIR`, 또는 이 레포의 코드 경로. **근거 없는 규칙은 "제안(🔵)" 이다.**
- 수치(대비, ζ, 프레임 비용, axe)는 이 레포에서 도구로 측정했고 재현 명령을 함께 적었다.
- 위 목록은 완전하지 않다. 새 자료를 추가할 때는 **열람한 날짜와 그 자료에서 실제로 읽은 내용**을 함께 적는다.
