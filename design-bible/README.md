# Grok Bot Face — Design Bible

> 파랑 구름 얼굴과 오버레이를 **일관되고, 접근 가능하며, 정직한 에이전트 UI** 로 만들기 위한 디자인 규범.
> 주 언어 한국어, 코드·표준 용어는 영어 병기. 모든 수치는 이 레포에서 **도구로 측정**했고 근거 링크를 달았다 (근거 없는 규칙은 *제안 🔵* 으로 표시).

**대상**: 레포의 `/face`, `/overlays/*`, `/shared`, `/desktop`(Electron) 을 만들거나 고치는 사람과 에이전트.
**범례**: ✅ 구현됨 · 🟡 일부 · 🔵 제안(아직 코드에 없음) · ⚠️ 감사에서 발견된 문제.

---

## 챕터

| # | 문서 | 한 줄 요약 |
|---|---|---|
| 00 | [철학 & 원칙](00-philosophy.md) | 8가지 원칙(P1–P8), Do/Don't, 의사결정 순서 |
| 01 | [Foundations](01-foundations.md) | 색 토큰·**대비 계산표**(#2A92FE 포함, 실패 표시), 타이포, 간격, 반경, 엘리베이션, 글래스 재질 |
| 02 | [Motion](02-motion.md) | **실측 spring 표**(`motion.js` 실제 값 ζ/오버슈트/정착), 지속시간·easing, squash&stretch, 안무, 60 fps 예산, reduced-motion 매핑 |
| 03 | [컴포넌트 & 오버레이](03-components-overlays.md) | Live Activity pill 규칙, 위젯, 탭(APG), 글래스, 드로어, 녹음기, **Windows 데스크톱 오버레이 에티켓**, 로컬 API 보안 |
| 04 | [접근성](04-accessibility.md) | **WCAG 2.2 AA → 컴포넌트 매핑**, 키보드·포커스·ARIA, **색각 시뮬레이션**, 전정기관, 인지, 게임 접근성, 테스트 절차 |
| 05 | [AI 에이전트 디자인](05-ai-agent-design.md) | **얼굴 상태 8종 명세**(눈·몸·배지·문구·reduced), 투명성·통제·동의 카드·신뢰·오류·음성·선제성, **HAX 18 → UI 매핑** |
| 06 | [글쓰기 & 마이크로카피](06-writing-microcopy.md) | KO/EN 목소리, 상태·승인·오류 문구 공식, 용어집 |
| 07 | [디자인 토큰](07-tokens.md) | **`tokens.json`(W3C DTCG 2025.10, 공식 스키마 검증)** + CSS 변수, 이름 규칙 |
| 08 | [리뷰 체크리스트 & 스코어카드](08-review-checklist.md) | PR 체크리스트, 100점 스코어카드, 현재 레포 자체 평가 |
| 09 | [참고 자료](09-references.md) | 열람한 출처(링크·용도·열람 여부), 작성자의 레포에서 가져온 관례 |
| 10 | [현재 상태 감사](10-audit.md) | axe 52→21, 파일 경로가 있는 발견 사항(F-01…), **수정한 것**, 로드맵 |

## 도구 (`tools/`, `tokens/`)

| 명령 | 하는 일 |
|---|---|
| `node design-bible/tokens/generate.mjs [--check]` | `shared/tokens.css`·`shared/motion.js` 에서 `tokens.json` + `bible-tokens.css` 생성/검증 |
| `node design-bible/tools/validate-tokens.mjs` | 공식 DTCG 2025.10 JSON Schema 로 검증 (ajv 필요) |
| `node design-bible/tools/contrast.mjs` | 토큰 쌍의 WCAG 대비 표 (예상 외 실패 시 exit 1) |
| `node design-bible/tools/springs.mjs` | 모든 spring 을 실제 솔버로 시뮬레이션해 ζ·오버슈트·정착 표 출력 |
| `python3 design-bible/tools/cvd.py` | 상태 팔레트의 색각 이상 시뮬레이션 ΔE 표 |
| `python3 design-bible/tools/axe-audit.py` | 9개 페이지 axe-core + 타겟 크기 검사 (Playwright 필요) |

## 5분 요약 — 가장 중요한 규칙

1. **상태는 색만으로 말하지 않는다.** 모양 + 텍스트 + 색, 몸체는 항상 브랜드 파랑 #2A92FE.
2. **#2A92FE 는 텍스트 색이 아니다** (흰 배경 3.16:1). 어두운 배경 위 6.37:1 은 OK.
3. **effects(투명도·색)에는 overshoot 금지, spatial 만 허용.** 새 spring 은 표에서 고른다.
4. **reduced-motion 에서도 정보는 남긴다.** 위치는 snap, 장식 루프는 정지, 상태는 텍스트로.
5. **오버레이는 손님이다.** 포커스를 훔치지 않고, 클릭을 통과시키고, 풀스크린 위에 올라오지 않는다.
6. **가짜 데이터를 실제처럼 보여주지 않는다.** 로컬 입력은 신뢰하지 않는다.
7. **되돌릴 수 없는 일은 정확한 행동·대상·결과로 허락을 구한다.** 승인 대기는 조용히, 시간 제한 없이.
8. **자동 검사 통과 ≠ 접근성 적합.** 키보드·스크린리더·확대를 직접 확인한다.

## 이 바이블의 한계 (정직하게)

- **Windows 실기기 / 스크린리더 / 터치 기기 테스트는 하지 못했다.** 데스크톱·SR 관련 항목은 코드 읽기와 공식 문서 기반이며 `미검증` 으로 표시했다.
- 프레임 비용은 헤드리스 Chrome(소프트웨어 렌더링)에서 JS 시간만 쟀다. 합성/페인트 비용은 실기기에서 측정해야 한다.
- 상태 8종과 `proposed` 토큰은 **설계 계약**이며 아직 구현되지 않았다. 현재 구현은 idle·sleeping·hover·bounce·jiggle 뿐이다.
- DTCG 2025.10 은 W3C 표준이 아닌 Community Group 보고서, WCAG 3.0 은 Working Draft 다.
- 외부 자료는 [09](09-references.md) 에 "열람" 여부를 적었다. 열람하지 못한 것은 인용하지 않았다.

## 기여 방법

토큰 → `tokens/generate.mjs` 수정 후 재생성. 문서에 수치를 넣을 땐 해당 도구의 출력에서 복사. 변경 시 [08 체크리스트](08-review-checklist.md)로 자체 점검하고 [10 감사](10-audit.md) 표를 갱신한다.
