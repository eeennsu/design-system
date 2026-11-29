# R29 결정 기록 (2026-11-29)

DS 비교 실험에서 웹은 DS 없이 그린 화면이, RN은 DS를 쓴 화면이 이겼다. 이 라운드는 그 결과를 레포에 반영한다. 웹 패키지를 레포에서 빼고, 레포의 목표를 React Native 디자인 시스템으로 다시 쓰고, 첫 RN 소비 앱(spendback)의 피드백 10건을 반영해 `0.7.0`(tokens + native)으로 낸다. 이 문서가 R29의 설계 문서다. 스펙 본문은 결과만 싣고(스펙 "R29 개정 요약", 구현 계획의 첫 태스크가 쓴다) 대안 비교는 여기 둔다.

- 입력
  - `~/my-agent-setup/docs/works/mixed/design-flow/2026-11-28-ds-experiment-design.md` 5 · 6장
  - 같은 폴더 `2026-11-28-amulator-experiment-result.md`("갈래 3: DS를 떼며 막힌 곳")
  - 같은 폴더 `2026-11-29-spendback-experiment-result.md`
  - spendback `docs/ds-feedback.md` 10건(2026-11-29)
- **사용자가 정한 것**(2026-11-29, 그릴링 Q1~Q9): 아래 상태 요약에서 근거가 "사용자"인 줄이다
- **그 밖은 설계자 판단이다.** 근거 열에 "설계자 판단"이라고 적었다. 사용자가 고른 것이 아니다
- 닫힌 결정을 여는 곳은 셋이고 모두 사용자가 열었다: 웹 패키지(스펙 Goal), 간격 · 타이포의 앱 단위 불변(C-5a · 알려진 동작 14), 진한 상태 채움(decisions-r28 10). R25 보류(사용률 막대 Progress의 데이터 값 number prop)는 그대로 보류다

## 왜 하는가

사용자는 DS 소비 앱의 결과물이 마음에 들지 않았다. 불만은 첫인상(색 · 카드 · 모서리), 배치 · 위계, 말로 짚기 어려운 AI 티 셋이었고, 바라는 것은 앱마다 다른 인상과 디자이너 수준의 완성도였다. 실험 설계는 "DS 패키지를 지키는 것도 전제가 아니다. 결정은 실험을 보고 한다"고 정했고, 판정 규칙을 미리 적었다: 갈래 3(DS 없이)이 이기면 웹은 DS를 버린다.

결과는 이렇다.

| 앱 | 이긴 쪽 | 평가자 점수 | 사용자가 든 이유 |
| --- | --- | --- | --- |
| amulator(웹) 챕터 화면 | 갈래 3, DS 없이 | 30 대 27(DS + 재선언) 대 14(DS + 리뷰) | 사이드바 · 본문 · 실습 세 칸 구조, 여백과 간격, 컴포넌트의 쓰임새 |
| spendback(RN) 홈 | 갈래 1, DS 0.6.0 + 재선언 | 27.5 대 20(지금 화면) | 색, 아이콘 배치, 전체적으로 눈에 잘 들어옴 |

웹에서 DS가 진 이유는 세 문서에서 넷으로 읽힌다.

1. 갈래 1은 재선언 통로(C-5b · C-5c)를 다 쓴 최선의 DS였는데도 졌다. 통로가 모자라서가 아니다.
2. 화면 고유의 역할 색(늘 어두운 계기판, 청록 pc, 호박색 바뀐 값)을 DS 어휘가 막는다. 갈래 2는 같은 필요를 "`@theme` 새 토큰이라 막혔다"고 적었다.
3. 부품 안쪽 치수와 동작(Stepper 단계 제목 크기, Chip `disabled` 투명도, Button 아이콘 위치, Table 줄 높이)을 화면에 맞게 바꿀 수 없다.
4. 디자인 스킬이 DS 아래에서는 팔레트 · 형태를 고르지 못한다. 같은 스킬이 DS 위에서는 14점, DS 없이는 30점을 냈다.

RN은 반대였다. DS를 유지한 채 색 · 표면을 재선언하고 앵커와 위계를 넣는 것으로 충분했다. 대신 막힌 곳 10건이 나왔고 그중 1번(간격 · 글자 스텝을 앱이 고르는 통로)은 앱이 이미 계약 밖에서 쓰고 있다.

