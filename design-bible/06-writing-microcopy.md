# 06 · 글쓰기 & 마이크로카피 (KO / EN)

UI 글은 디자인의 일부다. 글이 틀리면 모션·색이 아무리 좋아도 신뢰가 깨진다. 근거: Apple HIG Generative AI (구체적 진행 문구, 막힌 요청 코칭, AI 표시), ai-agent-building-kit `agent-ux-design.md` (오류 공식, 인간적 어휘 금지, 동사 버튼), WCAG 3.3.x(오류 식별·제안), HAX G11.

---

## 6.1 목소리 (Voice & tone)

| 속성 | 한다 | 하지 않는다 |
|---|---|---|
| **차분함** | 사실 → 상태 → 다음 행동 | 느낌표 남발, 과장("대박!"), 이모지 장식 |
| **정직함** | "모르겠어요", "확인이 필요해요" | 근거 없는 확신, "항상/절대" |
| **간결함** | 한 문장 한 생각, 12–20자 레이블 | 장황한 인사, 사과 반복 |
| **존중** | 사용자가 결정, 에이전트는 제안 | 명령형 압박("지금 승인하세요!") |
| **비인격 어휘** | "근거 3건을 찾았어요" | "기뻐요/걱정돼요/미안해요"처럼 감정 주장 |

톤 슬라이더: 상태·오류·승인 요청 = **가장 중립**, 완료·첫 실행 = **살짝 따뜻**(과하지 않게). 급할수록 더 조용하고 더 구체적으로.

## 6.2 한국어 규칙

1. **해요체** 통일(합쇼체 "~합니다"는 법적/보안 고지에만). 반말·과한 애교 금지.
2. 주어를 줄이고 **행동 중심**: "파일 12개를 삭제할까요?" ✓ / "에이전트가 파일 12개를 삭제하려고 합니다" ✗.
3. **버튼은 동사 + 목적어**("삭제 승인", "다시 시도", "거절"). "확인/취소/OK" 단독 금지.
4. 숫자 + 단위 사이 띄어쓰기 없음("12개", "1.8GB"), 코드/경로는 `mono`.
5. 외래어 표기·용어는 **용어집(§6.5)** 대로 고정. 같은 개념에 다른 단어 금지("작업/태스크/잡" 혼용 금지 → "작업").
6. 말줄임표 `…` 는 **진행 중** 에만("찾는 중…"). 완료·오류에 쓰지 않는다.
7. 날짜·시간은 사용자 로케일, 기본 *Asia/Seoul*, 상대 표현은 근거와 함께("5분 전 · 14:02").
8. 글자 간격: 한글에 음수 letter-spacing 금지, `:lang(ko) { letter-spacing: normal; }`, 한글 본문 line-height ≥ 1.55 ([01 §1.4](01-foundations.md) — Modus `service-design.css` 선례, [09](09-references.md)).
9. 높임/피동 남용 금지: "처리되었습니다" → "처리했어요".

## 6.3 영어 규칙

1. **Sentence case**, 마침표는 완전한 문장에만, 느낌표 금지(축하 상황 제외 최대 1개).
2. 버튼은 **verb + object** ("Approve delete", "Try again", "Deny"). "OK/Yes/No" 단독 금지.
3. 능동태, 짧은 단어, 1인칭 "I" 는 사용하지 않음(비인격) — 필요하면 "Grok Bot" 3인칭 또는 주어 생략: "Found 3 sources" ✓ / "I feel confident…" ✗.
4. 진행 중 = 현재진행 + 구체적 행동: "Searching your notes…" ✓ / "Processing…" ✗ (HIG).
5. 숫자는 숫자로("3 of 6"), 단위 간격은 영어 관행("1.8 GB").

## 6.4 문구 패턴

### 상태 (aria-live 문장 겸용)

| 상태 | KO | EN |
|---|---|---|
| idle | 대기 중 | Idle |
| sleeping | 절전 대기 · 탭하면 깨워요 | Resting · tap to wake |
| listening | 듣는 중 | Listening |
| thinking | 생각 중 → (8 s 후) 자료 찾는 중… | Thinking → Searching your notes… |
| working | 작업 중 · 3/6 · 파일 정리 | Working · 3 of 6 · Organizing files |
| needs-approval | 승인이 필요해요 · 파일 12개 삭제 | Approval needed · Delete 12 files |
| success | 완료했어요 · 12개를 휴지통으로 옮겼어요 | Done · Moved 12 files to Trash |
| error | 실패했어요 · 카드가 거절됐어요 | Failed · The card was declined |

### 승인 카드