## 목표 · 하지 않는 것 · 실패 조건

**목표**

- 레포가 실제로 관리하는 것과 문서가 말하는 것을 맞춘다. 웹 패키지를 빼고 목표를 RN 디자인 시스템으로 다시 쓴다
- spendback이 계약 밖에서 쓰는 것 둘(밀도 덮기, 차트 색 `@theme` 추가)을 계약 안으로 들인다
- spendback 홈에서 `className` 조합으로 우회한 것(아이콘 원, 상태 채움, 구분선, 한 줄 말줄임, 카테고리 아이콘)을 DS가 받는다

**하지 않는 것**

- 새 웹 프로젝트의 출발점(공통 색, 공통 부품, 시작 문서)을 이 레포에 두지 않는다
- amulator · spendback 레포를 고치지 않는다(`exp/ds-3` 들이기, 0.7.0 올리기는 각 레포의 일이다)
- design-flow 스킬을 고치지 않는다(아래 "레포 밖 후속")
- Progress 등 데이터 값 number prop(R25 보류), Text 무게 prop(R21), Card 누름 영역 분할
- 밀도 프리셋(`compact` 같은 묶음)

**실패 조건(동작해도 실패다)**

- npm의 `@eeennsu/web` 0.6.0이 설치되지 않게 되거나, amulator `site/`가 깨진다
- 웹을 뺀 뒤 native의 계약이나 화면이 0.6.0과 달라진다(R29가 일부러 바꾼 것 말고)
- 밀도를 재선언하지 않은 앱의 모양이 바뀐다
- 이 레포가 웹 앱에 색이나 부품을 다시 주기 시작한다(실험이 진 방식으로 돌아간다)

## 접근

레포를 어떻게 바꿀지는 셋을 놓고 봤다.

| 접근 | 내용 | 얻는 것 | 잃는 것 |
| --- | --- | --- | --- |
| A. 웹을 뺀다(채택) | `packages/web` · `apps/verify-next` · `apps/verify-vite`를 지우고 태그를 남긴다. tokens는 웹 계약을 덜어 낸다. 배포는 tokens + native | 실험의 판정 규칙 그대로다. R마다 웹 테스트(181 + Playwright 52)를 고치는 비용이 사라진다 | 새 웹 프로젝트마다 색과 기본 부품을 다시 만든다(amulator는 화면 하나에 849줄). 접근성 동작을 앱마다 챙긴다 |
| B. 따라만 간다 | 웹을 workspace에 두고 토큰이 늘 때 맵만 채워 lockstep으로 낸다 | 빨리 만들 화면은 DS로, 인상이 중요한 화면은 직접 그리는 길이 남는다 | 진 쪽을 계속 관리한다. "웹은 DS를 버린다"는 판정 규칙을 다시 여는 것이다 |
| C. 동작만 남긴다 | 모양 없는 부품(Tabs · Stepper · Table 동작과 접근성)으로 줄인다 | 떼면서 다시 만든 동작을 공유한다 | Base UI가 이미 하는 일을 한 겹 더 싼다. 새 패키지 설계가 든다 |

사용자가 A를 골랐다. tokens에는 웹 · native 계약 동등성 테스트(C-17)와 `Record<Tone, …>` 전수 맵이 있어, RN용 토큰을 더하면 웹 코드도 고쳐야 빌드가 돈다. "손대지 않는 동결"은 성립하지 않고 A와 B 중 하나를 골라야 했다.

RN 밀도 통로는 셋을 놓고 봤다.

| 접근 | 내용 | 탈락 이유 |
| --- | --- | --- |
| A. 변수 재선언(채택) | `--spacing-*` · `--text-*`를 재선언 계약에 올린다 | — |
| B. DS 프리셋 | `compact` · `default` 묶음을 DS가 만들고 앱이 고른다 | 앱 하나의 요구로 프리셋을 설계하는 일이다. 값 조합을 DS가 정하면 "앱마다 다른 인상"과 부딪힌다 |
| C. 배율 하나 | 숫자 하나로 간격 · 글자를 함께 줄인다 | 새 변수와 `calc()`가 든다. spendback은 키마다 다르게 줄였다(12 이상과 1 · 2는 그대로) |

## 상태 요약

| # | 항목 | 결정 | 근거 | 되돌리기 |
|---|---|---|---|---|
| 1 | 웹 패키지 | `packages/web` · `apps/verify-next` · `apps/verify-vite`를 레포에서 지운다. 지우기 전 커밋에 태그 `web-final-0.6.0`을 단다 | 사용자(Q1 · Q4) | 중(태그에서 살린다) |
| 2 | npm의 웹 패키지 | `@eeennsu/web` 0.6.0은 그대로 둔다. `npm deprecate`로 안내만 붙인다. 실행 전에 사용자 확인을 받는다 | 사용자(Q4) | 하(`npm deprecate`는 빈 문자열로 푼다) |
| 3 | 새 웹 프로젝트 | 이 레포는 아무것도 주지 않는다 | 사용자(Q5) | — |
| 4 | 레포 목표 | 스펙 Goal · CLAUDE.md를 "React Native 디자인 시스템, npm 패키지 2개"로 다시 쓴다. 웹 조항은 지우지 않고 "R29 폐기"로 표시하고 번호를 유지한다 | 목표는 사용자, 표시 방식은 설계자 판단 | 하 |
| 5 | tokens의 웹 계약 | `webComponents` · `WebKey` · 웹 전용 계약(Tabs · Table · CodeBlock · Prose · Collapsible · Dialog · Drawer · Form · Tooltip · ButtonGroup)과 `Platform`의 `"web"` 분기를 지운다. C-17(웹 · native 동등성 테스트)은 폐기한다 | 설계자 판단 | 중 |
| 6 | tokens의 토큰 CSS | `packages/tokens/themes/*.css`의 모양(웹용 다크 2셀렉터 포함)은 그대로 둔다. native 래퍼가 이미 그 위에 자기 블록을 낸다 | 설계자 판단 | 하 |
| 7 | 밀도 통로(C-5d 신설) | `--spacing-*` 전체와 `--text-*`(글자 크기) 전체가 앱 단위 재선언 계약이다. 줄 높이는 배수라 따라온다 | 사용자(Q2 · Q6) | 상(계약에서 빼면 major) |
| 8 | 밀도 재선언 블록 | `@theme` 블록에 쓴다(spendback이 지금 쓰는 방식이고 기기에서 돈다). 스킴과 무관하다 | 설계자 판단, 착수 게이트로 확인 | 하 |
| 9 | 누름 영역 | 재선언으로 컨트롤이 44px 아래로 내려가는 책임은 앱에 있다. README에 적고, `1` · `2`와 `12` 이상은 그대로 두라는 권고를 함께 적는다 | 책임은 사용자, 권고 문구는 설계자 판단 | 하 |
| 10 | 앱이 더하는 색 토큰 | 앱이 `@theme { --color-<이름> }`로 새 역할 색을 더하는 것을 계약으로 인정한다. 조건은 DS 변수 이름과 겹치지 않을 것, 라이트 · 다크 두 블록을 짝으로 쓸 것(게이트 (3) 실측으로 `@theme inline` 이 됐다. gate-c19 R29) | 사용자(Q7) | 중 |
| 11 | 앱 색과 `cn` 병합 | 앱 색 클래스는 앱 자신의 요소에 쓰는 것이 계약이다. DS 컴포넌트의 `className`에 주어 DS 기본 색을 덮는 것은 보장하지 않는다(알려진 동작으로 적는다) | 설계자 판단 **(확인 필요)** | 하(보장 범위를 넓히는 것은 추가적) |
| 12 | 진한 상태 채움 | `bg.success` · `bg.warning` · `bg.info`를 더한다. `bg.danger`는 이미 있다. 글자를 올리는 짝(`fg.on-*`)과 `variant`는 더하지 않는다 | 넷을 여는 것은 사용자(Q3), 글자 짝 제외는 설계자 판단 | 하(추가는 추가적) |
| 13 | 간격 키 | `9`(36px) · `10`(40px)을 더해 18키 | 사용자(Q3) | 상(키는 계약) |
| 14 | Divider | native에 신설. 가로선 하나, `className`만 받는다 | 들임은 사용자(Q3), API는 설계자 판단 | 중 |
| 15 | Icon `variant` | `variant?: "plain" \| "soft"`(기본 `plain`). `soft`는 `tone`의 연한 채움 원 안에 아이콘을 그린다 | 사용자(Q8), 세부는 설계자 판단 | 중 |
| 16 | Icon 아이콘 통로 | Icon이 `name` 대신 아이콘 컴포넌트를 직접 받는 prop을 연다. `IconName` 28개는 늘리지 않는다 | 사용자(Q3), prop 모양은 설계자 판단 | 중 |
| 17 | Text `numberOfLines` | native Text에 `numberOfLines?: number`를 연다. 배치 값이라 C-14(데이터 값 number prop 금지)에 닿지 않는다고 해석한다 | 사용자(Q3) | 중 |
| 18 | Android 강조색 안내 | README에 적는다. 코드는 없다 | 사용자(Q3) | 하 |
| 19 | 들이지 않는 피드백 | Text 무게 prop(4번), Card 누름 영역 둘(5번) | 사용자(Q3) | — |
| 20 | R 묶음과 버전 | R29 하나로 낸다. `0.7.0`, tokens + native lockstep | 사용자(Q9) | — |
| 21 | 착수 게이트 | native 구현 전에 verify-expo에서 넷을 잰다(11절) | 설계자 판단 | — |
| 22 | 작업 순서 | 웹을 먼저 빼고(태그 → 삭제 → tokens 정리 → 전체 테스트 통과) 그 위에 RN 변경을 올린다 | 설계자 판단 | — |