- 제목: `승인이 필요해요` / `Approval needed`
- 본문 4줄: **동작 / 대상 / 결과 / 이유** (§5.5)
- 버튼: `삭제 승인` · `거절` · `내용 보기` / `Approve delete` · `Deny` · `View details`
- 되돌릴 수 있을 때: `휴지통으로 이동 · 30일간 복구 가능` / `Moves to Trash · recoverable for 30 days`
- 되돌릴 수 없을 때: `이 작업은 되돌릴 수 없어요` / `This can't be undone`

### 오류 공식: **무엇이 · 지금 상태 · 다음 행동**

| KO | EN |
|---|---|
| 결제가 실패했어요. 카드가 거절됐고 주문은 만들어졌지만 결제되지 않았어요. [다른 카드로 다시 시도] [주문 취소] | Payment failed. The card was declined; the order exists but hasn't been charged. [Try another card] [Cancel order] |
| 파일을 찾을 수 없어요. 아무것도 바뀌지 않았어요. [경로 다시 입력] | Can't find the file. Nothing was changed. [Enter the path again] |

규칙: ① 사용자를 탓하지 않는다 ② **아무것도 바뀌지 않았는지**를 말한다 ③ 사과는 한 번(필요할 때만) ④ 코드/에러 ID 는 "자세히"에 접는다 ⑤ 같은 오류 반복은 "같은 오류 3회"로 접는다.

### 범위 밖 요청 (3단계: 인정 · 한계 · 대안)

KO: "결제 정보는 여기서 바꿀 수 없어요. 대신 지원팀에 보낼 요약을 만들어 드릴까요?"
EN: "Billing details can't be changed here. Want a note drafted for support instead?"

> 위 EN 예시는 빌딩 키트의 "acknowledge · state the limit · redirect" 패턴. 1인칭(I/제가)은 쓰지 않고 상황 중심으로 쓴다.

### 빈 상태 / 첫 실행

- "아직 진행 중인 작업이 없어요. 필요할 때 여기에 나타나요." (무엇이 · 언제 나타나는지)
- 첫 실행: `Grok Bot 은 AI 에이전트예요. 파일 정리·검색 같은 일을 도와요. 삭제나 전송처럼 되돌리기 어려운 일은 먼저 물어봐요.` (능력 + 한계 + 통제 — HAX G1·G2)

### 설정/컨트롤 레이블

| KO | EN | 비고 |
|---|---|---|
| 장식 모션 끄기 | Turn off decorative motion | OS reduce-motion 과 별개 |
| 투명 효과 줄이기 | Reduce transparency | |
| 알림 일시중지(1시간) | Pause notifications (1 hour) | |
| 얼굴 숨기기 (Ctrl+Alt+G) | Hide face (Ctrl+Alt+G) | 단축키 병기 |

## 6.5 용어집 (고정)

| 개념 | KO | EN | 금지 |
|---|---|---|---|
| 작업 단위 | 작업 | task | 잡, 태스크, 액션 |
| 사용자 허락 | 승인 | approval | 허가, 컨펌 |
| 사용자가 막는 것 | 거절 | deny | 취소(cancel 과 혼동) |
| 되돌리기 | 되돌리기 | undo | 롤백(개발자 문맥만) |
| 중지 | 중지 | stop | 정지, 멈춤 |
| 에이전트 | Grok Bot | Grok Bot | 봇, 로봇, AI 비서(맥락에 따라 "에이전트"만) |
| 시각 효과 | 모션 | motion | 애니메이션(설정 화면에선 "움직임 효과" 병기 가능) |

## 6.6 접근성을 위한 글

- **보이는 글자 = 접근 가능한 이름**(WCAG 2.5.3). 아이콘 버튼은 `aria-label` = 동작 이름.
- 상태 알림은 **짧은 완결 문장**, 같은 문장 반복 금지, 숫자 변경(진행률)은 알리지 않음([04 §4.6](04-accessibility.md)).
- 색 이름·방향어로만 설명하지 않는다("빨간 버튼", "오른쪽 버튼" ✗ → "삭제 승인 버튼").
- 쉬운 말: 약어·전문 용어는 처음 한 번 풀어 쓴다. 한 문장 한 정보.
- `lang` 속성: 한국어 `ko`, 영어 `en`, 섞인 구절은 `<span lang>`(스크린리더 발음).

## 6.7 체크리스트

- [ ] 버튼이 동사로 시작하나 (OK/확인 금지)
- [ ] 진행 문구가 구체적인가 ("처리 중…" 금지)
- [ ] 오류가 무엇이/상태/다음 행동을 말하나
- [ ] 감정·인격 주장이 없나
- [ ] 용어집과 같은 단어를 쓰나
- [ ] KO/EN 길이 차이로 레이아웃이 깨지지 않나 (KO 가 보통 짧고 EN 이 길다 — 최대폭 기준 설계)
- [ ] 텍스트가 상태의 *유일한* 전달 수단이 아니라, 아이콘/모양과 함께인가