## 1. 웹을 레포에서 빼기

지우는 것은 `packages/web`, `apps/verify-next`, `apps/verify-vite` 셋이다. 지우기 직전 커밋에 태그 `web-final-0.6.0`을 달아 push한다. 그 커밋은 npm `0.6.0`과 같은 소스다.

따라 고칠 곳은 이렇다(조사 2026-11-29).

- `scripts/verify-pack.mjs`: 기본 대상 `verify-next verify-vite verify-expo`, 패키지 목록 `tokens web native`, `web · native` 타르볼 반복 두 곳
- `scripts/version-set.mjs`: `PACKAGES`
- `.github/workflows/ci.yml`: 웹 빌드 · Playwright 단계가 있으면 뺀다
- `docs/assets/ac23-web-*.png` 등 웹 스크린샷: 스펙 · 게이트 기록이 가리키므로 지우지 않는다
- `packages/native` README와 주석에서 "웹과 같은 …"으로 웹 패키지를 가리키는 문장: 사실이 바뀐 곳만 고친다(웹이 "있었다"는 기록은 둔다)

`packages/native`의 `react` · `react-native` 버전 고정(구현 노트 N-11)과 `verify-expo`는 건드리지 않는다.

## 2. npm

`@eeennsu/web`은 `0.6.0`이 마지막이다. unpublish하지 않는다. amulator `site/`가 0.6.0을 쓰고 있고(확인 2026-11-29, `exp/ds-3` `be07e86`), `@eeennsu/web@0.6.0`은 `@eeennsu/tokens` `0.6.0`에 범위 없이 고정돼 있어(`npm view @eeennsu/web@0.6.0 dependencies`, 확인 2026-11-29) tokens가 `0.7.0`으로 가도 영향이 없다.

`npm deprecate @eeennsu/web "<안내 문구>"`는 밖으로 나가는 일이라 구현 계획의 마지막 태스크에 두고 실행 직전에 사용자에게 문구와 함께 확인받는다. 문구는 "더 관리하지 않는다. 0.6.0이 마지막이다" 정도이고 구현자가 정한다.

## 3. 목표 다시 쓰기

스펙 Goal의 첫 문단과 CLAUDE.md의 "목표" · "범위" · "하지 않는 것" · "현재 코드 상태"를 고친다.

- 무엇인가: React Native(Expo, RN CLI) 앱 공통 개인 디자인 시스템. npm 패키지 2개(`tokens` / `native`)
- 무엇을 주는가: 패키지 설치와 CSS import 한 줄로 화면 작성을 시작한다. 앱은 색(C-5b), 모서리 · 표면 관계(C-5c), 밀도(C-5d)를 재선언해 인상을 정하고, 자기 역할 색을 더한다
- 웹: 2026-11-29 DS 비교 실험 결과로 뺐다. 웹 앱은 앱마다 색과 부품을 직접 만든다. 근거는 이 문서다
- 처음 동기였던 "Next 프로젝트 5개의 드리프트"는 더는 이 레포가 푸는 문제가 아니라고 적는다

스펙의 웹 조항(Topology `components`, AC-7~AC-15, AC-16~AC-19의 웹 부분, C-17, 웹 전용 알려진 동작)은 지우지 않는다. 줄 머리에 **(R29 폐기)** 를 붙이고 번호를 유지한다. R28까지의 개정 요약과 결정 기록은 고치지 않는다. 어느 조항이 웹 전용인지 가리는 일은 구현자가 한다.

## 4. tokens에서 덜어 내는 것

`packages/tokens/src/contracts.ts`(361줄)에서 웹에 묶인 것은 `Platform = "web" | "native"`, `P extends "web" ? … : …` 분기 네 곳(`Press`, `StepItem`, `Link`, `Callout`), `webComponents` 목록, `WebKey`, 웹 전용 계약이다.

- 웹 전용 계약과 `webComponents` · `WebKey`는 지운다
- `Platform`은 `"native"` 하나로 줄이고 `Contracts<P>`의 모양은 유지한다. native 코드의 `Contracts<"native">["Button"]` 호출부를 바꾸지 않기 위해서다. 분기 타입을 평평하게 펴는 것은 구현자가 정한다
- 컴포넌트 토큰 JSON 중 웹 전용(`code-block` · `collapsible` · `dialog` · `drawer` · `table` · `tabs` · `tooltip`)은 native가 읽지 않으면 지운다. 읽는지는 구현자가 확인한다
- `twMergeConfig`와 JS 토큰 객체는 그대로다
- 웹 래퍼를 만드는 빌드 코드도 지운다(빌더 점검 반영). `packages/tokens/scripts/build-outputs.ts`의 `webWrapperCss`와 그것을 `web/themes/<brand>.css`로 쓰는 줄, `scripts/build.ts`의 설명, `packages/tokens/tests/build-output.test.ts`에서 웹 래퍼를 잡는 단언이다. 남겨 두면 `packages/web`을 지운 뒤에도 빌드가 그 폴더를 다시 만든다

아래 "그대로 둔다"는 토큰 파일(`packages/tokens/themes/<brand>.css`)에만 해당한다. 웹 래퍼는 위대로 지운다.

토큰 CSS(`packages/tokens/themes/<brand>.css`)가 내는 `.dark` 블록과 `@media … :root:not(.light)` 블록은 웹용이지만 그대로 둔다. RN에서는 둘 다 무시되고 native 래퍼가 자기 다크 블록을 따로 낸다(R24). 지우면 산출물 스냅숏 테스트와 래퍼 생성 코드를 함께 고쳐야 하고 얻는 것이 없다.

## 5. 밀도 통로 (C-5d)

**계약.** 앱은 DS import 다음에 `@theme` 블록으로 `--spacing-<키>`와 `--text-<스텝>`을 재선언할 수 있다. 대상은 간격 18키 전부와 글자 7스텝의 크기다. 클래스 이름은 그대로라 화면 코드는 바뀌지 않는다.

```css
@import '@eeennsu/native/themes/base.css';

@theme {
  --spacing-3: 11px;
  --spacing-4: 14px;
  --text-md: 15px;
}
```

**DS 코드 변경은 거의 없다.** spendback이 이미 이렇게 쓰고 기기에서 돈다(origin/main `global.css`, 간격 3 · 4 · 6 · 8과 글자 sm~2xl). 실체는 계약 승격, verify-expo 테스트, README다. radius(C-5c)와 같은 성격이다.

**따라 움직이는 것.** native 컨트롤 높이는 고정값이 아니라 `py + 글자 줄 높이 + 테두리`다(Button `sm` 30 · `md` 42 · `lg` 54, plan D-6). 간격이나 글자를 줄이면 Button · Input · Chip이 같이 줄어든다. 이것이 통로의 목적이기도 하다("글자 · 입력 칸 · 여백 · 간격을 약간씩 줄이기", spendback 2026-11-28).

- 줄 높이: native 래퍼가 `--text-*--line-height`를 배수로 낸다(T-N0). 글자 크기를 줄이면 줄 높이가 비례해 준다. 줄 높이 변수는 계약 밖이다
- 굵기: `--text-*--font-weight`도 계약 밖이다
- JS 토큰 객체: 재선언이 닿지 않는다(알려진 동작 11과 같다). Icon 크기(`component.icon.size`, 16 · 20 · 24)는 JS 숫자라 밀도를 따라 줄지 않는다

**바닥.** DS는 최솟값을 강제하지 않는다. README에 적는다: 누름 영역이 44px 아래로 내려가면 앱 책임이다. 간격 `1` · `2`(미세 간격)와 `12` 이상(누름 영역 · 큰 배치)은 그대로 두기를 권한다(spendback의 판단).

**웹과의 차이는 더 없다.** C-5a의 "간격 · 타이포 · component 계층 불변"과 알려진 동작 14의 "앱마다 갈리는 축"을 고친다. 남는 불변은 폰트 패밀리와 component 계층(컴포넌트 소스)이다.

## 6. 앱이 더하는 색 토큰

README가 "`@theme { --color-accent: … }`로 새 클래스를 만들지 않는다. 지원하지 않는다"고 적은 것을 뒤집는다. spendback은 차트 색 일곱 개를 이미 이렇게 쓴다.

```css
:root { --chart-2: #eb6834; }
@media (prefers-color-scheme: dark) { :root { --chart-2: #d95926; } }
@theme { --color-chart-2: var(--chart-2); } /* 게이트 (3) 실측으로 `@theme inline` 이 됐다(gate-c19 R29) */
```

조건은 둘이다. 이름이 DS의 semantic 이름(`canvas`, `surface`, `brand`, `fg-*` 등)과 겹치지 않는다. 스킴에 따라 값이 다르면 `:root`와 다크 블록 두 곳에 짝으로 쓴다(C-5b와 같은 규칙).

**병합의 한계(확인 필요).** `cn`은 `extendTailwindMerge({ override: { theme: twMergeConfig } })`이고 색 키가 DS 목록뿐이다. 그래서 `bg-chart-2`는 색 클래스로 인식되지 않는다. 앱 자신의 `View`에 쓰면 아무 문제가 없다. DS 컴포넌트의 `className`에 주면(`<Card className="bg-chart-2">`) DS 기본 `bg-surface`와 충돌 정리가 되지 않아 둘 다 남고, 어느 쪽이 이기는지는 스타일 순서에 달린다.

- 계약: 앱 색은 앱 자신의 요소에 쓴다. DS 컴포넌트의 기본 색을 앱 색으로 덮는 것은 보장하지 않는다
- 실제 동작은 착수 게이트에서 잰다. 덮이면 알려진 동작에 "된다, 다만 계약 밖"으로, 안 덮이면 "안 된다"로 적는다
- 색 검증자를 "아무 이름이나 색"으로 넓히지 않는다. 그러면 생성되지 않는 클래스(`bg-red-500`)가 DS 기본 색을 밀어내 배경이 사라진다(plan v2 F-4와 같은 사고다)

## 7. 진한 상태 채움

R28은 "진한 상태 채움은 만들지 않는다"고 정했다(decisions-r28 10, 사용자). spendback 홈의 예산 게이지가 90% 이상에서 warning을 채움으로 그려야 했고, 토큰이 없어 글자색 `bg-fg-warning`을 채움으로 썼다. 사용자가 열었다.

- 더하는 것: semantic `bg.success` · `bg.warning` · `bg.info`. 클래스는 `bg-success` · `bg-warning` · `bg-info`다. `bg.danger`는 이미 있다
- 용도: 막대 · 점 · 게이지 같은 도형의 채움이다. 위에 글자를 올리지 않는다
- 더하지 않는 것: `fg.on-success` 같은 글자 짝, Button · Badge의 `variant`. `variant` 4개 고정은 그대로다
- 대비: 글자가 아니라 도형이므로 surface · canvas와 3:1(WCAG 1.4.11)을 base · bakery × 라이트 · 다크에서 맞춘다. 값은 구현자가 primitive 색에서 고르고 `contrast.test.ts`에 넣는다
- `tone`은 그대로 7개다. fg semantic과의 1:1은 깨지지 않는다

## 8. 간격 키 9 · 10

`--spacing-9: 36px`, `--spacing-10: 40px`을 더한다. 간격 열거는 `0`을 빼고 세어 16키에서 18키가 된다(`spacing.json`의 항목 수로는 `0`을 포함해 17에서 19다). 나온 자리는 아이콘 원의 지름이다. spendback이 만든 원은 36px(`size-9`)이고 `10`은 그보다 한 단 큰 원에 쓴다. `twMergeConfig`의 간격 키 목록에도 들어간다. 계약은 추가뿐이다.

이 문서의 "간격 18키"는 모두 `0`을 뺀 수다. `--spacing-0`은 재선언 계약(C-5d)에 넣지 않는다. 0이 아닌 값으로 덮을 이유가 없다.

## 9. native 컴포넌트

**Divider(신설).** 가로선 하나다. props는 `className?`뿐이다. 색은 `border.default`, 굵기 1px이다. 세로선, 글자가 낀 구분선, `tone`은 만들지 않는다. 보조 기술에서는 꾸밈으로 숨긴다. native 컴포넌트는 14개에서 15개가 된다.

**Icon `variant`.** `variant?: "plain" | "soft"`, 기본 `plain`(지금 모양). `soft`는 원(`rounded-full`) 안에 아이콘을 그리고 원의 채움은 `tone`의 연한 채움이다.

| `tone` | 원의 채움 |
| --- | --- |
| `brand` · `success` · `warning` · `info` · `danger` | `bg-<tone>-subtle` |
| `default` · `muted` | `bg-surface-muted` |

원의 지름은 `size`가 정한다. 아이콘 크기(16 · 20 · 24)에 안쪽 여백을 더한 값이고 수치는 구현자가 정한다. spendback이 쓴 조합은 `p-2` + Icon `md`(지름 36)였다. 화면 모양은 verify-expo 화면을 보고 사용자가 확인한다.

**Icon 아이콘 통로.** 카테고리 아이콘(식비, 쇼핑 등)은 앱마다 달라 DS가 목록을 쥘 이유가 없다. Icon이 `name` 대신 아이콘 컴포넌트를 직접 받는 prop을 연다.

- `name`과 새 prop 중 정확히 하나를 준다(타입으로 강제)
- `@eeennsu/tokens`는 lucide에 의존하지 않는다. 계약 타입은 `size`와 `color`를 받는 컴포넌트 타입으로 적는다
- 앱은 `lucide-react-native/icons/<이름>` 경로로 import한다. 목록 파일에서 import하면 아이콘 전부가 번들에 들어간다(구현 노트 F-22). README에 적는다
- Button · Callout의 `icon?: IconName`은 그대로다
- prop 이름은 구현자가 정한다

**Text `numberOfLines`.** `numberOfLines?: number`를 열어 RN Text로 그대로 넘긴다. C-14와 AC-15는 간격 · 크기 같은 스타일 값과 데이터 값을 number prop으로 여는 것을 막는다. `numberOfLines`는 줄 수라는 배치 지시이고 className으로 표현할 수 없어(`line-clamp-*`가 RN에서 도는지는 미확인) 예외로 연다. 스펙 C-14에 이 예외를 적는다. Progress(R25 보류)는 이 예외에 들지 않는다.

## 10. README 소비 규칙

`packages/native/README.md`의 `## 소비 규칙`은 design-flow가 읽는 계약이다. 고칠 곳은 이렇다.

- 재선언 변수 묶음: 메인 색 다섯, 표면 관계 여섯, 모서리 넷에 **밀도**(간격 18키, 글자 7스텝)를 더한다. `@theme` 블록에 쓴다는 것과 5절의 바닥 권고를 적는다
- "간격 · 글자 스케일은 전 앱이 공유한다" 문단과 "간격 · 타이포 · shadow 변수는 재선언 대상이 아니다" 문장을 고친다. shadow는 여전히 대상이 아니다
- "`@theme` 확장과 새 토큰" 항목을 6절대로 다시 쓴다
- **Android 강조색.** 메인 색 재선언은 Android가 그리는 것(스위치, 커서, AlertDialog, 날짜 대화상자)과 첫 프레임 창 배경에 닿지 않는다. 앱이 `colors.xml`에 값을 옮겨 적는다. 다크에서는 채움 brand가 어두운 대화상자 위에서 흐려 보일 수 있어 fg-brand 값을 따로 고른다(spendback `docs/DESIGN.md` 1.9). 알려진 동작 11(JS 토큰 객체) 옆에 둔다
- 웹 패키지를 가리키는 문장을 정리한다

## 11. 착수 게이트

native 구현 전에 verify-expo에서 넷을 잰다. 지금 `apps/verify-expo/global.css`에는 `@theme` 블록이 없어 게이트용 CSS를 더하는 일이 든다. 실패하면 R24처럼 native 래퍼에서 우회하거나 계약 문구를 실측에 맞춘다. 결과는 `docs/gate-c19.md`에 덧붙인다.

1. 밀도 재선언: 소비 앱의 `@theme { --spacing-4: 14px; --text-md: 15px }`가 `p-4` · `text-md`와 Button 높이에 닿는가. `:root` 블록으로도 되는가(되면 README에 어느 쪽이 계약인지 적는다)
2. 글자 재선언 뒤 줄 높이가 배수대로 따라 주는가
3. 앱 색 토큰: `@theme { --color-chart-2 }`가 `bg-chart-2` · `text-chart-2`를 만들고 다크 블록을 따르는가. DS 컴포넌트 `className`에 줬을 때 DS 기본 색과 어느 쪽이 이기는가(게이트 (3) 실측으로 `@theme inline` 이 됐다. gate-c19 R29)
4. 새 간격 키 `9` · `10`과 새 채움 `bg-warning`이 RN에서 생성되는가

## 12. 버전과 순서

`0.7.0`, tokens + native를 함께 낸다. `pnpm version:set`이 두 패키지만 다루게 고친다.

계약이 바뀌는 곳은 이렇다.

- 추가: C-5d, 앱 색 토큰, `bg.success` · `bg.warning` · `bg.info`, 간격 `9` · `10`, Divider, Icon `variant`와 아이콘 통로, Text `numberOfLines`
- 삭제: `@eeennsu/tokens`의 웹 계약 export(`webComponents`, `WebKey`, 웹 전용 `Contracts` 키). 0.x라 minor로 낸다. 이 export를 쓰는 것은 `@eeennsu/web`뿐이고 그쪽은 `tokens@0.6.0`에 고정돼 있다
- 모양이 바뀌는 곳: 없다(재선언하지 않은 앱 기준)

순서는 웹 빼기가 먼저다. 태그 → 삭제 → tokens 정리 → `pnpm -r build` · `pnpm -r test` · `pnpm verify:pack` 통과를 확인한 뒤, 착수 게이트, 토큰 추가, native 컴포넌트, README, 문서(스펙 "R29 개정 요약" · CLAUDE.md · 구현 노트), publish, `npm deprecate` 순이다. publish와 `npm deprecate`는 사용자 확인 뒤에 한다.

## 구현자에게 맡기는 것

- 스펙 조항 중 어느 것이 웹 전용인지 가리기, "R29 폐기" 표시
- `Contracts<P>` 분기 타입을 펼지, 웹 전용 컴포넌트 토큰 JSON을 지울지
- 새 채움 셋의 primitive 값, Divider · Icon `soft`의 치수, 아이콘 통로의 prop 이름
- `npm deprecate` 문구
- 테스트 배치(verify-expo의 재선언 테스트, `contrast.test.ts`, 타입 테스트)

## 확인 필요

- **Icon `soft`의 모양**: verify-expo 화면을 보고 사용자가 확인한다
- **앱 색과 `cn` 병합(11번)**: 게이트 3의 실측으로 문구를 정한다

## 레포 밖 후속

R29에 넣지 않는다.

- design-flow에 "DS 없는 새 웹 프로젝트의 기반(역할 색 블록, 화면 전용 부품) 만들기" 단계를 더하는 일과, `rubric.md`에 판정 기준 1~3(앵커 · 위계 · 맥락)을 들이는 일: my-agent-setup 이슈로 적는다. 지금 design-flow의 "DS 없는 모드"는 이미 있는 체계를 읽기만 하고 새로 만들지 않는다(확인 2026-11-29, `skills/design-flow/SKILL.md`)
- amulator: `exp/ds-3` 들이기, `site/`를 0.6.0에 둘지 떼어 낼지, `worktree-chapter-readability`의 `0c80114` 폐기
- spendback: `0.7.0`으로 올리고 `className` 우회를 새 API로 바꾸기, `docs/ds-feedback.md` 닫기
- design-flow 스킬 설명의 "DS(`@eeennsu/web` · `@eeennsu/native`) 소비 프로젝트" 문구
