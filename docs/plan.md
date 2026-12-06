# 구현 계획 (R23 스펙 기준)

- 작성일: 2026-09-05
- 개정 이력: **v2 (2026-09-05)** — [plan-verification.md](plan-verification.md) 검증 결과 반영. B 2건(F-2 tokens component export 누락, F-4 twMerge `override`), P 21건, N 13건. 사용자 결정 4건(F-1 children `string | string[]`, F-7 컨트롤 투명 테두리, F-9 Expo SDK 57 우선, F-18 ButtonGroup `size` 없음 유지). 각 변경 지점에 `(v2 F-n)` 표기
- R28 추가(2026-11-15): §4.10 값 · 계약 · 클래스, §6 "R28" 절(`### Task 1` ~ `### Task 15`), §7 · §8 R28 행. 스펙 R28 개정 기준
- R29 추가(2026-11-29): §6 "R29" 절(`### Task 16` ~ `### Task 26`). R28 과 번호가 겹치지 않게 이어 붙였다(task-brief 스크립트가 번호로 태스크를 찾는다). 설계는 [decisions-r29.md](decisions-r29.md)이고, 이 절 앞의 §1 ~ §5 웹 서술은 R29 뒤로 역사 기록이다
- 기준 문서: [design-system-spec.md](design-system-spec.md) R23 개정. 결정 근거는 [decisions-r21.md](decisions-r21.md) · [decisions-r22.md](decisions-r22.md) · [decisions-r23.md](decisions-r23.md)이며 이 계획은 닫힌 결정을 다시 열지 않는다
- 이 문서의 지위: 스펙이 "계획 단계"로 넘긴 항목(토큰 인벤토리·값, 컴포넌트별 축 매트릭스, 오버레이 세부, Stack/Box enum, focus ring 토큰, `IconName` 소스, exports·peer·lockstep 버전, 테스트 러너, 검증 앱 위치, R23 토큰 인벤토리 요구 2건)을 결정하고, 구현 태스크와 AC 매핑을 고정한다. 스펙과 충돌하는 내용이 발견되면 스펙을 고치지 않고 [§9 스펙 수정 필요](#9-스펙-수정-필요)에 모은다
- npm 스코프는 `@eeennsu`로 확정됐다(2026-09-05 사용자 결정, §8 D-21). 이 문서·코드·검증 앱은 전부 이 문자열을 그대로 쓴다. 자리표시자는 남아 있지 않다

## 목차

1. [전체 순서와 의존성](#1-전체-순서와-의존성)
2. [C-19 착수 게이트](#2-c-19-착수-게이트)
3. [토큰 인벤토리와 값](#3-토큰-인벤토리와-값)
4. [컴포넌트 API](#4-컴포넌트-api)
5. [패키지 구성](#5-패키지-구성)
6. [구현 태스크](#6-구현-태스크)
7. [AC 매핑](#7-ac-매핑)
8. [결정 사항 요약](#8-결정-사항-요약)
9. [스펙 수정 필요](#9-스펙-수정-필요)

---

## 1. 전체 순서와 의존성

```
Phase 0  T-0   레포 부트스트랩 (pnpm workspace, tsconfig, vitest, 패키지 스캐폴드)
           │
Phase 1  T-T1 → T-T2 → T-T3 → T-T4 → T-T5        tokens        (AC-1 ~ AC-6c)
           │
Phase 2  T-W0 → T-W1 → T-W2 → T-W3/T-W4/T-W5 → T-W6 → T-W7 → T-W8   web   (AC-7 ~ AC-15a, AC-18)
           │
Phase 3  T-V1 (Next) · T-V2 (Vite) → T-V3 (pack 설치)             웹 검증   (AC-16, AC-17, AC-19 웹, AC-24, AC-26 웹)
           │
Phase 4  T-G1 → T-G2                                             C-19 게이트 (통과해야 Phase 5 착수)
           │
Phase 5  T-N0 → T-N1 → T-N2 → T-N3 → T-N4                         native   (AC-20, AC-21, AC-22)   T-N0은 게이트 (2)·(4) 결과로 추가된 토큰 빌드 변경(§2.3)
           │
Phase 6  T-R1                                                    RN 검증   (AC-3 RN, AC-11 RN, AC-19 RN, AC-23, AC-25, AC-26 RN)
           │
Phase 7  T-P1                                                    publish 게이트 (AC-18 최종, lockstep 3패키지 동시 publish)
```

의존성 규칙:

- **Phase 1 → 2 → 3은 C-19 게이트와 무관하게 진행한다.** tokens와 web은 NativeWind에 의존하지 않는다. 단 Phase 1의 토큰 빌드는 native 래퍼 파일도 생성하므로, 게이트 결과에 따라 native 래퍼 내용만 나중에 바뀔 수 있다(§2 (3)·(8))
- **Phase 4는 Phase 3 완료 후가 아니라 Phase 1 완료 후 언제든 시작할 수 있다.** 게이트는 빈 Expo 프로젝트에서 토큰 빌드 산출물(`tokens/themes/base.css` + native 래퍼)과 **T-G1이 만드는 스텁 dist 파일 1개**(v2 F-14. `packages/native/dist`는 Phase 5 산출물이라 게이트 (3)·(8)의 `@source` 스캔 대상은 `bg-brand`를 쓰는 스텁 파일로 대신한다)만 있으면 돌릴 수 있다. 다만 웹 검증을 먼저 끝내는 것을 권장한다 — 웹 검증에서 토큰 산출물의 결함이 잡히면 게이트를 다시 돌려야 하기 때문이다
- **Phase 5·6은 게이트 통과 후에만 착수한다.** native 관련 AC(AC-20 ~ AC-23, AC-25, AC-3 RN절, AC-11 RN절, AC-19 (c), AC-26 RN절)는 전부 게이트 뒤에 있다
- C-19 손절 기준(native 착수 후 2주)은 Phase 5 시작일부터 센다. 시작일은 `docs/gate-c19.md` 말미 "Phase 5 착수일" 항목에 적는다(v2 F-36)
- Phase 7은 웹만 먼저 publish하지 않는다. lockstep 버전(§5.3)이라 3패키지를 함께 낸다. 웹 검증이 끝나고 RN이 진행 중인 기간에는 `workspace:*`로만 소비한다

---

## 2. C-19 착수 게이트

`@eeennsu/native` 구현(Phase 5) 착수 전에 아래 항목을 전부 확인한다. 결과는 `docs/gate-c19.md`에 항목별 통과/실패·확인 방법·고정한 버전을 기록한다(T-G2 산출물).

### 2.1 게이트 실행 환경 (T-G1)

- 새로 만든 빈 Expo 프로젝트 `apps/verify-expo`. NativeWind v5 문서(2026-09-05 조회) 기준 요구 사양은 **Tailwind CSS v4.1+, React Native 0.81+, New Architecture, Reanimated v4+**이며 설치 명령은 `npx expo install nativewind@preview react-native-css@latest react-native-reanimated react-native-safe-area-context` + `npx expo install --dev tailwindcss @tailwindcss/postcss postcss`. 추가로 문서가 요구하는 것(v2 F-23): `package.json`에 `"overrides": { "lightningcss": "1.30.1" }`(미고정 시 `global.css` 역직렬화 오류), `postcss.config.mjs`(`@tailwindcss/postcss`), `nativewind-env.d.ts` 삼중슬래시 참조. 2026-09-05 레지스트리: `nativewind@preview` = 5.0.0-preview.4(peer `tailwindcss >4.1.11`, `react-native-css ^3.0.1`), `react-native-css` 3.0.7(peer RN >=0.81, `@expo/metro-config >=54`), `latest`는 아직 4.2.6
- **Expo SDK(v2 F-9, 사용자 확정)**: 문서 예시는 SDK 54이나 `create-expo-app@latest`는 SDK 57(RN 0.86)을 만들고 peer 범위는 57을 배제하지 않는다. **57로 먼저 게이트를 돌리고**, (7)이 실패하면 `--template blank@sdk-54`로 재생성해 다시 돌린다. 어느 SDK로 통과했는지와 시도 이력을 `docs/gate-c19.md`에 적는다
- NativeWind 버전은 `^` 없이 정확한 버전으로 고정하고, 같은 문자열을 `packages/native/package.json`의 peer와 `apps/verify-expo/package.json`에 쓴다(C-19 고정 정책)
- Metro는 `withNativewind(getDefaultConfig(__dirname))`, PostCSS는 `@tailwindcss/postcss`, babel은 `babel-preset-expo`만(v5는 `nativewind/babel` 프리셋 제거)
- 게이트용 CSS는 Phase 1 산출물 `packages/tokens/themes/base.css`와 native 래퍼를 그대로 쓴다. 게이트에서 토큰 파일을 손대지 않는다. (3)·(8)의 `@source "../dist"` 스캔 대상은 T-G1이 `packages/native/dist/_gate-stub.js`(`className="bg-brand"` 문자열 1줄)로 만들고 T-N1이 실제 dist로 대체한다(v2 F-14)
- 판정 수단은 두 가지를 병행한다 — (a) `jest-expo` + `@testing-library/react-native`의 `toHaveStyle`(NativeWind가 테스트 환경에서 className을 style로 해석할 때), (b) 기기/에뮬레이터 화면 + `useUnstableNativeVariable("--변수")` 값 로그. (a)가 안 되면 (b)만으로 판정하고 그 사실을 기록한다. Windows 환경이므로 (b)는 Android 에뮬레이터 또는 Expo Go 기기. RNTL 14는 `render`가 async(`await render(...)`)이고 peer가 `test-renderer ^1.0.0`(`react-test-renderer` 제거)이므로 T-G1 jest 설정에 반영한다(v2 F-23)

### 2.2 확인 항목

| # | 항목 | 확인 방법 | 통과 기준 | 실패 시 수정할 스펙·AC | 실패 시 계획 변경 |
|---|---|---|---|---|---|
| (1) | `@theme inline` | 토큰 파일의 `@theme inline { --color-brand: var(--bg-brand) }`가 있는 상태에서 `<View className="bg-brand">` 렌더. 배경이 `:root`의 `--bg-brand` 값인지 확인 | 클래스 생성 + 값이 `:root` 변수 해석값 | C-6 산출물 1본 문구, C-5b RN 항목, AC-3 | native용 토큰 파일을 별도 생성(`@theme` 비-inline + 값 직접 기입). AC-5 "동시 전파"는 빌드 스냅샷으로 유지 |
| (2) | `.dark` 루트 셀렉터 | 토큰 파일의 `.dark { --bg-brand: … }` 블록이 있는 상태에서 RN `Appearance.setColorScheme("dark")`로 다크 전환 후 `bg-brand` 값 확인(v2 F-22: NativeWind v5는 자체 `colorScheme.set` API가 없고 `Appearance`를 쓰라고 안내한다. 자체 `useColorScheme`은 deprecated) | 다크 값으로 바뀜(또는 무시되되 `@media` 블록이 대신 동작) | C-20 RN 항목, AC-19 (c) | 무시되면 RN 다크는 (4)의 `@media` 블록만으로 동작하는지 확인하고 C-20 RN 문장을 "`.dark`는 무시, `@media`만 사용"으로 수정 |
| (3) | `@source` | `packages/native/themes/base.css`에 `@source "../dist"`가 있고 dist에 `bg-brand`를 쓰는 파일(T-G1 스텁, v2 F-14)이 있는 상태에서, 소비자 `global.css`에 래퍼 import 한 줄만 두고 클래스가 생성되는지 확인. 소비자 앱 소스에는 `bg-brand`를 쓰지 않는다(래퍼 스캔만으로 생성돼야 함) | 소비자 코드에 클래스 없이도 스타일 적용 | C-3 native 항목, AC-23 | 미지원이면 대안 2개 중 택일 — (a) 소비자 `global.css`에 `@source "../node_modules/@eeennsu/native/dist"` 한 줄 추가를 RN 규칙으로 문서화(C-3 "import 한 줄" RN 예외), (b) RN 컴포넌트 클래스를 빌드 시 CSS로 미리 컴파일해 래퍼에 동봉. (a) 권장 |
| (4) | `:root:not(.light)` | `@media (prefers-color-scheme: dark) { :root:not(.light) { --bg-brand: … } }` 상태에서 `Appearance` 다크로 값 확인. `.light` 클래스가 RN에 개념이 없으므로 `:not(.light)`이 항상 참으로 평가되는지도 확인 | OS 다크에서 다크 값 | C-20 RN 항목, C-6 산출물 | 미지원이면 native 토큰 파일에서 `:not(.light)`을 뺀 `:root` 셀렉터로 낸다(native 전용 산출물 분기). 웹 파일은 무변경 |
| (5) | 복합 폰트 변수 | `@theme { --text-xl: 20px; --text-xl--line-height: 28px; --text-xl--font-weight: 600 }` 상태에서 `<Text className="text-xl">`의 fontSize·lineHeight·fontWeight 확인 | 세 값 모두 적용 | 없음(스펙 C-19 (5)에 대체 경로가 이미 있음) | RN Text 어댑터가 `@eeennsu/tokens`의 `text` JS 객체에서 세 값을 읽어 `style`로 넣는다(T-N2 분기). 이 경우 소비자 `className="text-lg"`는 RN에서 fontSize만 적용될 수 있으므로 `docs/gate-c19.md`에 알려진 동작 후보로 기록 |
| (6) | 소비자 `:root` 재선언 last-wins | 소비자 `global.css`에 래퍼 import 다음 줄에 `:root { --bg-brand: X }` + `.dark` + `@media` 3블록을 쓰고, 라이트/다크 각각에서 `bg-brand` 값이 X/Y인지 확인 | 3블록 모두 last-wins | C-5b RN 항목, AC-26 RN절 | RN 로컬 오버라이드 채널을 `VariableContextProvider` 루트 래핑으로 재설계. 웹 채널 무영향 |
| (7) | Expo SDK · RN 버전 | `nativewind@preview`의 `package.json` peer와 문서 요구 사양을 읽고, `npx create-expo-app@latest`(SDK 57)로 만든 프로젝트에서 (1)~(6)이 도는지 확인. 안 돌면 `--template blank@sdk-54`로 재시도(§2.1, v2 F-9) | 빈 프로젝트가 생성되고 `npx expo start`가 뜬다(수동 확인) + (1)~(6)이 그 SDK에서 판정 가능 | C-19 손절 대체안 검토 → C-3, AC-3, AC-25 | 요구 사양이 현행 Expo SDK와 맞지 않으면 손절 기준과 무관하게 대체안(RN만 Tailwind v3 + NativeWind v4) 검토. 토큰 빌드를 `@theme` CSS + `tailwind.config.js` 두 갈래로 |
| (8) | native 래퍼 구성 | NativeWind v5 문서의 `global.css` 예시는 `@import "tailwindcss/theme.css" layer(theme)` · `preflight.css layer(base)` · `utilities.css` + `@import "nativewind/theme"` 형태다. 래퍼가 C-3대로 `@import "tailwindcss"`를 먼저 포함해도 되는지, `@import "nativewind/theme"`가 필수인지, 소비자 `global.css`에 이미 있는 tailwindcss import와 중복 시 문제가 없는지 확인 | 래퍼 import 한 줄로 RN 컴포넌트 클래스·다크·`:root` 변수가 모두 동작 | C-3 래퍼 규칙(native 항목) | 중복이 문제면 래퍼에서 `@import "tailwindcss"`를 빼고 "소비자 `global.css`에서 tailwindcss(및 `nativewind/theme`) 다음 줄에 래퍼 import"를 규칙으로 문서화(스펙 C-3이 이미 이 대체를 허용) |
| (9) | 테스트 환경 className 해석 | `jest-expo`에서 `<View className="bg-brand">`가 `toHaveStyle({ backgroundColor })`로 검증되는지 | 정보 항목. 통과/실패가 아니라 검증 계층을 정한다 | 없음(AC-25에 격하 규칙이 있음) | 안 되면 AC-11 RN절·AC-25·AC-26 RN절·AC-19 (c)를 className prop 스냅샷 + 수동 확인으로 격하하고 `docs/gate-c19.md`에 명시 |

- CLAUDE.md가 게이트에 포함한 "pnpm peer"(web 래퍼의 `@import "tailwindcss"` peer 해석, C-3)는 웹이 먼저 필요로 하므로 **T-W0에서 선확인**하고, 게이트에서는 (8)로 native 래퍼에 대해 재확인한다
- (1)~(4)·(6)·(7)·(8) 중 하나라도 실패하면 Phase 5를 착수하지 않고 "실패 시 수정할 스펙·AC" 열의 스펙 개정을 먼저 한다. 개정은 스펙 문서에 R24로 기록한다(이 계획이 스펙을 직접 고치지 않는다는 원칙과 별개로, 게이트 실패는 스펙이 예정한 개정 경로다)
- (5)·(9)는 실패해도 착수 가능하며 계획 분기만 바뀐다

### 2.3 게이트 결과 (2026-09-06 실행)

측정 전문은 [gate-c19.md](gate-c19.md), 스펙 개정은 design-system-spec.md "R24 개정 요약". 여기에는 **계획이 바뀐 것만** 적는다.

| # | 결과 | 계획 변경 |
|---|---|---|
| (1) | 통과 | 없음 |
| (2) | **실패** — `.dark`가 RN에서 죽는다 | 토큰 빌드가 native 래퍼에 `@media (prefers-color-scheme: dark) { :root { … } }` 블록을 추가로 낸다. T-T2 래퍼 템플릿 변경 → **T-N0**(아래) |
| (3) | 통과 | 없음. T-N1이 `_gate-stub.js`를 실제 dist로 대체 |
| (4) | **실패** — `:root:not(.light)`의 `:not`이 원인 | (2)와 같은 변경으로 함께 해결. 웹 산출물·`packages/tokens/themes/*.css`는 무변경 |
| (5) | 부분 — lineHeight만 틀린다 | T-N2에 결정 1건이 붙는다(아래 D-31) |
| (6) | 통과 | T-R1의 소비자 `global.css`가 3블록이 아니라 2블록 |
| (7) | **통과**(기기 확인 2026-09-08) | 없음. §5.7 "Expo SDK · RN · NativeWind · react-native-css" 행이 고정됐다 |
| (8) | 통과 — 래퍼 무변경 | §9 S-5(보류) 종결. T-N1의 보류가 풀렸다 |
| (9) | 통과(정보) | T-N1에 확인 1건 추가, T-R1은 `toHaveStyle`로 간다(격하 없음) |

**추가 태스크 T-N0 — native 래퍼 다크 블록 (Phase 5 첫 번째)**

- 읽을 파일: C-6 (R24) 산출물 항목, C-20 RN 항목, `docs/gate-c19.md` (2)·(4)
- 할 일 2건 (둘 다 `packages/tokens/scripts/build-outputs.ts`의 native 래퍼 템플릿):
  1. **다크 블록**(게이트 (2)·(4)) — semantic 다크 값을 `@media (prefers-color-scheme: dark) { :root { … } }` 한 블록으로 추가한다. 값 출처는 web·tokens와 같은 DTCG 소스 1본이고 셀렉터만 다르다
  2. **line-height 단위 없는 배수**(게이트 (5), D-31 (A)) — `@theme { --text-<step>--line-height: <배수> }`를 native 래퍼에서 다시 낸다. 배수 = px ÷ 같은 스텝 fontSize px
- web 래퍼·토큰 CSS는 손대지 않는다
- 완료 조건: `pnpm --filter @eeennsu/tokens build` 후 `packages/native/themes/{base,bakery}.css`에 블록이 있고, 기존 스냅샷 테스트가 갱신된다. 같은 값이 세 곳(토큰 `.dark` · 토큰 `@media` · native 래퍼 `@media`)에 나오므로 **세 블록의 값 동일성을 tokens 테스트가 단언한다**(AC-5 동시 전파)
- 검증: `apps/verify-expo/tests/gate.test.tsx`의 (2)·(4) 특성화 테스트를 "래퍼 다크 블록이 다크에서 적용된다"로 바꾼다
- 닫는 AC: 없음. AC-19 (c)·AC-26 RN절의 전제

**D-31 — (5) lineHeight 처리 경로: (A) native 산출물 분기 (사용자 확정 2026-09-06)**

- **(A) 채택.** native 래퍼가 `--text-<step>--line-height`를 **단위 없는 배수**로 다시 낸다(`28px` → `1.75`. 배수 = px 값 ÷ 같은 스텝의 `--text-<step>` px 값). T-N0이 이미 native 전용 블록을 만드므로 파일이 늘지 않고, Text 어댑터가 필요 없어 `text-<step>` 클래스 한 줄로 세 값이 다 맞는다. 소비자가 `className="text-lg"`를 써도 정상
- (B) 탈락: C-19 (5) 원안(RN Text 어댑터가 `@eeennsu/tokens` JS 객체에서 세 값을 읽어 `style`로 넣는다). 소비자 `className="text-lg"`가 RN에서 fontSize만 적용될 수 있어 AC-25 "웹·RN 클래스 어휘 일치"가 약해진다
- 실행 위치: **T-N0**. 다크 블록과 같은 `build-outputs.ts` native 래퍼 템플릿 변경이라 한 태스크로 묶는다. 값 5스텝 — `sm` 20/14 · `md` 24/16 · `lg` 28/18 · `xl` 28/20 · `2xl` 32/24
- 회귀 가드: `apps/verify-expo/tests/gate.test.tsx`의 (5) 특성화 테스트를 `lineHeight: 28`(정상값) 단언으로 바꾼다

---

## 3. 토큰 인벤토리와 값

토큰 소스는 DTCG JSON 1본(`packages/tokens/src/tokens/`)이며 3계층을 디렉터리로 나눈다. 아래 이름이 곧 인벤토리다. **semantic 색의 `:root` 변수 이름은 정해지는 순간 공개 계약(C-5b)이므로**, 이 절의 이름은 T-T1에서 그대로 파일에 옮기고 이후 변경은 major로 취급한다.

### 3.1 이름 규칙 (3종)

semantic 색 하나에 이름이 세 개 생긴다. 역할이 다르므로 혼동하지 않도록 먼저 고정한다.

| 층 | 예시 | 어디에 존재 | 누가 쓰나 |
|---|---|---|---|
| 토큰 경로 | `semantic.bg.brand` | JSON 소스, JS 객체 | 빌드 스크립트, RN 런타임 코드 |
| `:root` 변수 | `--bg-brand` | 토큰 CSS 파일 `:root` · `.dark` · `@media` 3블록 | **소비자 로컬 오버라이드(C-5b 공개 계약)** |
| `@theme inline` 키 → 클래스 | `--color-brand` → `bg-brand` · `text-brand` · `border-brand` | 토큰 CSS 파일 `@theme inline` 블록 | 컴포넌트 구현, 소비자 `className`, `twMergeConfig` 색 키 |

- `:root` 변수 이름은 `--<그룹>-<이름>` (그룹 = `bg` / `fg` / `border`). `@theme inline` 키는 Tailwind 색 네임스페이스 `--color-<이름>`이라 `bg` 그룹은 이름을 뺀다 — `bg-bg-brand` 같은 클래스를 만들지 않기 위해서다. `fg`·`border` 그룹은 클래스 이름에 그룹을 남긴다(`text-fg-muted`, `border-border-focus`)
- 빌드가 `semanticVariables` 맵(`{ brand: "--bg-brand", "fg-muted": "--fg-muted", … }`)을 JS로 내보낸다. C-5b가 말하는 "twMergeConfig 색 키와 1:1"의 실체가 이 맵이며 별도 문서를 두지 않는다

### 3.2 primitive (전 브랜드 공유, 계약 밖)

`:root` 변수로만 존재하고 `@theme`에 넣지 않는다(C-7). 이름 안정성을 보장하지 않는다(알려진 동작 13).

| 램프 | 키 | 값 |
|---|---|---|
| `gray` | 50 · 100 · 200 · 300 · 400 · 500 · 600 · 700 · 800 · 900 · 950 | Tailwind v4 `theme.css`의 `--color-gray-*` oklch 값을 복사 |
| `blue` | 동일 11단 | Tailwind v4 `--color-blue-*` 복사 |
| `red` | 동일 11단 | Tailwind v4 `--color-red-*` 복사 |
| `amber` | 동일 11단 | Tailwind v4 `--color-amber-*` 복사 |
| `zinc` | 동일 11단 | Tailwind v4 `--color-zinc-*` 복사 (R26, base 다크 중립색) |
| DS 반 단계 | `gray-550` · `blue-550` · `blue-650` | R26. `gray-550`은 gray-500 · 600의 oklch 중간값, `blue-550` = `#206FEA` · `blue-650` = `#1B64DA`(decisions-r26 4 · 6) |
| `white` · `black` | — | `oklch(100% 0 0)` · `oklch(0% 0 0)` |

- 5램프 + 반 단계 3개를 둔다(R26 전에는 4램프). `bakery`가 amber를 쓰고 `base`가 쓰지 않아도 primitive는 공유 계층이라 두 브랜드 파일에 똑같이 들어간다(AC-6a diff에서 primitive 블록은 동일해야 한다)
- 값은 Tailwind v4 기본 팔레트를 출발점으로 복사한다. 자체 팔레트 설계는 v1 범위 밖이며, 값 조정은 primitive라 minor다

### 3.3 semantic 색 (브랜드 주입점, 공개 계약)

17개(R26에서 `fg.brand` 추가). `:root` 변수 이름 열이 C-5b 계약이다. 빌드는 `:root`에 primitive 참조가 아니라 **해석된 값**을 쓴다 — 소비자가 primitive를 모른 채 값을 덮을 수 있어야 하고, RN JS 객체도 해석값이어야 하기 때문이다. 별칭 `border.focus` 하나만 `var()` 참조로 남긴다(R26 전에는 `fg.danger`도 별칭).

| 토큰 경로 | `:root` 변수 | `@theme inline` 키 | base light | base dark | bakery light | bakery dark | 용도 |
|---|---|---|---|---|---|---|---|
| `bg.canvas` | `--bg-canvas` | `--color-canvas` | gray-100 (R26, 이전 white) | zinc-950 (R26, 이전 gray-950) | amber-50 | gray-950 | 페이지 배경 |
| `bg.surface` | `--bg-surface` | `--color-surface` | white | zinc-900 (R26) | white | gray-900 | Card · Dialog · Drawer 배경 |
| `bg.surface-muted` | `--bg-surface-muted` | `--color-surface-muted` | gray-200 (R26) | zinc-800 (R26) | amber-100 | gray-800 | 채움 — Input · Textarea · 고르지 않은 Chip(R26), secondary Button · Badge |
| `bg.surface-hover` | `--bg-surface-hover` | `--color-surface-hover` | gray-300 (R26) | zinc-700 (R26) | amber-200 | gray-700 | secondary · ghost · Chip hover |
| `bg.brand` | `--bg-brand` | `--color-brand` | blue-550 (R26) | blue-550 (R26) | amber-600 | amber-500 | primary Button · Badge primary · 고른 Chip |
| `bg.brand-hover` | `--bg-brand-hover` | `--color-brand-hover` | blue-650 (R26) | blue-650 (R26) | amber-500 (R25, 이전 amber-700) | amber-400 | primary hover |
| `bg.danger` | `--bg-danger` | `--color-danger` | red-600 | red-600 (R26) | red-600 | red-500 | danger Button · Badge danger |
| `bg.danger-hover` | `--bg-danger-hover` | `--color-danger-hover` | red-700 | red-700 (R26) | red-700 | red-400 | danger hover |
| `bg.overlay` | `--bg-overlay` | `--color-overlay` | black / 50% | black / 60% | 동일 | 동일 | Dialog · Drawer 스크림 |
| `fg.default` | `--fg-default` | `--color-fg` | gray-900 | zinc-100 (R26) | gray-900 | gray-50 | `tone="default"` |
| `fg.muted` | `--fg-muted` | `--color-fg-muted` | gray-550 (R26) | zinc-400 (R26) | gray-600 | gray-400 | `tone="muted"`, placeholder |
| `fg.brand` | `--fg-brand` | `--color-fg-brand` | blue-650 (R26 신설) | blue-400 | amber-700 | amber-400 | 브랜드 색 글자(`text-fg-brand`) |
| `fg.danger` | `--fg-danger` | `--color-fg-danger` | red-700 (R26, 이전 `var(--bg-danger)`) | red-400 (R26) | red-600 | red-500 | `tone="danger"` |
| `fg.on-brand` | `--fg-on-brand` | `--color-fg-on-brand` | white | white (R26, 이전 gray-950) | gray-950 (R25, 이전 white) | gray-950 | primary Button 글자 |
| `fg.on-danger` | `--fg-on-danger` | `--color-fg-on-danger` | white | white (R26, 이전 gray-950) | white | gray-950 (R25, 이전 white) | danger Button 글자 |
| `border.default` | `--border-default` | `--color-border` | gray-200 (R26) | zinc-800 (R26) | amber-300 | gray-700 | 소비자 구분선 · Card 경계, Tooltip 테두리. **(R27)** Tabs 목록선 · Table · Prose 구분선(blockquote · hr · 표). R26에 "DS 컴포넌트는 쓰지 않는다"고 적었으나 Tooltip이 계속 써 왔다 |
| `border.focus` | `--border-focus` | `--color-border-focus` | `var(--bg-brand)` | `var(--bg-brand)` | 동일 | 동일 | focus ring(§4.6) |

- **(R26) `fg.danger`는 더 이상 별칭이 아니다.** 진한 채움 위 흰 글자와 표면 위 글자를 한 값으로 맞출 수 없어 `fg.brand`와 함께 글자용 값을 따로 둔다(decisions-r26 5). 아래는 R26 전의 근거다.
- **(R26 전) `fg.danger`는 `bg.danger`의 별칭이다.** C-8은 "`variant`와 `tone`의 `danger`는 같은 semantic 색(`color.danger`)"이라고 못 박았고, 동시에 `tone`은 `fg.danger`와 1:1이라고 했다. 두 문장을 동시에 만족시키는 방법은 `--fg-danger: var(--bg-danger)`뿐이다. 소비자가 `--bg-danger`를 덮으면 `--fg-danger`가 따라가고, `--fg-danger`만 덮으면 글자색만 바뀐다. `border.focus`도 같은 이유로 `bg.brand` 별칭이다. 별칭 2개는 §9에 스펙 문구 보강 후보로 적었다
- 브랜드 간 차이는 이 표의 값뿐이다. `bakery`는 brand 램프를 amber로, canvas·surface-muted·surface-hover·border를 amber 계열 저채도로 바꾼다. `base`와 실제로 다른 값이 있어야 AC-6a diff가 의미를 가진다(B-3)
- 다크 값은 `.dark` 블록과 `@media (prefers-color-scheme: dark) { :root:not(.light) }` 블록에 **동일하게** 두 번 쓴다(C-20)
- **(R25)** 흰 on-brand · on-danger 가 base 다크(3.7 · 3.8:1)와 bakery 라이트(3.2:1)에서 4.5:1 이 안 돼 gray-950 으로 바꿨다. bakery 라이트 hover 는 어두운 글자와 맞게 밝은 amber-500 이다. tokens 대비 테스트가 두 브랜드 × 두 스킴의 글자 쌍을 본다(구현 노트 F-23)

### 3.4 간격 · radius · shadow (전 브랜드 공유, 비-inline `@theme`)

| 네임스페이스 | 키 | 값 | 비고 |
|---|---|---|---|
| `--spacing-*` | `0` · `1` · `2` · `3` · `4` · `6` · `8` · `12` · `16` · `20` · `24` | `0` · `4px` · `8px` · `12px` · `16px` · `24px` · `32px` · `48px` · `64px` · `80px` · `96px` | C-7a 희소 열거 + 영점. `--spacing-*: initial` 리셋 뒤 선언. 단독 `--spacing: initial`도 함께 쓴다 — 검증 probe(tailwindcss 4.3.3)에서는 `--spacing-*: initial`만으로 `mt-5`·`w-64`가 안 나와 불필요했으나 peer 하한 4.1과의 차이 가능성으로 유지하고 T-T4 (4)가 재확인한다(v2 F-26) |
| `--radius-*` | `sm` · `md` · `lg` · `xl` · `full` | `8px` · `12px` · `16px` · `20px` · `9999px` (R26, 이전 `4px` · `8px` · `12px`, `xl` 없음) | `--radius-*: initial` 리셋 뒤 선언. R23 요구 (b): 나중에 C-5c 계약이 돼도 되는 이름이라 Tailwind 관용 이름을 그대로 쓴다 |
| `--shadow-*` | `sm` · `md` · `lg` | `0 1px 2px oklch(0 0 0 / 0.05)` · `0 4px 8px oklch(0 0 0 / 0.08)` · `0 12px 24px oklch(0 0 0 / 0.12)` | `--shadow-*: initial` 리셋 뒤 선언. RN은 NativeWind가 `boxShadow`로 해석하며(RN 0.81+), 안 되면 Card·Dialog에서만 쓰므로 영향이 작다 |

### 3.5 타이포 (component 계층 `text.<step>`, 비-inline `@theme`)

| step | `--text-<step>` | `--text-<step>--line-height` | `--text-<step>--font-weight` |
|---|---|---|---|
| `sm` | `14px` | `20px` | `400` |
| `md` | `16px` | `24px` | `400` |
| `lg` | `18px` | `26px` (R26, 이전 28) | `600` (R26, 이전 500) |
| `xl` | `22px` (R26, 이전 20) | `30px` (R26, 이전 28) | `700` (R26, 이전 600) |
| `2xl` | `28px` (R26, 이전 24) | `36px` (R26, 이전 32) | `700` |

- `--text-*: initial`과 `--font-weight-*: initial` 리셋 뒤 선언. `text-base`·`font-bold`는 무효(알려진 동작 1)
- RN은 게이트 (5) 결과에 따라 `text-<step>` 클래스 또는 JS 객체 `text.<step>` 폴백(§2)

### 3.6 fontFamily (비-inline `@theme`, 이름·스케일만 소유)

| 키 | 웹 값 | RN 값 | 비고 |
|---|---|---|---|
| `--font-sans` | `"Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` | `Pretendard` | **사용자 확정(2026-09-05, §8 D-1)**. 로딩은 소비자 책임(웹 `next/font/local` 또는 `@font-face`, RN `expo-font`). 폰트 파일 미동봉(AC-6c). RN 값은 `expo-font`로 등록하는 패밀리 이름과 일치해야 하며, RN에서 무게별 정적 폰트를 쓸 경우 무게별 이름 등록까지 소비자 책임. **(R26)** native 래퍼가 `--font-sans`를 RN 값 하나로 다시 내고 native 텍스트 컴포넌트가 `font-sans`를 쓴다 |

- `--font-*`는 리셋하지 않고 `--font-sans`만 덮어쓴다(C-6). `--font-mono`·`--font-serif`는 v1에서 선언하지 않으므로 Tailwind 기본값이 남는다. 어휘 봉쇄의 예외다. **(R27)** CodeBlock · Prose가 `font-mono`를 쓰게 되어 스펙 알려진 동작 28로 옮겼고(§9 S-7 종결), tokens probe가 `font-mono` 출력을 확인한다(T-W10)
- R23 요구 (b): 이름은 Tailwind 관용 `--font-sans` 그대로 둔다. 나중에 C-5c 계약이 돼도 바꿀 이유가 없다

### 3.7 `@theme inline` 적용 범위 (R23 요구 (a)의 답)

- **inline은 색 네임스페이스만.** `--color-*`가 `var(--bg-…)`를 참조해야 `:root` 재선언이 클래스와 컴포넌트에 함께 전파된다(C-5b 메커니즘)
- **spacing · radius · shadow · text · font는 비-inline `@theme`.** 값이 리터럴이고 참조할 `:root` 변수가 없다. 비-inline이면 Tailwind가 `:root`에 CSS 변수로 남기므로, `--radius-md`·`--font-sans`는 소비자 `:root` 재선언으로 **기술적으로 덮인다**. T-T4 probe가 이를 확인해 기록한다. 계약은 여전히 semantic 색뿐이며(C-5b), C-5c 트리거 충족 전까지 이름 안정성을 약속하지 않는다
- **T-T4 결과 (2026-09-05, tailwindcss 4.3.3, `packages/tokens/tests/probe.test.ts`)**: R23 요구 (a) 확인됨. `rounded-md`는 `border-radius: var(--radius-md)`, `font-sans`는 `font-family: var(--font-sans)`로 컴파일되므로 토큰 CSS 뒤에 온 소비자 `:root { --radius-md: 2px; --font-sans: X }`가 last-wins로 이긴다. 즉 **C-5c를 열 때 필요한 것은 빌드 변경이 아니라 이름을 계약으로 승격하는 결정뿐**이다. 같은 테스트 파일이 F-26도 재확인했다 — `--spacing: initial`을 빼도 4.3.3에서는 `mt-5`가 생성되지 않는다(즉 현재 버전에서는 불필요). peer 하한 4.1과의 차이 가능성 때문에 §3.11대로 유지한다

### 3.8 component 계층 (소스에는 있으나 CSS 변수로 내지 않음)

component 계층 토큰은 소스에 두되, CSS로 나가는 것은 타이포 스텝(§3.5)뿐이다. 나머지는 컴포넌트 구현이 **정적 클래스 문자열**로 옮겨 쓰고(C-4 (2)), 단위 테스트가 JS 객체와 클래스 문자열의 일치를 검사한다(T-W8). 그 JS 객체는 `@eeennsu/tokens`가 `component`로 export한다(§3.10, v2 F-2). 값은 전부 §3.4·3.5의 열거 키로만 구성한다 — 열거에 없는 40px 같은 높이는 고정 `h-*`가 아니라 `py-* + text-*` 조합으로 만든다.

**테두리와 높이(v2 F-7, 사용자 확정)**: Input은 `border border-border`(1px)를 갖고 Button·Badge는 `border border-transparent`를 갖는다. 컨트롤 셋이 같은 `py + text` 조합에서 같은 높이가 되게 하기 위해서다(테두리 없이 두면 Input이 2px 높다). 결과 높이는 `2 × py + line-height + 2` = **sm 30 / md 42 / lg 52**(R26, 이전 lg 54). **(R26)** Input · Textarea는 `border-transparent` + `bg-surface-muted` 채움이다 — 테두리 1px은 투명으로 남아 높이를 맞추고 포커스 · 오류 때만 색이 생긴다. `border`·`border-transparent`는 정적 유틸리티라 리셋 대상이 아니다.

| 컴포넌트 | 토큰 경로 | sm | md | lg |
|---|---|---|---|---|
| Button | `button.paddingX` / `paddingY` / `text` / `radius` / `gap` | `3` / `1` / `sm` / `md` / `1` (높이 30) | `4` / `2` / `md` / `md` / `2` (높이 42) | `6` / `3` / `lg` / `lg` / `2` (높이 52) |
| Input | `input.paddingX` / `paddingY` / `text` / `radius` | `3` / `1` / `sm` / `md` (높이 30) | `3` / `2` / `md` / `md` (높이 42) | `4` / `3` / `lg` / `md` (높이 52) |
| Textarea | `textarea.rows` (+ Input md 패딩·`md` 텍스트 고정) | `3` | `5` | `8` |
| Badge | `badge.paddingX` / `paddingY` / `text` / `radius` | `2` / `0` / `sm` / `full` | `3` / `1` / `sm` / `full` | — (Badge는 `sm` · `md`) |
| Icon | `icon.size` (px) | `16` | `20` | `24` |
| Card | `card.padding` / `radius` | `6` / `xl` (size 없음. R26, 이전 `4` / `lg` + `shadow` `sm` + 테두리) | | |
| Dialog | `dialog.padding` / `radius` / `shadow` / `maxWidth` | `6` / `xl`(R26, 이전 `lg`) / `lg` / `max-w-md`(container 네임스페이스, 리셋 대상 아님) | | |
| Drawer | `drawer.padding` / `width` | `6` / `max-w-sm w-full` | | |
| Tooltip | `tooltip.paddingX` / `paddingY` / `text` / `radius` | `2` / `1` / `sm` / `sm` | | |
| Tabs (R27) | `tabs.paddingX` / `paddingY` / `text` (탭 버튼) | `4` / `2` / `md` (+ 아래 테두리 2px, 높이 42) | | |
| Table (R27) | `table.paddingX` / `paddingY` / `text` (셀 · 머리글) | `3` / `2` / `sm` | | |
| CodeBlock (R27) | `codeBlock.padding` / `text` / `radius` | `4` / `sm` / `lg` (Prose `pre`도 같은 값) | | |
| Collapsible (R27) | `collapsible.paddingX` / `paddingY` / `text` / `radius` (트리거) | `3` / `2` / `md` / `md` (+ 투명 테두리, 높이 42) | | |

- 색 매핑(variant → semantic)은 §4.2 표에 있다
- **(R27)** Prose는 recipe가 없다(Form과 같다). 요소 선택자 조합이라 소스로 옮기면 클래스 목록을 다시 적는 것이 된다. Prose의 `pre` · `th` · `td`는 `codeBlock` · `table` recipe 값을 그대로 쓰고 단위 테스트가 확인한다(§4.9, decisions-r27 20)
- `icon.size`는 클래스가 아니라 lucide `size` prop(JS 값)으로 전달한다 — 20px는 spacing 열거 밖(키 5 없음)이라 `size-5` 클래스가 생성되지 않으며(검증 probe 확인), JS 값 전달은 C-4 (2) 정적 클래스 제약과 무관하다(v2 F-8)

### 3.9 `twMergeConfig` (빌드 생성)

```ts
{
  color:   ["canvas","surface","surface-muted","surface-hover","brand","brand-hover","danger","danger-hover","overlay",
            "fg","fg-muted","fg-brand","fg-danger","fg-on-brand","fg-on-danger","border","border-focus",
            "inherit","current","transparent"],   // R26: Tailwind 정적 색(구현 노트 F-28)
  spacing: ["0","1","2","3","4","6","8","12","16","20","24"],
  radius:  ["sm","md","lg","xl","full"],
  shadow:  ["sm","md","lg"],
  text:    ["sm","md","lg","xl","2xl"],
}
```

- 색 키와 text 크기 키가 겹치지 않는다(C-6). `fg`가 `text-fg`(색)와 `text-md`(크기)로 갈리는 것은 키 목록이 해소한다
- 웹·RN이 각자 `extendTailwindMerge({ override: { theme: twMergeConfig } })`로 `cn()`을 만든다. **`override`여야 한다(v2 F-4, B)** — `extend.theme`는 기본 검증자에 concat이라 spacing의 기본 `isNumber`가 남아 `cn("mt-4","mt-5")`가 `"mt-5"`가 되고(DS 기본값 소실, C-15가 막으려던 동작), `override`는 목록으로 교체해 `"mt-4 mt-5"`가 된다. tailwind-merge 3.6.0 probe로 확인했고 `radius`·`shadow`·`color`도 같은 이유로 `override`. 키 이름(`color` / `spacing` / `radius` / `shadow` / `text`)은 v3 theme 키와 일치
- 알려진 동작 후보(v2 F-27): tailwind-merge의 font-size 스케일에 `base`가 하드코딩돼 있어 `cn("text-md","text-base")`는 `"text-base"`가 된다. `text-base`는 리셋으로 CSS가 없으므로 DS 글자 크기가 사라진다. 소비자가 `text-base`를 쓰지 않는 것이 규칙이며 §9 S-18에 기록

### 3.10 JS 객체 (RN 런타임)

```ts
// @eeennsu/tokens                       브랜드 무관
export const spacing, radius, shadow, text, fontFamily, twMergeConfig, semanticVariables
export const component   // { button, input, textarea, badge, icon, card, dialog, drawer, tooltip } — §3.8 값. T-W8 (6)·T-N2가 읽는다 (v2 F-2). R25 chip, R27 tabs · table · codeBlock · collapsible 추가
export type { Contracts, Platform, Variant, Size, TypographyStep, ControlSize, BadgeSize, Tone, InputKind, FocusHandle, ElementChildren, IconName, WebKey, NativeKey, TabItem /* R27 */, TableColumn /* R27 */, TableRow /* R27 */ }
export { webComponents, nativeComponents }   // contracts.ts re-export (v2 F-2)
// @eeennsu/tokens/brands/base, /brands/bakery   브랜드별 해석값
export const colors = { light: { bg: {…}, fg: {…}, border: {…} }, dark: {…} }
```

- RN 앱은 CSS 래퍼 import(`native/themes/base.css`)와 JS import(`tokens/brands/base`)를 같은 브랜드로 맞춘다. 두 경로가 갈려도 DS 컴포넌트는 JS 색 객체를 읽지 않으므로(알려진 동작 11) DS 렌더는 CSS 쪽을 따른다
- 값은 oklch 문자열 그대로 둔다. RN 0.81+가 oklch 색 문자열을 받는지 T-N1에서 확인하고, 안 되면 빌드가 JS 객체에만 hex를 병기한다(CSS 파일은 무변경)

### 3.11 토큰 CSS 파일 구조 (`packages/tokens/themes/<brand>.css`)

```css
/* 생성 파일. 직접 수정 금지 */
:root { /* primitive 전량 */ /* semantic light 해석값 */ }
.dark { /* semantic dark */ }
@media (prefers-color-scheme: dark) { :root:not(.light) { /* semantic dark, 동일 값 */ } }
@theme {
  --color-*: initial; --spacing-*: initial; --spacing: initial;
  --radius-*: initial; --shadow-*: initial; --text-*: initial; --font-weight-*: initial;
  /* spacing, radius, shadow, text, font-sans 선언 */
}
@theme inline { /* --color-<이름>: var(--<그룹>-<이름>) 17개(R26) */ }
```

- 레이어를 쓰지 않는다. 소비자 무레이어 `:root` 재선언이 "같은 셀렉터·같은 특이성·뒤가 이김"으로 덮인다(C-5b). Tailwind가 `@theme` 변수를 `@layer theme`에 넣는 것은 Tailwind 몫이고 semantic `:root` 블록은 DS가 레이어 밖에 직접 쓴다

---

## 4. 컴포넌트 API

### 4.1 공통 타입 (`@eeennsu/tokens/src/contracts.ts`)

```ts
export type Platform = "web" | "native";

export type Variant = "primary" | "secondary" | "ghost" | "danger";          // C-8, 4개 고정
export type Size = "sm" | "md" | "lg" | "xl" | "2xl";                        // C-7a 전역 5단
/** 글자 크기·행간·무게를 함께 바꾸는 타이포 스텝. Text 전용 의미 */
export type TypographyStep = Size;
export type ControlSize = Extract<Size, "sm" | "md" | "lg">;
export type BadgeSize = Extract<Size, "sm" | "md">;
export type Tone = "default" | "muted" | "danger";                           // C-8
export type InputKind = "text" | "password" | "email" | "number";            // C-11
export type FocusHandle = { focus(): void; blur(): void };                   // C-17 ref 핸들

/** 컨테이너 children: 문자열 제외 엘리먼트 노드 (C-17) */
export type ElementChildren = ReactElement | boolean | null | undefined | ElementChildren[];

type Press<P extends Platform> = P extends "web" ? { onClick?: () => void } : { onPress?: () => void };
```

- 공통 규칙: 모든 컴포넌트가 `className?: string`을 받고, `style`을 받지 않으며, `{...rest}` 스프레드가 없다(AC-11a). 계약 타입은 `interface`가 아니라 닫힌 `type` 리터럴로 정의해 AC-11a·AC-15 mapped type 테스트가 "선언된 키 전부"를 순회할 수 있게 한다
- 웹·RN이 구현하는 값은 `FC<Props>`다. React 19에서 `ref`는 일반 prop이므로 `ref?: Ref<FocusHandle>`을 Props에 포함한다(C-4a 최소 버전 근거)

### 4.2 컴포넌트별 축 매트릭스

| 컴포넌트 | 플랫폼 | `variant` | `size` | `tone` | `label` | 제어 API | `ref` | `children` | 그 외 prop |
|---|---|---|---|---|---|---|---|---|---|
| Button | web · native | `Variant` (기본 `primary`) | `ControlSize` (기본 `md`) | — | 필수 | 웹 `onClick` / RN `onPress` | `FocusHandle` | 없음 | `icon?: IconName`, `loading?: boolean`, `disabled?: boolean` |
| ButtonGroup | web | — | — | — | 필수 (`role="group"` + `aria-label`) | — | — | `ReactElement \| ReactElement[]` (Button 엘리먼트. 타입으로 Button만 강제하지는 않는다) | — |
| Input | web · native | — | `ControlSize` (기본 `md`) | — | 필수 (`aria-label` / `accessibilityLabel`) | `value?` / `defaultValue?` / `onValueChange?: (value: string) => void` | `FocusHandle` | 없음 | `kind?: InputKind` (기본 `text`), `id?: string`, `placeholder?: string`, `disabled?: boolean`, `invalid?: boolean` |
| Textarea | web | — | `ControlSize` (행수, 기본 `md`) | — | 필수 | Input과 동일 3종 | `FocusHandle` | 없음 | `id?`, `placeholder?`, `disabled?`, `invalid?` |
| Label | web | — | — | — | — | — | — | `string \| string[]` (v2 F-1) | `htmlFor?: string` |
| Card | web · native | — | — | — | — | — | — | `ElementChildren` | — |
| Badge | web | `Extract<Variant, "primary" \| "secondary" \| "danger">` (기본 `secondary`) | `BadgeSize` (기본 `sm`) | — | — | — | — | `string \| string[]` (v2 F-1) | — |
| Chip (R25) | web · native | — | — (한 크기, 높이 38) | — | 필수 (가시 텍스트 겸 접근성 이름) | 웹 `onClick` / RN `onPress` | `FocusHandle` | 없음 | `selected?: boolean`(제어 전용), `disabled?: boolean` |
| Icon (R25) | web · native | — | `ControlSize` (기본 `md`, 16 · 20 · 24) | `Tone` (기본 `default`) | 선택 (있으면 그림, 없으면 꾸밈) | — | — | 없음 | `name: IconName` |
| Text | web · native | — | `TypographyStep` (기본 `md`) | `Tone` (기본 `default`) | — | — | — | `string \| string[]` | `heading?: "1" \| "2" \| "3"` |
| Stack | web · native | — | — | — | — | — | — | `ElementChildren` | `direction?`, `align?`, `justify?`, `wrap?` (§4.4) |
| Box | web (RN은 v2. v2 F-13) | — | — | — | — | — | — | `ElementChildren` | — |
| Tooltip | web | — | — | — | 필수 (표시 내용 겸 접근성 설명) | `open?` / `defaultOpen?` / `onOpenChange?: (open: boolean) => void` | — | `ReactElement` (앵커 1개) | `side?: "top" \| "bottom" \| "left" \| "right"` (기본 `top`) |
| Dialog | web | — | — | — | 필수 (제목으로 렌더, `aria-labelledby`) | 오버레이 3종 | — | `ReactNode` | — |
| Drawer | web | — | — | — | 필수 (제목으로 렌더, `aria-labelledby`) | 오버레이 3종 | — | `ReactNode` | `side?: "left" \| "right" \| "bottom"` (기본 `right`) |
| Form | web | — | — | — | — | — | — | `ReactNode` | — |
| Tabs (R27) | web | — | — | — | 필수 (탭 목록 `aria-label`, 보이지 않음) | `value?` / `defaultValue?` / `onValueChange?: (value: string) => void` | — | 없음 | `items: TabItem[]` (`{ value: string; label: string; content: ReactNode }`) |
| Table (R27) | web | — | — | — | 선택 (보이는 `<caption>`) | — | — | 없음 | `columns: TableColumn[]` (`{ label: string; align?: "start" \| "end" }`, 기본 `start`), `rows: TableRow[]` (`{ cells: ReactNode[] }`) |
| CodeBlock (R27) | web | — | — | — | 선택 (보이는 `<figcaption>`) | — | — | `string \| string[]` | — |
| Prose (R27) | web | — | — | — | — | — | — | `ReactNode` | — |
| Collapsible (R27) | web | — | — | — | 필수 (트리거 가시 텍스트 겸 접근성 이름) | `open?` / `defaultOpen?` (기본 `false`) / `onOpenChange?: (open: boolean) => void` | — | `ReactNode` (패널) | — |

- `invalid`는 `disabled`·`loading`과 같은 기능 불리언(C-11 예외)이다. Form v1의 오류 표시(C-21)에서 Input 테두리를 danger로 바꾸는 유일한 경로다
- `wrap`은 AC-8이 명시한 기능 불리언이다
- `side`는 열거형 prop이라 C-11에 맞고 RN 대응물이 없어도 웹 전용 컴포넌트라 C-17 "플랫폼 전용 prop 0개"에 걸리지 않는다(Tooltip · Drawer는 v1 웹 전용이며 계약은 tokens에 놓여 v2 RN이 같은 계약을 구현한다)
- Card에 `variant`를 두지 않는다. 표면 하나뿐이고 색을 바꾸려면 `className`이다
- ButtonGroup에 `size`를 두지 않는다(v2 F-18, 사용자 확정). r21 B-8·C-7a는 ButtonGroup을 `size` 컨트롤로 열거하지만 C-13·AC-7·AC-13에는 없다. 자식 Button이 각자 `size`를 가지며, 나중에 그룹 `size`(context 전파)를 추가하는 것은 추가적이다. §9 S-16
- **(R27)** 다섯 개는 웹 전용이고 `variant` · `size` · `tone`이 없다. 모양이 하나씩이고 바꾸려면 `className`이다(Card와 같은 판단). 한 컴포넌트는 계약 키 하나 · `FC<Props>` 하나라 파트를 정적 속성(`Tabs.Tab`)으로 붙이지 않는다 — 맵 동등성(C-17)이 깨진다. 근거와 대안은 decisions-r27 1 ~ 18
- Label·Badge `children`은 `string | string[]`(v2 F-1, 사용자 확정). 스펙 C-17(텍스트 3종 `string | string[]`)과 AC-7(`string`)이 갈리며 Text와 통일하는 쪽을 택했다. `<Badge>{n}개</Badge>` 같은 보간을 허용한다. §9 S-11

**variant → semantic 색 매핑** (Button · Badge 공통. Badge는 hover 없음)

| `variant` | 배경 | 글자 | hover 배경 | 테두리 |
|---|---|---|---|---|
| `primary` | `bg-brand` | `text-fg-on-brand` | `hover:bg-brand-hover` | `border-transparent` (v2 F-7, §3.8) |
| `secondary` | `bg-surface-muted` | `text-fg` | `hover:bg-surface-hover` | `border-transparent` |
| `ghost` | 투명 | `text-fg` | `hover:bg-surface-hover` | `border-transparent` |
| `danger` | `bg-danger` | `text-fg-on-danger` | `hover:bg-danger-hover` | `border-transparent` |

- **(R25)** 눌림 표시는 variant 와 무관하게 `active:opacity-80` 이다. hover 색을 눌림에 쓰면 소비자가 바꾼 배경(`className="bg-danger"`)을 무시하고 누를 때만 brand-hover 로 칠해진다. RN 은 여기에 누름 영역(세로 `hitSlop` sm 9 · md 3, 최소 폭 `min-w-12`)을 더한다(구현 노트 N-17)
- `disabled`는 `opacity-50 pointer-events-none`(정적 유틸리티, 리셋 대상 아님). `loading`은 `icon` 자리에 `loader` 아이콘을 회전시키고 `disabled`와 같은 상태로 만든다. `label`은 항상 렌더한다(알려진 동작 7·9)
- variant별 클래스는 `Record<Variant, string>` 객체 맵으로 둔다(C-4 (2) 정적 리터럴)

### 4.3 오버레이 세부 (웹, Base UI)

Base UI 패키지는 `@base-ui/react`(구 `@base-ui-components/react`에서 2025-12-11 v1.0.0 때 개명. 2026-09-05 최신 1.8.0, peer `react ^17 || ^18 || ^19`. T-W1에서 설치 시점의 stable 버전을 고정). 파트별 import(`@base-ui/react/dialog` 등)를 쓴다. `onOpenChange`는 `(open, eventDetails)` 2인자라 DS가 boolean 하나로 감싼다(T-W7). 1.8에는 `Dialog.Viewport`·`Tooltip.Viewport` 파트가 있으며 필수 여부는 T-W7에서 확인한다(v2 F-28).

| DS | Base UI 파트 | 처리 |
|---|---|---|
| Dialog | `Dialog.Root` (`open` · `defaultOpen` · `onOpenChange` 그대로 전달) → `Dialog.Portal` → `Dialog.Backdrop`(`bg-overlay`) → `Dialog.Popup`(§3.8 recipe + `className` 병합) → `Dialog.Title`(`label` 렌더, `text-xl`) + `children` + 닫기 버튼(`Dialog.Close`, 내부 아이콘 버튼, 공개 계약 아님 — 알려진 동작 9) | `Dialog.Trigger`는 쓰지 않는다(C-12: v1은 제어 API만). `aria-labelledby`는 Base UI가 `Title`로 자동 연결 |
| Drawer | Dialog와 같은 파트 구성. `Popup`에 `side`별 고정 위치 클래스(`fixed inset-y-0 right-0`, …) + `max-w-sm w-full` | 별도 라이브러리 없이 Dialog로 구현. 스와이프 닫기 없음 |
| Tooltip | `Tooltip.Provider`(패키지 내부에서 컴포넌트마다 감싼다 — 소비자 설정 0) → `Tooltip.Root`(제어 3종) → `Tooltip.Trigger render={children}`(앵커) → `Tooltip.Portal` → `Tooltip.Positioner side={side}` → `Tooltip.Popup`(`label` 렌더) | `render`는 내부 구현 디테일(C-10). 앵커 `children`은 `ReactElement` 1개 — Base UI `render`가 엘리먼트 하나를 요구하고, DS Button을 앵커로 쓸 때 Button이 `ref`를 일반 prop으로 받으므로 React 19에서 Base UI가 ref를 주입할 수 있다. Button 이외의 앵커는 소비자 책임(ref를 전달하는 엘리먼트여야 한다) |

- 세 컴포넌트 모두 `"use client"`. Portal 대상은 Base UI 기본(`document.body`)
- 애니메이션은 v1에서 Tailwind 정적 유틸리티(`transition-opacity`)만. Base UI의 `data-open` 속성에 `data-[open]:` 변형을 쓰며 이는 리셋 대상이 아니다
- Dialog 안의 Form은 별도 처리 없음(C-21)

### 4.4 Stack · Box

| | Stack | Box |
|---|---|---|
| 역할 | flex 컨테이너. 배치의 1순위 수단 | 아무 스타일 없는 블록 컨테이너(웹 `div`. RN `View` 구현은 v2 — AC-20의 5개에 없다, v2 F-13). `className`을 붙일 자리 |
| `direction` | `"row" \| "column"` (기본 `column`) | — |
| `align` | `"start" \| "center" \| "end" \| "stretch"` (기본 `stretch`) → `items-*` | — |
| `justify` | `"start" \| "center" \| "end" \| "between"` (기본 `start`) → `justify-*` | — |
| `wrap` | `boolean` (기본 `false`) → `flex-wrap` | — |
| 간격 | 없음. 소비자 `className="gap-4"` (C-14) | 없음 |
| `children` | `ElementChildren` | `ElementChildren` |

- AC-8은 두 컴포넌트를 묶어 "API는 `direction` / `align` / `justify` / `wrap`"이라고 썼고 역할 구분을 계획으로 넘겼다. 이 계획은 **Stack만 네 prop을 갖고 Box는 `children` + `className`뿐**으로 가른다. Box에 같은 네 prop을 주면 두 컴포넌트가 동일해져 둘 중 하나가 죽은 코드가 된다. `align`·`justify`는 `items-*` / `justify-*`의 Tailwind 이름을 따르되 `flex-start` 같은 CSS 원어는 쓰지 않는다(`start`·`end`가 웹·RN 어휘에서 같다)
- RN Stack은 `View`에 `flex-row` / `flex-col`. RN의 `View`는 기본이 column이라 웹도 기본을 `column`으로 맞춘다

### 4.5 `IconName`

- **소스: `@eeennsu/tokens`에 큐레이션한 문자열 리터럴 유니온.** lucide 전체 이름을 타입으로 파생하지 않는다 — 계약이 tokens에 있어 lucide 패키지에 의존할 수 없고, 1,500개 유니온은 타입 검사 비용만 늘리며, 웹·RN lucide 패키지 버전이 어긋나면 이름이 갈린다
- v1 목록 24개: `check` `x` `plus` `minus` `trash` `pencil` `search` `chevron-down` `chevron-up` `chevron-left` `chevron-right` `arrow-left` `arrow-right` `menu` `settings` `user` `mail` `lock` `eye` `eye-off` `info` `alert-circle` `loader` `external-link`
- **(R25)** 4개를 더해 28개: `home`(House) `list`(List) `chart-pie`(ChartPie) `calendar`(Calendar). 버튼 밖에서는 공개 `Icon`(`name` · `size` · `tone` · `label?`)으로 쓴다. 공개 Icon 은 색을 상속하지 않고 `tone` 으로 갖는다 — 아래 `currentColor` 는 Button 안의 아이콘(`Glyph`) 얘기다. RN 은 lucide 를 아이콘별 경로(`lucide-react-native/icons/<이름>`)로 import 한다(Metro 는 tree shaking 이 없다, 구현 노트 F-22)
- 웹 `packages/web/src/icon.tsx`: `const icons: Record<IconName, LucideIcon> = { check: Check, trash: Trash2, "alert-circle": CircleAlert, … }` — `Record<IconName, …>`이라 목록에 있는데 매핑이 빠지면 컴파일 에러. RN도 `lucide-react-native`로 동일 맵. 이름 추가는 tokens 목록 + 양쪽 맵 3곳이며 한쪽만 고치면 타입 에러가 잡는다. 맵에는 lucide **정식 export 이름**만 쓴다(v2 F-6: lucide 1.41.0에서 `AlertCircle`은 `CircleAlert`의 별칭이며 별칭은 major에서 사라질 수 있다). 24개 전부 `lucide-react`·`lucide-react-native` 1.41.0 양쪽에 존재함을 검증에서 확인
- 크기는 `icon.size`(§3.8)를 lucide `size` prop으로 전달(v2 F-8), 색은 `currentColor`(글자색 상속. C-7c "색은 토큰으로"의 간접 형태, §9 S-17). `size`·`color` prop 없음
- AC-15a: `icon="nope"`·`icon={<Trash />}` 모두 타입 에러. T-W8 타입 테스트

### 4.6 focus ring

- semantic `border.focus`(`--color-border-focus`, `bg.brand` 별칭) 하나로 통일한다. 별도 `ring` 토큰을 두지 않는다
- 웹: 포커스 가능 컴포넌트(Button · Chip(R25) · Input · Textarea · Dialog 닫기 버튼, R27의 Tabs 탭 버튼 · 패널, Collapsible 트리거, Table · CodeBlock 스크롤 영역)에 `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus`. `outline-2`·`outline-offset-2`는 정적 유틸리티라 리셋과 무관하고, 색은 `--color-*` 네임스페이스라 DS 어휘 안이다. `ring-*`은 `--color-ring` 같은 별도 기본값에 기대므로 쓰지 않는다
- RN: Input에 NativeWind `focus:border-border-focus`(TextInput은 `focus:` 변형 지원). Button은 RN에서 키보드 포커스 개념이 약해 v1 무처리. **(R25)** 0.2.0 구현에서 Input · Textarea 의 이 클래스가 빠져 있었고 0.3.0 에서 넣었다(Chip 도 Button 처럼 무처리)

### 4.7 Input · Label · Form 연결

- `kind` → 속성 매핑은 C-11 표를 그대로 구현한다. 자동완성 힌트도 C-11대로 파생한다
- Label ↔ Input: `Label htmlFor` = `Input id`. Input이 `id`를 안 받으면 라벨 연결 없이 `aria-label`만 남는다
- Form: `<form onSubmit={e => e.preventDefault()} className={cn("flex flex-col gap-4", className)}>`. Base UI `Form`은 쓰지 않는다 — Base UI `Form`의 가치는 `errors` 전파인데 v1은 submit·검증 개념이 없고(C-21), Base UI `Field`에 Input을 묶으면 Input 단독 사용과 Form 안 사용의 DOM이 달라진다. 오류 텍스트는 소비자가 `Text tone="danger"`를 놓는다. C-21이 "Base UI `Form` / `Field`를 내부 기반으로 쓰되"라고 한 부분과의 차이는 §9에 적었다

### 4.8 `Contracts<P>` 초안

```ts
export type Contracts<P extends Platform> = {
  Button: { label: string; variant?: Variant; size?: ControlSize; icon?: IconName; loading?: boolean; disabled?: boolean;
            className?: string; ref?: Ref<FocusHandle> } & Press<P>;
  ButtonGroup: { label: string; children: ReactElement | ReactElement[]; className?: string };
  Input: { label: string; kind?: InputKind; size?: ControlSize; id?: string; placeholder?: string; disabled?: boolean; invalid?: boolean;
           value?: string; defaultValue?: string; onValueChange?: (value: string) => void; className?: string; ref?: Ref<FocusHandle> };
  Textarea: { label: string; size?: ControlSize; id?: string; placeholder?: string; disabled?: boolean; invalid?: boolean;
              value?: string; defaultValue?: string; onValueChange?: (value: string) => void; className?: string; ref?: Ref<FocusHandle> };
  Label: { children: string | string[]; htmlFor?: string; className?: string };                       // v2 F-1
  Card: { children: ElementChildren; className?: string };
  Badge: { children: string | string[]; variant?: Extract<Variant, "primary" | "secondary" | "danger">; size?: BadgeSize; className?: string };  // v2 F-1
  Text: { children: string | string[]; tone?: Tone; size?: TypographyStep; heading?: "1" | "2" | "3"; className?: string };
  Stack: { children: ElementChildren; direction?: "row" | "column"; align?: "start" | "center" | "end" | "stretch";
           justify?: "start" | "center" | "end" | "between"; wrap?: boolean; className?: string };
  Box: { children: ElementChildren; className?: string };
  Tooltip: { label: string; children: ReactElement; side?: "top" | "bottom" | "left" | "right";
             open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; className?: string };
  Dialog: { label: string; children: ReactNode; open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; className?: string };
  Drawer: { label: string; children: ReactNode; side?: "left" | "right" | "bottom";
            open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; className?: string };
  Form: { children: ReactNode; className?: string };
};

export const webComponents = ["Button","ButtonGroup","Input","Textarea","Label","Card","Badge","Text","Stack","Box","Tooltip","Dialog","Drawer","Form"] as const;
export const nativeComponents = ["Button","Input","Card","Stack","Text"] as const;
export type WebKey = (typeof webComponents)[number];
export type NativeKey = (typeof nativeComponents)[number];
```

- 맵 테스트(C-17): web은 `expectTypeOf<typeof components>().toEqualTypeOf<{ [K in WebKey]: FC<Contracts<"web">[K]> }>()`, native는 `NativeKey` × `Contracts<"native">`
- 위 초안은 착수 전 모습이다. 지금 목록은 `packages/tokens/src/contracts.ts` 에 있다 — 웹 16개(Chip · Icon 추가, R25), RN 11개(N-16 의 4개와 Chip · Icon)

**(R27) 추가분** — 웹 21개. `nativeComponents`는 그대로다. 각 항목은 그 컴포넌트를 구현하는 태스크(T-W9 ~ T-W13)가 넣는다 — 계약만 먼저 넣으면 web 맵 테스트가 구현 전에 깨진다.

```ts
/** Tabs 항목. 탭 글자와 패널 내용을 한 항목에 묶는다(decisions-r27 2). */
export type TabItem = { value: string; label: string; content: ReactNode };
/** Table 열. `end`는 숫자 열이다 — 머리글과 셀이 `text-end tabular-nums`(decisions-r27 8). */
export type TableColumn = { label: string; align?: "start" | "end" };
/** Table 행. 객체라 행 key · 행 머리글 · 행 강조를 선택 필드로 나중에 더해도 호출부가 깨지지 않는다(decisions-r27 7). */
export type TableRow = { cells: ReactNode[] };

// Contracts<P> 안
  Tabs: { label: string; items: TabItem[]; value?: string; defaultValue?: string;
          onValueChange?: (value: string) => void; className?: string };
  Table: { label?: string; columns: TableColumn[]; rows: TableRow[]; className?: string };
  /** 배열은 Text처럼 줄바꿈 없이 이어 붙는다(JSX 보간 `npm i {pkg}`이 만드는 조각). 줄 배열은 `lines.join("\n")`으로 넘긴다(최종 리뷰). */
  CodeBlock: { children: string | string[]; label?: string; className?: string };
  Prose: { children: ReactNode; className?: string };
  Collapsible: { label: string; children: ReactNode; open?: boolean; defaultOpen?: boolean;
                 onOpenChange?: (open: boolean) => void; className?: string };

// webComponents 끝에 "Tabs", "Table", "CodeBlock", "Prose", "Collapsible"
```

- 다섯 개 모두 `ref` · `style` · `as` · `render` · `asChild`가 없고 `number` 타입 prop이 없다. 기존 mapped type 테스트(AC-11a · AC-12 · AC-15)가 그대로 새 키를 순회한다
- `TabItem` · `TableColumn` · `TableRow`는 `packages/web/src/index.ts`가 `export type { TabItem, TableColumn, TableRow } from "@eeennsu/tokens"`로 다시 내보낸다. pnpm 격리 레이아웃에서는 소비 앱이 `@eeennsu/tokens`를 직접 import할 수 없다(web README). 타입 전용이라 `components` 맵과 맵 테스트는 그대로다
- `Press<P>` 분기가 없어 `Contracts<"web">` · `Contracts<"native">`의 다섯 항목이 같다. RN v2가 구현하면 `nativeComponents`에 넣는 것만으로 맵 테스트가 대칭을 본다
- 실제로 깨지는지 확인(AC-21): T-N4에서 native Button에 임시로 prop 하나를 추가하고 `vitest --typecheck`가 실패하는 것을 기록한 뒤 되돌린다. 컴포넌트 누락도 같은 방식으로 1회 확인

### 4.9 R27 웹 컴포넌트 세부

근거와 대안은 [decisions-r27.md](decisions-r27.md). 여기에는 구현이 따를 값만 적는다. 클래스는 전부 `cn()` 안의 정적 리터럴이다(C-4 (2)).

**Base UI 파트** (`@base-ui/react` 1.8.0, 파트별 import `@base-ui/react/tabs` · `@base-ui/react/collapsible`)

| DS | Base UI 파트 | 처리 |
|---|---|---|
| Tabs | `Tabs.Root`(`value` · `defaultValue ?? items[0]?.value` · `onValueChange`) → `Tabs.List`(`aria-label={label}`) → 항목마다 `Tabs.Tab value`(`label` 렌더) → 항목마다 `Tabs.Panel value`(`content` 렌더) | `Tabs.Indicator`는 쓰지 않는다 — 밑줄은 탭 버튼의 `data-[active]:` 테두리다. `activateOnFocus` · `loopFocus` · `keepMounted`는 Base UI 기본(false · true · false). `onValueChange`는 둘째 인자를 버리고 문자열만 넘긴다 — 탭이 모두 사라지면 Base UI가 `null`을 알린다(최종 리뷰). `"use client"` |
| Collapsible | `Collapsible.Root`(`open` · `defaultOpen` · `onOpenChange`) → `Collapsible.Trigger`(`label` + `Glyph name="chevron-down"`) → `Collapsible.Panel`(`children`) | `keepMounted` · `hiddenUntilFound`는 Base UI 기본(false). `onOpenChange`는 boolean 하나로 감싼다(Dialog와 같다). `"use client"` |

- 두 Base UI 버튼은 `useButton`이 `type="button"`을 붙인다(`internals/use-button/useButton.js`). DS가 따로 넘기지 않는다

**클래스**

| DS | 요소 | 클래스 |
|---|---|---|
| Tabs | 루트 | `flex flex-col` + `className` |
| | 목록 | `flex border-b border-border` |
| | 탭 버튼 | `-mb-px whitespace-nowrap px-4 py-2 text-md border-b-2 border-transparent text-fg-muted hover:text-fg data-[active]:border-brand data-[active]:text-fg` + 포커스 링(§4.6). `-mb-px`는 활성 밑줄 2px를 목록의 1px `border-b` 위에 겹친다. `whitespace-nowrap`은 좁은 폭에서 한국어 라벨이 음절마다 줄을 바꾸지 않게 한다(F-30과 같은 이유, 최종 리뷰) |
| | 패널 | `pt-4` + 포커스 링 |
| Table | 루트(스크롤 영역, `tabIndex={0}`. `label`이 있으면 `role="region"` + `aria-label={label}`, 빈 문자열이면 CodeBlock처럼 속성을 내지 않는다 — `label \|\| undefined`) | `overflow-x-auto` + 포커스 링 + `className` |
| | `table` | `w-full text-sm` (`border-collapse`는 preflight가 이미 준다) |
| | `caption` | `text-start text-sm text-fg-muted pb-2` |
| | `th` | `whitespace-nowrap px-3 py-2 text-start text-fg-muted border-b border-border`. `whitespace-nowrap`은 `th` · `td`에만 둔다 — `table`에 두면 `caption`도 줄을 못 바꾼다(decisions-r27 10: 넓은 표는 줄을 바꾸지 않고 가로로 스크롤한다) |
| | `tr` · `td` | 행마다 `<tr key={인덱스}>`, `row.cells`마다 `<td>`. `td`는 `whitespace-nowrap px-3 py-2 text-sm text-fg border-b border-border` |
| | `align="end"` 열 | `th` · `td` 모두 `text-end tabular-nums` (`Record<"start" \| "end", string>` 맵) |
| CodeBlock | 루트 `figure` | `bg-surface-muted rounded-lg` + `className` |
| | `figcaption` | `px-4 pt-3 text-sm text-fg-muted` |
| | `pre`(스크롤 영역, `tabIndex={0}`. `label`이 있으면 `role="region"` + `aria-label={label}`) | `p-4 overflow-x-auto bg-transparent text-sm font-mono text-fg` + 포커스 링. 공백은 `pre` 기본 `white-space: pre`가 지킨다. `bg-transparent`는 Prose 안에서 Prose의 `pre` 채움이 이 `pre`에 걸려 소비자가 루트에 준 배경을 가리지 않게 한다 |
| Collapsible | 루트 | `className`만 |
| | 트리거 | `group flex w-full items-center justify-between gap-2 border border-transparent rounded-md px-3 py-2 text-md text-fg text-start hover:bg-surface-hover` + 포커스 링 |
| | 꺾쇠(`Glyph`) | `text-fg-muted transition-transform group-data-[panel-open]:rotate-180` |
| | 패널 | `px-3 pt-2` |

**Prose 선택자** — 루트 `text-md text-fg` + 아래 임의 변형 + `className`. 모두 `:where`로 특이성을 낮춘다(decisions-r27 13)

| 대상 | 클래스(예시 표기) |
|---|---|
| 직계 자식 사이 | `[:where(&)>*+*]:mt-4` |
| h1 · h2 · h3 | `[:where(&)_h1]:text-2xl` · `[:where(&)_h2]:text-xl` · `[:where(&)_h3]:text-lg`, 앞 형제가 있으면 `[:where(&)>*+h1]:mt-8` · `[:where(&)>*+h2]:mt-8` · `[:where(&)>*+h3]:mt-6` |
| ul · ol | `[:where(&)_ul]:list-disc` · `[:where(&)_ol]:list-decimal`, 둘 다 `ps-6` |
| li | `[:where(&)_li+li]:mt-1` |
| a | `[:where(&)_a]:text-fg-brand` · `[:where(&)_a]:underline` |
| 인라인 code | `[:where(&)_:not(pre)>code]:` + `font-mono text-sm bg-surface-muted rounded-sm px-1` |
| pre | `[:where(&)_pre]:` + CodeBlock `pre`와 같은 값 + `bg-surface-muted rounded-lg` |
| blockquote | `[:where(&)_blockquote]:` + `border-s-4 border-border ps-4 text-fg-muted` |
| hr | `[:where(&)_hr]:border-border` |
| th · td | `[:where(&)_th]:` · `[:where(&)_td]:` + Table `th` · `td`와 같은 값에 `text-sm`을 더한다(Table은 `table`에 `text-sm`이 있고 Prose에는 그 요소가 없다, T-W11). `whitespace-nowrap`은 더하지 않는다 — 마크다운 표는 줄을 바꿔도 된다 |
| img | `[:where(&)_img]:max-w-full` |

- 이 표기는 설치된 Tailwind 4.3.3에서 확인했다(2026-10-24, 독립 리뷰의 메모리 컴파일). `[:where(&)_h2]:text-xl` → `:where(.…) h2 {…}`, `[:where(&)>*+*]:mt-4` → `:where(.…) > * + *`, `_:not(pre)>code` · `_li+li` · `>*+h2`도 기대대로이고 Oxide 스캐너가 JS 문자열에서 후보를 뽑는다. peer 범위는 `tailwindcss >=4.1`이지만 확인한 것은 4.3.3뿐이라 T-W11의 probe를 회귀 가드로 둔다
- 간격 키는 전부 열거 안이다(`1` · `4` · `6` · `8`). 색 · 글자는 DS 어휘뿐이다

### 4.10 R28 토큰 · 컴포넌트 세부

스펙 R28, 근거 [decisions-r28.md](decisions-r28.md). §3 · §4의 R28 전 표는 그대로 두고 추가분을 여기 모은다. 태스크는 §6 R28 절(Task 1 ~ 15).

**토큰 추가분**

| 종류 | 추가 | 값 |
|---|---|---|
| `--spacing-*` | `32` · `40` · `48` · `64` · `80` · `96` | `128px` · `160px` · `192px` · `256px` · `320px` · `384px` |
| `--text-*` | `3xl` · `4xl` | 36 / 44 / 700 · 48 / 56 / 700. native 래퍼 배수 `44/36` · `56/48` |
| `--font-weight-*` | `normal` · `semibold` · `bold` | 400 · 600 · 700(primitive `regular` · `semibold` · `bold`). `medium`은 내지 않는다 |
| `--font-mono` | 덮어쓰기 | 웹 `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`, RN `JetBrainsMono` |
| primitive | `green` · `orange` · `sky` 11단, `transparent` | Tailwind 4.3.3 `theme.css` 복사, `oklch(0% 0 0 / 0)` |
| `twMergeConfig` | spacing 16키 + `0`, text 7키, 굵기 3키, 색 9키 | Task 1 · 2 |

**semantic 색 추가분(출발값)** — Task 2의 대비 테스트(decisions-r28 12)가 통과하도록 같은 램프 안에서 옮길 수 있다. 옮겼으면 이 표를 고친다.

| 토큰 경로 | `:root` 변수 | `@theme inline` 키 → 클래스 | base light | base dark | bakery light | bakery dark |
|---|---|---|---|---|---|---|
| `bg.brand-subtle` | `--bg-brand-subtle` | `--color-brand-subtle` → `bg-brand-subtle` | blue-50 | blue-950 | amber-100 | amber-950 |
| `bg.success-subtle` | `--bg-success-subtle` | `bg-success-subtle` | green-50 | green-950 | green-50 | green-950 |
| `bg.warning-subtle` | `--bg-warning-subtle` | `bg-warning-subtle` | amber-50 | amber-950 | orange-50 | orange-950 |
| `bg.info-subtle` | `--bg-info-subtle` | `bg-info-subtle` | sky-50 | sky-950 | sky-50 | sky-950 |
| `bg.danger-subtle` | `--bg-danger-subtle` | `bg-danger-subtle` | red-50 | red-950 | red-50 | red-950 |
| `fg.success` | `--fg-success` | `--color-fg-success` → `text-fg-success` | green-800 | green-400 | green-700 | green-400 |
| `fg.warning` | `--fg-warning` | `text-fg-warning` | amber-800 | amber-400 | orange-800 | orange-400 |
| `fg.info` | `--fg-info` | `text-fg-info` | sky-700 | sky-400 | sky-700 | sky-400 |
| `border.surface` | `--border-surface` | `--color-border-surface` → `border-border-surface` | transparent | transparent | transparent | transparent |

- Task 2 대비 실측으로 옮긴 값 둘. base 라이트 `fg.success` green-700 → green-800(canvas 위 4.49 → 6.45). bakery `bg.danger-subtle`은 red-50 · red-950, bakery `fg.danger`는 red-700 · red-400이다(사용자 결정 2026-11-16, decisions-r26 5 재개. red-700/red-50 5.88 · red-400/red-950 5.58).
- bakery `border.surface`는 투명으로 시작한다. Task 11 화면에서 Card가 흐리면(알려진 동작 24) 값을 줄지 그때 정한다(decisions-r28 2)

**계약 추가분(`contracts.ts`)**

```ts
export type Size = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl";
export type Tone = "default" | "muted" | "danger" | "brand" | "success" | "warning" | "info";
export type StepItem<P extends Platform> = { value: string; label: string; content?: P extends "web" ? ReactNode : ElementChildren };
// Contracts<P> 에 더한다
Link: { label: string; tone?: Tone; size?: TypographyStep; className?: string } & (P extends "web" ? { href: string } : { onPress: () => void });
Callout: { children: P extends "web" ? ReactNode : ElementChildren; tone?: Extract<Tone, "info" | "success" | "warning" | "danger" | "brand">; title?: string; icon?: IconName; className?: string };
Stepper: { label: string; items: StepItem<P>[]; value: string; reached?: string; onValueChange?: (value: string) => void; className?: string };
// Collapsible 에 더한다
disabled?: boolean; variant?: Extract<Variant, "ghost" | "secondary">;
```

키 목록 끝에 `"Link"`, `"Callout"`, `"Stepper"`(web Task 7 · 8, native Task 9 · 10). 기본값: Link `tone="brand"` · `size="md"`, Callout `tone="info"`, Collapsible `variant="ghost"`.

**클래스**

| 컴포넌트 | 부분 | 클래스 |
|---|---|---|
| Link (웹) | `<a>` | `rounded-sm hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus` + `tones[tone]` + `steps[size]` |
| Link (native) | Pressable / Text | `self-start active:opacity-80` / `font-sans` + `tones[tone]` + `steps[size]` |
| Callout | 루트 | `flex gap-3 rounded-lg p-4 text-md text-fg break-keep wrap-break-word`(native는 `break-keep wrap-break-word` 제외) + 채움 `Record` `bg-<tone>-subtle` |
| Callout | 제목 · 아이콘 | 제목 `font-semibold` + `text-fg-<tone>`, `Icon size="md" tone={tone}`(label 없음). 레이아웃은 아이콘 열 + 내용 열(제목 → `children`) |
| Stepper | 목록 · 줄 | 웹 `<ol className="flex flex-col">`, 항목 `<li className="flex gap-3 py-2">` = 표시 열 `flex h-6 w-4 shrink-0 items-center justify-center` + 내용 열 `min-w-0 flex-1`(줄 글 → 펼친 단계면 `<div className="mt-2">{content}</div>`) |
| Stepper | 상태 | 지난: 표시 `Glyph name="check" size="sm"`(muted) · 글 `text-md text-fg-muted`, 누를 수 있으면 글이 `<button type="button" className="text-start hover:text-fg rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus">`. 펼친: 표시 `<span className="h-full border-l-2 border-brand" />` · 글 `text-md font-semibold text-fg`. 남은: 표시 없음 · 글 `text-md text-fg-muted` |
| Collapsible `ghost` | 트리거 / 패널 | `… border border-transparent py-2 text-md text-fg-muted hover:text-fg`(가로 여백 · 모서리 · hover 채움 없음) / `pt-2` |
| Collapsible `secondary` | 트리거 / 패널 | `… border border-transparent rounded-md px-3 py-2 text-md text-fg bg-surface-muted hover:bg-surface-hover` / `px-3 pt-2`(채우지 않는다) |
| Card · Input · Textarea · 고르지 않은 Chip | 테두리 | `border-transparent` → `border-border-surface`(Card는 `border border-border-surface` 추가) |
| Badge · Chip | 모서리 | `rounded-full` → `rounded-xl`, recipe `radius` → `{primitive.radius.xl}` |
| Prose | 루트 · `a` | `break-keep wrap-break-word`, `[:where(&)_a:focus-visible]:outline-2 [:where(&)_a:focus-visible]:outline-offset-2 [:where(&)_a:focus-visible]:outline-border-focus` |
| Table | 루트 | `overflow-x-auto` → `overflow-auto` |

- recipe 새 파일: `component/callout.json` `{ padding: 4, radius: lg, gap: 3, text: md }`, `component/stepper.json` `{ paddingY: 2, gap: 3, markerWidth: 4, text: md }`. 기존 `collapsible.json`의 `paddingX 3`은 `secondary`가 쓴다
- Stepper 표시 막대는 `border-l-2`(2px)다. decisions-r28 17의 "폭 2~3px"를 간격 열거 밖 폭 클래스 없이 맞춘다

---

## 5. 패키지 구성

### 5.1 레포 구조

```
design-system/
├─ pnpm-workspace.yaml        packages: ["packages/*", "apps/*"]
├─ package.json               private. 루트 스크립트(build · test · verify · version:set)만. 스크립트는 전부 node(.mjs)로 — Windows PowerShell에서 셸 스크립트가 안 돈다 (v2 F-37)
├─ .gitattributes             `* text=auto eol=lf` — 생성물을 추적하면서 "두 번 실행 diff 0"·스냅샷을 쓰므로 autocrlf 흔들림 차단 (v2 F-25)
├─ .github/workflows/ci.yml   pnpm install → pnpm -r build → pnpm -r test(--typecheck 포함). C-17 "CI에 vitest --typecheck" (v2 F-20)
├─ tsconfig.base.json
├─ vitest.config.ts           test.projects: ["packages/*"] — `vitest.workspace`는 3.2 deprecated·4.0 제거, 현재 5.0 (v2 F-5)
├─ packages/
│  ├─ tokens/                 @eeennsu/tokens
│  │  ├─ src/tokens/{primitive,semantic,component}/*.json   DTCG 소스
│  │  ├─ src/contracts.ts     Contracts · 키 목록 · IconName
│  │  ├─ scripts/build.ts     CSS · JS · twMergeConfig · 래퍼 4개 생성
│  │  ├─ themes/{base,bakery}.css     생성. 내부 산출물
│  │  └─ dist/                tsc + 생성 JS
│  ├─ web/                    @eeennsu/web
│  │  ├─ src/{button,input,…}.tsx · src/cn.ts · src/icon.tsx · src/index.ts
│  │  ├─ themes/{base,bakery}.css     tokens 빌드가 생성
│  │  └─ dist/                tsc 출력(파일별, 번들 없음)
│  └─ native/                 @eeennsu/native (Phase 5)
│     ├─ src/…  themes/…  dist/
└─ apps/                      검증 앱. private. publish 대상 아님
   ├─ verify-next/            AC-16 · AC-19 (b) · AC-24 · AC-26 웹
   ├─ verify-vite/            AC-17 · AC-19 (a)
   └─ verify-expo/            게이트 · AC-23 · AC-19 (c) · AC-25 · AC-26 RN
```

### 5.2 exports · peer dependencies

**`@eeennsu/tokens`**

```jsonc
{
  "exports": {
    ".":               { "types": "./dist/index.d.ts", "default": "./dist/index.js" },
    "./brands/base":   { "types": "./dist/brands/base.d.ts", "default": "./dist/brands/base.js" },
    "./brands/bakery": { "types": "./dist/brands/bakery.d.ts", "default": "./dist/brands/bakery.js" },
    "./themes/*.css":  "./themes/*.css"          // 내부 산출물. 래퍼가 import. 문서화하지 않는다
  },
  "sideEffects": false,
  "peerDependencies": { "@types/react": "*" },   // contracts.ts가 Ref·ReactElement·ReactNode를 react에서 import하므로 .d.ts 해석에 필요. peerDependenciesMeta optional (v2 F-31)
  "peerDependenciesMeta": { "@types/react": { "optional": true } }
}
```

**`@eeennsu/web`**

```jsonc
{
  "exports": {
    ".":              { "types": "./dist/index.d.ts", "default": "./dist/index.js" },
    "./themes/*.css": "./themes/*.css"
  },
  "sideEffects": ["*.css"],
  "dependencies":     { "@eeennsu/tokens": "workspace:*", "@base-ui/react": "<T-W1 고정>", "lucide-react": "<T-W1 고정>", "tailwind-merge": "^3" },
  "peerDependencies": { "react": ">=19", "react-dom": ">=19", "tailwindcss": ">=4.1" }
}
```

**`@eeennsu/native`**

```jsonc
{
  "exports": {
    ".":              { "types": "./dist/index.d.ts", "default": "./dist/index.js" },
    "./themes/*.css": "./themes/*.css"
  },
  "sideEffects": ["*.css"],
  "dependencies":     { "@eeennsu/tokens": "workspace:*", "lucide-react-native": "<T-N1 고정. lucide-react와 같은 버전>", "tailwind-merge": "^3" },
  "peerDependencies": { "react": ">=19", "react-native": ">=0.81", "react-native-svg": "*", "nativewind": "<게이트가 고정한 정확한 preview 버전>", "react-native-css": "<게이트 고정>", "tailwindcss": ">=4.1" }
}
```

- `@eeennsu/tokens`는 web·native의 **일반 의존성**이다. 소비자가 tokens를 직접 설치하지 않아도 래퍼 CSS의 `@import "@eeennsu/tokens/themes/base.css"`가 web 패키지의 `node_modules`에서 해석된다. RN 소비자가 JS 객체를 쓰려고 tokens를 직접 설치하면 버전이 두 벌이 될 수 있으므로 lockstep(§5.3)으로 항상 같은 버전만 존재하게 한다
- `tailwindcss`는 web·native 양쪽 peer다. 래퍼의 `@import "tailwindcss"`가 이 peer로 해석돼야 한다(T-W0 확인)
- `nativewind`는 peer이되 **정확한 버전**을 적는다(C-19 고정 정책). peer에 범위가 아닌 정확한 버전을 쓰는 것이 이례적이지만 스펙이 요구하는 바이며, 승격 후 한 번만 올린다
- `react-native-svg`는 `lucide-react-native`의 peer라 소비자에게 요구된다. Expo 기본 템플릿에 포함되는지 T-G1에서 확인하고 없으면 AC-23 설치 절차에 한 줄 추가한다

### 5.3 버전 · 릴리스

- **lockstep**: 세 패키지가 항상 같은 버전 문자열을 갖고 함께 publish한다. `workspace:*`는 publish 시 정확한 버전으로 치환된다. 한 패키지만 바뀌어도 셋을 같이 올린다 — 계약 타입이 tokens에 있어 web·native가 tokens의 특정 버전과만 맞기 때문이다
- 초기 버전 `0.1.0`. 계약 이름 변경(semantic 변수 · prop 이름)은 0.x에서도 minor 대신 **major 상당으로 CHANGELOG에 표시**한다
- changesets·turborepo는 쓰지 않는다(스펙 "실제로 아플 때 추가"). 버전 올리기는 루트 node 스크립트 `pnpm version:set <v>`가 세 `package.json`을 동시에 갱신한다(v2 F-37)
- publish는 `pnpm -r publish --access public`. T-P1 게이트를 통과한 뒤에만 실행한다

### 5.4 빌드 도구

| 패키지 | 도구 | 이유 |
|---|---|---|
| tokens | `tsx scripts/build.ts` + `tsc` | DTCG 파싱과 CSS 문자열 생성은 200줄 안팎이라 Style Dictionary를 들이지 않는다. 산출물은 CSS 2개 · 래퍼 4개 · JS 3개 · `twMergeConfig` · `semanticVariables` |
| web · native | `tsc`만 (번들러 없음) | (1) 파일별 `"use client"` 지시어를 그대로 보존한다 — 번들러가 지시어를 지우는 문제(C-4 (1))가 원천 차단된다. (2) dist가 파일별로 남아 래퍼의 `@source "../dist"` 스캔이 정적 클래스 문자열을 그대로 읽는다. (3) `.d.ts`가 같은 실행에서 나온다(AC-18). 소비자 번들러(Next · Vite · Metro)가 트리셰이킹을 맡는다 |

- `"use client"` 보존은 T-W8의 dist 검사 테스트가 확인한다(인터랙티브 컴포넌트 파일 첫 줄)
- ESM만 낸다. CJS 이중 출력은 하지 않는다(Next 15+ · Vite · Metro 전부 ESM 소비 가능. 안 되면 그때 추가)

### 5.5 테스트 러너

`packages/*` 러너는 **2개**(Vitest · Playwright)이고, RN 런타임 테스트만 검증 앱 `apps/verify-expo` 안의 `jest-expo`가 맡는다(레포 전체로는 3개. v2 F-32).

| 러너 | 위치 | 담당 |
|---|---|---|
| **Vitest** (`--typecheck` 포함) | `packages/*` | 빌드 스냅샷(AC-5) · diff(AC-6a) · probe 컴파일(AC-6, AC-6b) · 타입 테스트(AC-9 · 10 · 11a · 12 · 13 · 14 · 15 · 15a · 21) · 웹 단위(jsdom + `@testing-library/react`, AC-11 단위 · AC-22 웹 대응) · dist 검사(C-4, AC-18) |
| **Playwright** | `apps/verify-next` · `apps/verify-vite` | AC-16 · AC-17 · AC-19 (a)(b) · AC-24 · AC-26 웹 (a)~(d). computed style을 `@eeennsu/tokens/brands/base` JS 값과 비교 |
| `jest-expo` + `@testing-library/react-native` | `apps/verify-expo`만 | 게이트 (9) · AC-11 RN · AC-19 (c) · AC-22 · AC-25 · AC-26 RN. `packages/native`는 Vitest 타입 테스트만 갖는다 |

- `packages/native`에서 RN 런타임 테스트를 돌리지 않는 이유: RN 컴포넌트 렌더는 Metro 변환·`react-native` preset이 필요해 Vitest에 얹기 어렵고, `jest-expo`를 패키지에 넣으면 러너가 3개가 된다. 검증 앱이 어차피 `jest-expo`를 가지므로 RN 런타임 검증을 거기로 모은다
- probe 컴파일은 `@tailwindcss/node`의 `compile()`에 토큰 CSS와 후보 클래스 목록을 넣어 출력 CSS를 문자열로 검사한다. 브라우저 불필요

### 5.6 검증 앱 위치와 설치 방식

- **레포 안 `apps/`** (위 §5.1). 형제 프로젝트를 쓰지 않는다(C-4a). 새 빈 프로젝트 3개를 각 프레임워크 공식 생성기로 만든다 — `create-next-app`(Tailwind v4 옵션), `create-vite`(react-ts) + Tailwind v4 수동 설치, `create-expo-app`(게이트가 정한 SDK)
- 개발 중에는 `workspace:*`로 DS를 소비한다. **AC-16 · AC-17 · AC-23의 "설치" 판정은 T-V3 · T-R1에서 `pnpm pack` 타르볼을 `file:` 경로로 설치해 다시 돌린다** — `workspace:*`는 심링크라 exports 맵·`files` 필드·`.d.ts` 동봉(AC-18)을 검증하지 못하기 때문이다
- **타르볼 설치는 워크스페이스 밖에서 한다(v2 F-11).** `pnpm pack`은 `workspace:*`를 실제 버전으로 치환하므로 web 타르볼은 `@eeennsu/tokens@0.1.0`을 npm에서 찾다 실패한다(`ERR_PNPM_FETCH_404`, probe 확인). 루트 `pnpm.overrides`로 tokens 타르볼을 지정하면 풀리지만 워크스페이스 소스 `packages/web`의 `workspace:*`까지 타르볼 사본으로 바뀐다. 그래서 `pnpm verify:pack`(node 스크립트)은 (1) tokens·web(T-R1은 native 포함)을 pack, (2) `apps/verify-*`를 워크스페이스 밖 임시 디렉터리로 복사, (3) 그 앱 `package.json`에 `"@eeennsu/web": "file:…tgz"` + `pnpm.overrides: { "@eeennsu/tokens": "file:…tgz" }`, (4) `pnpm install --ignore-workspace`, (5) Playwright/jest 실행. `apps/*` 원본은 `workspace:*`를 유지한다
- 검증 앱은 `private: true`이고 publish 대상이 아니다. Playwright · jest 설정은 각 앱 안에 둔다
- Expo 검증은 Windows 환경이라 iOS 시뮬레이터가 없다. Android 에뮬레이터 또는 Expo Go 기기로 화면 확인을 하고, 기기 확인이 필요한 항목은 결과 문서에 "수동 확인(Android)"으로 적는다

### 5.7 T-0에서 고정할 버전 (기록 위치: 루트 `package.json` + `docs/gate-c19.md`)

| 항목 | 기준 | 비고 |
|---|---|---|
| Node · pnpm | LTS · 최신 9.x 이상 | `packageManager` 필드에 고정 |
| TypeScript | 5.x 최신 | `Extract`·mapped type 테스트만 필요 |
| React · React DOM | `>=19` peer, 개발 의존성은 최신 19.x | C-4a |
| Tailwind CSS | `>=4.1` peer, 개발 의존성은 최신 4.x(검증 시점 4.3.3) | NativeWind v5 요구 사양과 동일 하한. web도 4.1로 두는 이유는 web·native 하한을 하나로 유지해 소비자 안내를 한 줄로 하기 위해서다(v2 F-34). 스펙 C-4a `>= 4`보다 높은 쪽이라 위반 아님 |
| `@base-ui/react` | T-W1 설치 시점 stable | 파트별 import |
| `lucide-react` · `lucide-react-native` | 같은 버전 | 아이콘 이름 일치 |
| `tailwind-merge` | 3.x | `extendTailwindMerge` |
| Vitest · Playwright | 최신 | — |
| Expo SDK · RN · NativeWind · `react-native-css` | **고정 완료(2026-09-06)** — Expo SDK 57(`expo ~57.0.20`) · `react-native 0.86.3` · `nativewind 5.0.0-preview.4` · `react-native-css 3.0.7` | T-G1. `lightningcss 1.30.1`도 함께 고정(`react-native-css` peer). 전체 목록은 [gate-c19.md](gate-c19.md) |

---

## 6. 구현 태스크

각 태스크는 "읽을 파일 → 완료 조건 → 닫는 AC" 순으로 적는다. 완료 조건은 전부 자동 확인이 원칙이고, 수동 확인이 섞이면 명시한다. "읽을 파일"의 스펙 위치는 [design-system-spec.md](design-system-spec.md)의 절 이름이다.

### Phase 0

**T-0 레포 부트스트랩**
- 읽을 파일: 스펙 "패키지 구조", C-4a, [CLAUDE.md](../CLAUDE.md). 이 문서 §5.1 · §5.7
- 할 일: `pnpm-workspace.yaml`, 루트 `package.json`(private, `packageManager`, node 스크립트 `build` · `test` · `verify:pack` · `version:set`), `tsconfig.base.json`, `vitest.config.ts`(`test.projects`, v2 F-5), `.gitattributes`(`* text=auto eol=lf`, v2 F-25), `.github/workflows/ci.yml`(v2 F-20), `.gitignore`(dist · themes 생성물은 **추적한다** — 래퍼 CSS가 publish 대상이므로 `files`에 포함되고, diff 리뷰가 가능해야 AC-6a 검증이 눈에 보인다), `packages/{tokens,web,native}` 스캐폴드. 스캐폴드의 세 `package.json`은 §5.2의 `exports` · `peerDependencies` · `files`까지 포함한다 — T-W0의 peer 해석 확인이 web `package.json`을 전제하기 때문(v2 F-15). 세 `package.json`의 `name`은 `@eeennsu/tokens` · `@eeennsu/web` · `@eeennsu/native`다
- 완료 조건: `pnpm install` 성공. `pnpm -r build`·`pnpm -r test`가 빈 상태로 통과. 세 `package.json`의 `name`이 같은 스코프이고 §5.2 exports·peer가 들어 있다. CI 워크플로가 같은 명령을 돌린다
- 닫는 AC: 없음(C-4a 구조 성립)

### Phase 1 — tokens

**T-T1 토큰 소스**
- 읽을 파일: C-5 · C-5a · C-5b · C-6 · C-7a · C-7b · C-8, AC-1 · 2 · 6c. 이 문서 §3.1 ~ §3.8
- 할 일: `src/tokens/primitive/{color,spacing,radius,shadow,typography}.json`, `src/tokens/semantic/{base,bakery}.json`(light · dark 각각), `src/tokens/component/{text,button,input,textarea,badge,icon,card,dialog,drawer,tooltip}.json`. DTCG 형식(`$value` · `$type`, 참조는 `{primitive.color.blue.600}`). 폰트 패밀리 값은 §8 D-1 결과를 반영
- 완료 조건: JSON 파일이 3디렉터리로 나뉘고, semantic 파일이 primitive 참조만 담으며, 스키마 검증 테스트(참조 해석 가능, 브랜드 간 semantic 키 집합 동일)가 통과
- 닫는 AC: **AC-1**, **AC-2**, **AC-6c**(폰트 파일 부재는 `files` 필드 + T-V3 타르볼 검사로 최종 확인)

**T-T2 빌드 스크립트**
- 읽을 파일: C-3 · C-6 · C-20 · C-5b, AC-3 · 4 · 5. 이 문서 §3.7 · §3.9 ~ §3.11
- 할 일: `scripts/build.ts`가 (1) `themes/{base,bakery}.css`(§3.11 구조), (2) `packages/web/themes/{base,bakery}.css`(`@import "tailwindcss"; @import "@eeennsu/tokens/themes/<brand>.css"; @custom-variant dark {…}; @source "../dist";`), (3) `packages/native/themes/{base,bakery}.css`(`@import "tailwindcss"; @import "@eeennsu/tokens/themes/<brand>.css"; @source "../dist";` — **`@custom-variant dark`는 넣지 않는다.** 스펙 C-20은 웹 래퍼만 선언하고 RN은 NativeWind `dark:` 기본을 쓴다. v2 F-21. 게이트 (8) 결과로 `@import "tailwindcss"` 유무가 바뀔 수 있음), (4) `dist/brands/{base,bakery}.js`, (5) `dist/index.js`의 `spacing · radius · shadow · text · fontFamily · twMergeConfig · semanticVariables · component`(§3.8 값, v2 F-2)와 `contracts.ts` re-export를 생성. web·native의 `prebuild`가 tokens 빌드를 호출
- 완료 조건: 빌드가 결정적(두 번 실행해 diff 0). 스냅샷 테스트가 CSS 2개 + JS 3개를 고정. 웹 래퍼·native 래퍼가 같은 토큰 파일 경로를 import. `component` 객체가 §3.8 표와 일치하는 스냅샷
- 닫는 AC: **AC-3(웹 절)** — 래퍼가 토큰 파일을 import하고 웹 Tailwind가 읽는 것까지는 T-V1에서 최종 확인, **AC-4**, **AC-5**(semantic 한 줄 변경 → CSS 변수 + JS 객체 스냅샷이 함께 바뀌는 테스트)

**T-T3 계약 타입**
- 읽을 파일: C-8 · C-10 · C-11 · C-12 · C-13 · C-14 · C-17 · C-7c, AC-7 · 8 · 9 · 10 · 13 · 14 · 15 · 15a. 이 문서 §4 전체
- 할 일: `src/contracts.ts`에 §4.1 · §4.8을 그대로 옮긴다. JSDoc으로 `TypographyStep`·`ControlSize` 의미, `Press<P>` 매핑 근거(C-12)를 적는다
- 완료 조건: `tsc` 통과. `webComponents`·`nativeComponents` 키가 `Contracts` 키의 부분집합임을 타입으로 강제(`satisfies readonly (keyof Contracts<"web">)[]`)
- 닫는 AC: 단독으로 닫는 AC 없음. AC-9 · 10 · 13 · 14 · 15 · 15a · 21의 전제

**T-T4 probe · diff 테스트**
- 읽을 파일: C-7 · C-7a · C-15, AC-6 · 6a · 6b, 알려진 동작 1 · 2, decisions-r21 D. 이 문서 §3.7
- 할 일: `@tailwindcss/node` `compile()`로 (1) `bg-red-500 bg-blue-500 text-gray-900` → 출력 없음, (2) `mt-5 mt-17 w-64 font-bold text-base` → 출력 없음, (3) `mt-4 mt-6 bg-brand text-md rounded-md` → 출력 있음, (4) `--spacing: initial` 없이도 `mt-5`가 안 나오는지(검증 probe 4.3.3에서는 안 나왔다. 그래도 §3.11의 `--spacing: initial`은 유지하고 결과를 주석으로. v2 F-26), (5) `base.css`와 `bakery.css` diff의 변경 줄이 전부 `:root` · `.dark` · `@media` 안의 `--bg-*` · `--fg-*` · `--border-*`뿐, (6) R23 요구 (a): 토큰 CSS 뒤에 `:root { --radius-md: 2px; --font-sans: X }`를 붙여 컴파일하면 `rounded-md`·`font-sans` 출력이 그 값을 참조하는지 — 결과를 테스트 이름과 `docs/plan.md` §3.7 각주로 기록
- 완료 조건: 위 6개 테스트 통과
- 닫는 AC: **AC-6**, **AC-6a**, **AC-6b**(size 타입 부분은 T-T3)

**T-T5 `twMergeConfig` 검증**
- 읽을 파일: C-6 · C-15, 알려진 동작 1 · 4, decisions-r21 A-3
- 할 일: `extendTailwindMerge({ override: { theme: twMergeConfig } })`로 확정(v2 F-4. `extend`는 기본 검증자에 concat이라 실패한다 — 검증 probe로 확인). tokens 테스트에서 `cn("mt-4","mt-5")` → `"mt-4 mt-5"`(미등록 키가 DS 값을 밀지 않음), `cn("bg-brand","bg-danger")` → `"bg-danger"`, `cn("text-md","text-fg")` → 둘 다 유지, `cn("hover:bg-brand-hover","bg-danger")` → 둘 다 유지, `cn("rounded-md","rounded-xl")` → 둘 다 유지를 검사. `cn("text-md","text-base")` → `"text-base"`는 알려진 동작으로 테스트 이름에 남긴다(v2 F-27)
- 완료 조건: 6개 테스트 통과. 설정 객체가 빌드 산출물에서 나온다(수기 아님). `override`가 아니면 첫 테스트가 실패해야 한다
- 닫는 AC: AC-11 단위 계층의 전제. AC-24의 "열거 안의 키" 전제

### Phase 2 — web

**T-W0 웹 착수 전 확인 (C-3 2건)**
- 읽을 파일: C-3 래퍼 항목, decisions-r21 "확인할 것"
- 할 일: `apps/verify-vite`를 먼저 최소 생성해(T-V2와 공유. web `package.json`의 exports·peer는 T-0 스캐폴드에 이미 있다, v2 F-15) (1) `@import "@eeennsu/web/themes/base.css"` 한 줄만으로 `tailwindcss`가 web 패키지의 peer로 해석되는지, (2) 소비자 CSS에 `@import "tailwindcss"`가 이미 있을 때 preflight·유틸리티가 중복 출력되는지(출력 CSS에서 `*, ::before` 리셋 블록 개수 세기)
- 완료 조건: 결과를 `docs/gate-c19.md`의 "웹 선확인" 절에 기록. 중복이 문제면 래퍼에서 `@import "tailwindcss"`를 빼고 규칙을 문서화(스펙이 허용한 대체). T-T2 래퍼 템플릿 갱신
- 닫는 AC: 없음(AC-16 · 17의 전제)

**T-W1 web 패키지 스캐폴드**
- 읽을 파일: C-4 · C-4a · C-16, AC-18. 이 문서 §5.2 · §5.4
- 할 일: `package.json`(exports · peer · `files: ["dist","themes"]`), `tsconfig`(`jsx: react-jsx`, `declaration`), `@base-ui/react` · `lucide-react` · `tailwind-merge` 설치 및 버전 고정, `src/index.ts`가 `components` 객체와 개별 named export 둘 다 제공(맵 테스트는 `components` 객체를 본다)
- 완료 조건: 빈 컴포넌트 0개 상태에서 `pnpm build` 성공, `dist/index.d.ts` 생성
- 닫는 AC: **AC-18**(1차. 타르볼 동봉은 T-V3)

**T-W2 `cn` · Icon · Stack · Box**
- 읽을 파일: C-7c · C-15 · C-17 children 규칙, AC-8. 이 문서 §4.4 · §4.5
- 완료 조건: `cn`이 `twMergeConfig`로 확장됨. `icons: Record<IconName, LucideIcon>` 컴파일. Stack이 4 prop을 클래스로 매핑하고 Box는 `div` + `className`. 단위 테스트: `direction="row"` → `flex-row`, 소비자 `className="gap-4"` 유지
- 닫는 AC: **AC-8**

**T-W3 Text · Label · Badge · Card**
- 읽을 파일: AC-7 Text · Label · Badge 계약, C-7b · C-8 · C-13(비인터랙티브 목록). 이 문서 §3.8 · §4.2
- 완료 조건: Text `heading`이 `h1~h3`/`span`, `tone`이 `text-fg*`, `size`가 `text-<step>`. Label이 `<label htmlFor>`. Badge variant 3개. Card recipe. 단위 테스트 `toHaveClass`
- 닫는 AC: AC-7 일부(4개)

**T-W4 Button · ButtonGroup**
- 읽을 파일: C-12 · C-13 · C-21(Button `type="button"`), 알려진 동작 7 · 9. 이 문서 §4.2 · §4.6
- 완료 조건: Base UI `Button`에 `type="button"` 고정, `onClick` → `() => void`, `label` 렌더, `icon`·`loading`·`disabled`, `ref`가 `{focus, blur}` 핸들(`useImperativeHandle`). ButtonGroup `role="group"` + `aria-label`. `"use client"` 첫 줄
- 닫는 AC: AC-7 일부(2개). AC-14 · AC-15a의 대상

**T-W5 Input · Textarea**
- 읽을 파일: C-11 매핑표, C-12, C-13 Input · Textarea 항목, 알려진 동작 8 · 10. 이 문서 §4.7
- 완료 조건: `kind` → `type` · `inputMode` · `autoComplete` 매핑 테스트 4건. `value` 3종. `invalid` → `border-danger` · `aria-invalid`. Textarea `size` → `rows` 3/5/8. `ref` 핸들. `"use client"`
- 닫는 AC: AC-7 일부(2개). AC-13 · AC-16의 자동완성 속성 전제

**T-W6 Form**
- 읽을 파일: C-21, 알려진 동작 5. 이 문서 §4.7
- 완료 조건: `<form onSubmit={preventDefault}>` 렌더, 단위 테스트에서 submit 이벤트 후 `defaultPrevented === true`. `"use client"`
- 닫는 AC: AC-7 일부(1개)

**T-W7 Tooltip · Dialog · Drawer**
- 읽을 파일: C-12 오버레이 항목, C-13 Dialog · Drawer · Tooltip 항목, decisions-r21 B-11. 이 문서 §4.3
- 완료 조건: 제어 3종이 Base UI Root로 전달되고 `onOpenChange`가 boolean 하나만 받는다. Dialog `label`이 `Title`로 렌더돼 `aria-labelledby` 연결. Tooltip 앵커에 DS Button을 넣은 테스트. Drawer `side` 3값 클래스. 전부 `"use client"`
- 닫는 AC: AC-7 완료(12개 전부)

**T-W8 웹 타입 · dist 테스트**
- 읽을 파일: C-4 (1)(2) · C-17, AC-9 · 10 · 11 · 11a · 12 · 13 · 14 · 15 · 15a · 18
- 할 일: (1) 맵 동등성 `expectTypeOf`, (2) mapped type 테스트 — 모든 Props 키를 순회해 `number` 타입 값이 없고, `style`·`as`·`render`·`asChild`·`onChange`·`onToggle`·`onPress`(웹) 키가 없고, `variant`·`tone`·`size`가 리터럴 유니온이며, `label`이 인터랙티브 7개에서 필수, `icon`이 `IconName`, (3) `// @ts-expect-error` 케이스 — `tone="#333"`, `icon="nope"`, `icon={<Trash />}`, `onClick={(e) => …}`, 인터랙티브 7개(Button · ButtonGroup · Input · Textarea · Tooltip · Dialog · Drawer) 각각의 `label` 누락(AC-14, 7건), (4) dist 검사 — 인터랙티브 파일 첫 줄 `"use client"`, dist 소스에 백틱 템플릿 클래스 조합 없음(정규식 `` `[^`]*\$\{ `` 검색), (5) 단위: `variant="primary"` + `className="bg-danger"` → 병합 문자열에 `bg-brand` 없음 · `bg-danger` 있음, (6) 컴포넌트 recipe 클래스가 `@eeennsu/tokens` component JS 객체 값과 일치
- 완료 조건: `vitest --typecheck` 포함 전부 통과
- 닫는 AC: **AC-9**, **AC-10**, **AC-11(단위 계층)**, **AC-11a**, **AC-12**, **AC-13**, **AC-14**, **AC-15**, **AC-15a**, C-4 산출물 제약

### Phase 3 — 웹 검증

**T-V1 `apps/verify-next`**
- 읽을 파일: AC-16 · AC-19 (b) · AC-24 · AC-26, C-20 · C-21 · C-5b, 알려진 동작 5 · 12
- 할 일: `create-next-app`(App Router, Tailwind v4)로 생성. 전역 CSS에 `@import "@eeennsu/web/themes/base.css"` 한 줄 + AC-26용 `:root`/`.dark`/`@media` 3블록(`--bg-brand`를 X/Y로, `base`·`bakery` 어느 값과도 다르게). `next-themes`로 루트 클래스. 로그인 화면(AC-16 구성 그대로) + AC-24용 버튼 2개(하나만 `className="bg-danger mt-6"`) + AC-26용 `className="bg-brand"` 요소. Playwright: (1) 렌더 + `<form>` 존재 + `autocomplete="current-password"`/`"email"`, (2) 4조합(`emulateMedia colorScheme` × 루트 클래스 `dark`/`light`/없음)에서 primary Button 배경·`bg-brand` 요소 배경이 X/Y, `--bg-danger` 요소가 `brands/base` JS 값, (3) AC-24 버튼 하나만 danger, 다른 버튼 brand — 이 항목이 AC-11 웹 통합 계층(computed style을 `brands/base` JS 값과 비교)을 겸한다(v2 F-24), (4) AC-26 (d) 회귀 가드 — `:root`만 재선언한 별도 CSS 진입점 페이지에서 `.dark` 조합은 X, 클래스 없는 OS 다크는 base 다크 값
- 완료 조건: Playwright 전부 통과. `tailwind.config` 부재 + `postcss.config.mjs`·`next.config.ts`가 **`create-next-app` 생성 원본과 diff 0**(AC-26 (c). v2 F-3: create-next-app 16.3.4 Tailwind 템플릿이 `postcss.config.mjs`를 스스로 만들므로 "부재"가 아니라 "미편집"을 검사한다. 생성 직후 사본을 테스트 픽스처로 보관). 비밀번호 자동완성 제안 UI는 수동 확인 1회 기록
- 닫는 AC: **AC-16**, **AC-11 웹 통합 계층**, **AC-19 (b) 웹**, **AC-24**, **AC-26 웹 (a)(b)(c)(d)**, AC-3 웹 절 최종

**T-V2 `apps/verify-vite`**
- 읽을 파일: AC-17 · AC-19 (a)
- 할 일: `create-vite` react-ts + `@tailwindcss/vite`. 같은 import 한 줄, 같은 로그인 화면(코드 공유 없이 복사 — 프레임워크 비종속 검증이 목적). 다크 코드 0줄. Playwright `emulateMedia` 2조합
- 완료 조건: 렌더 통과, OS 다크에서 `--bg-canvas` 다크 값
- 닫는 AC: **AC-17**, **AC-19 (a) 웹**

**T-V3 pack 설치 검증**
- 읽을 파일: AC-16 · AC-18 · AC-6c, 이 문서 §5.6
- 할 일: **tokens·web만** pack(native는 Phase 3 시점에 빈 스캐폴드라 제외. native 타르볼은 T-R1. v2 F-16) → §5.6 절차대로 `apps/verify-next`·`verify-vite`를 **워크스페이스 밖 임시 디렉터리에 복사**해 `file:` + 앱 자체 `pnpm.overrides`(tokens 타르볼) + `pnpm install --ignore-workspace`로 설치하는 node 스크립트(`pnpm verify:pack`. v2 F-11). 타르볼 내용 검사: `dist/**/*.d.ts` 존재, `themes/*.css` 존재, 폰트 파일(`*.woff2` · `*.ttf` · `*.otf`) 부재, web 타르볼 `package.json`의 `@eeennsu/tokens`가 `workspace:`가 아닌 버전 문자열. 설치 후 T-V1 · T-V2 Playwright 재실행
- 완료 조건: 타르볼 설치 상태에서 전부 통과. `apps/*` 원본의 `workspace:*`와 루트 lockfile이 변하지 않음
- 닫는 AC: **AC-18** 최종, **AC-6c** 최종, AC-16 · 17의 "설치" 의미 충족

### Phase 4 — C-19 게이트

**상태: T-G1 · T-G2 완료(2026-09-06).** 결과와 계획 변경은 §2.3, 측정은 [gate-c19.md](gate-c19.md). 남은 것은 게이트 (7)의 기기 화면 확인 1회이며 그것이 Phase 5 착수 조건이다.

**T-G1 `apps/verify-expo` 생성**
- 읽을 파일: C-19 착수 게이트 · 손절 기준, AC-23. 이 문서 §2.1
- 할 일: `create-expo-app@latest`(SDK 57)로 생성, §2.1 설치 절차(NativeWind preview 정확 버전, `lightningcss` override, postcss, `nativewind-env.d.ts`), `jest-expo` + RNTL 14(async `render`, `test-renderer` peer) 설정, 게이트 (3)·(8)용 스텁 `packages/native/dist/_gate-stub.js` 생성(v2 F-14 · F-23). (7) 실패 시 `--template blank@sdk-54`로 재생성(v2 F-9)
- 완료 조건: 빈 Expo 프로젝트가 뜨고(수동 확인, Android), `nativewind` 정확 버전이 `package.json`에 고정. `jest-expo` 설정 완료(빈 테스트 1개 통과). 어느 SDK를 썼는지 `docs/gate-c19.md`에 기록
- 닫는 AC: 없음(게이트 (7)의 절반)

**T-G2 게이트 실행**
- 읽을 파일: 이 문서 §2.2 전체, decisions-r22 2절
- 할 일: (1)~(9)를 순서대로 돌리고 `docs/gate-c19.md`에 기록. 실패 항목은 "실패 시 수정할 스펙·AC"에 따라 스펙 R24 개정을 **먼저** 하고 이 계획의 해당 태스크를 갱신한다
- 완료 조건: (1)(2)(3)(4)(6)(7)(8) 통과 또는 개정 완료. (5)(9) 결과 기록
- 닫는 AC: 없음. Phase 5 착수 조건

### Phase 5 — native (게이트 후)

**T-N0 native 래퍼 다크 블록** — 게이트 (2)·(4) 결과로 추가. 상세는 §2.3

**T-N1 native 패키지 스캐폴드**
- 읽을 파일: C-3 native 항목 · C-19, `docs/gate-c19.md`. 이 문서 §5.2
- 완료 조건: `package.json` peer에 게이트가 고정한 버전(`nativewind` `5.0.0-preview.4`는 T-G1이 이미 넣었다). 래퍼 내용은 게이트 (8) 결과대로 **무변경**(`@import "tailwindcss"` 유지, `nativewind/theme` 넣지 않음 — §9 S-5 종결). `cn` · `icons: Record<IconName, LucideIcon>`(`lucide-react-native`). oklch 문자열 수용 여부 확인(§3.10)
- **(게이트 (9)) 컴포넌트가 `react-native`가 아니라 `react-native-css/components`에서 `View`·`Text`·`Pressable`·`TextInput`을 import하는지 확인한다.** Metro 빌드는 둘 다 되지만 jest에는 Metro가 없어 `react-native` 직접 import는 T-R1의 `toHaveStyle` 단언이 성립하지 않는다
- `packages/native/dist/_gate-stub.js`를 실제 dist로 대체한다(T-G1 산출물)
- 닫는 AC: 없음

**T-N2 Stack · Card · Text**
- 읽을 파일: AC-20 · C-19 (5) 분기, `docs/gate-c19.md` (5), 이 문서 §2.3 D-31
- 완료 조건: `View` 기반 Stack(`flex-row`/`flex-col`) · Card. **Text는 `text-<step>` 클래스 그대로다** — D-31이 (A)로 확정돼 line-height 보정이 T-N0의 토큰 빌드에서 끝난다. JS 객체 `style` 폴백을 넣지 않는다. `heading` → `accessibilityRole="header"`
- 닫는 AC: AC-20 일부

**T-N3 Button · Input**
- 읽을 파일: C-11 RN 매핑, C-13 RN 항목, AC-22
- 완료 조건: `Pressable` 기반 Button — `onPress`, `label` 가시 텍스트 + `accessibilityLabel`, `accessibilityRole="button"`, `ref` 핸들. `TextInput` 기반 Input — `kind` → `secureTextEntry` · `keyboardType` · `autoCapitalize` · `autoComplete` · `textContentType`, `accessibilityLabel`, `onChangeText` → `onValueChange`, `ref` 핸들
- 닫는 AC: **AC-20**(5개 완료)

**T-N4 native 타입 테스트**
- 읽을 파일: C-17, AC-21
- 할 일: 맵 동등성(`NativeKey` × `Contracts<"native">`), `onClick` 부재 · `onPress` 존재 타입 테스트, native dist 검사 — dist 소스에 백틱 템플릿 클래스 조합 없음(T-W8 (4)와 같은 정규식. C-4 (2)는 native 래퍼 `@source "../dist"`에도 걸린다. v2 F-19), **의도적 파괴 1회(수동 절차, v2 F-17)** — Button에 prop 추가 → 실패 확인 → 되돌림, 컴포넌트 하나 export 누락 → 실패 확인 → 되돌림. 결과를 테스트 파일 주석과 `docs/gate-c19.md` 말미에 기록
- 완료 조건: `vitest --typecheck` 통과 + dist 검사 통과 + 파괴 확인 기록(수동 1회)
- 닫는 AC: **AC-21**, AC-13 RN 절

### Phase 6 — RN 검증

**T-R1 `apps/verify-expo` 화면 · 테스트**
- 읽을 파일: AC-23 · AC-25 · AC-26 RN절 · AC-19 (c) · AC-22 · AC-11 RN절, `docs/gate-c19.md` (9)
- 할 일: `global.css`에 `@import "@eeennsu/native/themes/base.css"` + AC-26 **2블록**(`:root` + `@media (prefers-color-scheme: dark) { :root }`. 웹 3블록을 그대로 쓰면 다크가 라이트 값에 머문다 — 게이트 (6), 알려진 동작 15). 화면: Text(제목) + Input × 2 + Text tone danger + Button primary + AC-25용 Button(`className="bg-danger mt-6"`) + Stack/Card. jest-expo: (1) `Appearance` 모킹 2조합에서 primary Button 배경 X/Y, (2) AC-25 className 버튼 — **`toHaveStyle`**(게이트 (9) 통과라 스냅샷 격하를 쓰지 않는다), (3) `accessibilityLabel` 단언(Button · Input), (4) `bg-danger` 병합 결과. 게이트가 만든 `tests/gate-css.ts` · `tests/color-scheme.ts` · `jest.setup.js`를 그대로 쓴다 — `Appearance` 모킹 없이는 다크 조합이 판정되지 않는다. 웹과 같은 색·간격은 Android 에뮬레이터 스크린샷과 verify-next 스크린샷을 나란히 두고 수동 확인 1회. 타르볼(`pnpm pack`) 설치로 재실행(`pnpm verify:pack verify-expo`)
- 완료 조건: jest 통과 + 수동 확인 기록(`docs/gate-c19.md` 또는 `docs/verify-rn.md`)
- 닫는 AC: **AC-3 RN절**, **AC-11 RN절**, **AC-19 (c) RN**, **AC-22**, **AC-23**, **AC-25**, **AC-26 RN절**

### v1 이후 (구현 노트 N-16 · N-17)

- **T-N5** RN Textarea · Label · Badge · Box — N-16. `0.2.0` publish(2026-09-24)
- **T-N6** Chip · Icon(웹 · RN), `IconName` 28개 — N-17, 스펙 R25. 닫는 AC: AC-7 · AC-20 목록 추가분
- **T-N7** RN 보정 — 눌림 `active:opacity-80`, 누름 영역(hitSlop · `min-w-12`), Input · Textarea 포커스 테두리(D-9)와 placeholder 색, native 래퍼 `tabular-nums`, 아이콘별 lucide import — N-17
- **T-T6** 글자 대비 — base 다크 · bakery 의 on-brand · on-danger, tokens 대비 테스트 — N-17, F-23
- **T-P2** `0.3.0` publish — `pnpm version:set 0.3.0` → `pnpm -r build` · `pnpm -r test` · `pnpm verify:pack` → main 에 합친 뒤 `npm login` → `pnpm -r publish --access public`

### R27 — 웹 컴포넌트 5종 (`0.5.0`)

스펙 R27, 근거 [decisions-r27.md](decisions-r27.md), 값 §3.8 · §4.2 · §4.8 · §4.9. 순서는 T-W9 → T-W10 → T-W11 → T-W12 → T-W13 → T-V4 → T-P3 → T-P4다. T-W11(Prose)은 T-W9 · T-W10의 recipe를 쓰므로 그 뒤다. T-W12 · T-W13은 서로 독립이다.

**모든 컴포넌트 태스크(T-W9 ~ T-W13)에 공통인 것**

- 한 태스크가 자기 컴포넌트의 계약 항목 · `webComponents` 키 · 구현 · export · `components` 맵 · 테스트를 **함께** 넣는다. 계약만 먼저 넣으면 `packages/web/tests/contracts.test-d.tsx`의 맵 동등성이 구현 전에 깨진다
- 고칠 파일(컴포넌트 이름을 `<x>`로):
  - `packages/tokens/src/contracts.ts` — `Contracts<P>` 항목(§4.8 R27 추가분), `webComponents` 끝에 키, 필요하면 `TabItem` · `TableColumn` · `TableRow` export. `webComponents` 위 JSDoc 문장도 고친다
  - `packages/tokens/src/index.ts` — 새 타입을 다시 내보내는지 확인(`contracts.ts`를 `export *`로 내보내면 할 일 없음)
  - recipe가 있으면 `packages/tokens/src/tokens/component/<x>.json`(§3.8 값, 기존 `chip.json` 모양) + `packages/tokens/tests/build-output.test.ts` "component recipe" 단언 + `packages/tokens/tests/token-source.test.ts` "component 계층 인벤토리" 키 목록
  - `packages/web/src/<x>.tsx` — `FC<Contracts<"web">["<X>"]>`, 클래스는 §4.9 표, `cn(…, className)`
  - `packages/web/src/index.ts` — import · named export · `components` 맵 세 곳. 계약에 새 타입(`TabItem` · `TableColumn` · `TableRow`)을 더한 태스크는 `export type { … } from "@eeennsu/tokens"`도 넣는다(§4.8, 타입 전용이라 맵 테스트 무영향). `contracts.test-d.tsx`에 `import type { TabItem, TableColumn, TableRow } from "../src/index.js"`가 컴파일되는 단언을 둔다
  - `packages/web/tests/components.test.tsx` — 동작 단위 테스트(`describe("R27 <X>")`)
  - `packages/web/tests/recipe.test.tsx` — recipe가 있으면 클래스 = 토큰 값
  - `packages/web/tests/contracts.test-d.tsx` — 계약 단언과 `@ts-expect-error`(아래 태스크별). 인터랙티브(Tabs · Collapsible)는 "AC-14 label 누락" describe에 한 줄씩 더한다
  - `packages/web/tests/dist.test.ts` — `"use client"` 컴포넌트(Tabs · Collapsible)면 `interactive` 목록에 `<x>.js`
- 확인 명령(Node 22, 레포 루트):
  - `pnpm -r build` — tokens 생성물(`packages/tokens/src/generated` · `themes`)과 web `dist`가 바뀐다. 생성물은 추적한다(손으로 고치지 않는다)
  - `pnpm --filter @eeennsu/tokens test` · `pnpm --filter @eeennsu/web test` — 둘 다 `vitest run --typecheck`
  - 이 단계에서 `pnpm -r test`는 돌리지 않아도 된다. 돌리면 verify-next 스크린샷이 `docs/assets/ac23-web-*.png`를 덮어쓴다(구현 노트 F-25) — 돌렸다면 커밋 전에 `git checkout -- docs/assets`
- 태스크마다 커밋 하나. 커밋 직전에 브랜치가 `feat/r27-web-components`인지 확인한다

**T-W9 Table**
- 읽을 파일: decisions-r27 7 · 8 · 9 · 10 · 20, 스펙 C-13 Table 항목 · 알려진 동작 29, 이 문서 §4.2 · §4.9
- 할 일: `TableColumn` · `TableRow` · `Contracts.Table`, web 진입점의 타입 재내보내기, `component/table.json`(`paddingX 3` · `paddingY 2` · `text sm`), `packages/web/src/table.tsx`. 루트는 `tabIndex={0}` 스크롤 감싸개 `div`(`label`이 있으면 `role="region"` + `aria-label={label}`), 안에 `<table>` → `label`이 있으면 `<caption>` → `<thead><tr>` 열마다 `<th scope="col">` → `<tbody>` 행마다 `<tr key={인덱스}>` → `row.cells`마다 `<td>`. 정렬은 `Record<"start" | "end", string>` 맵. `"use client"` 없음
- 테스트: (1) `label`이 `caption` 글자이고 `getByRole("table", { name })`로 찾힌다, (2) `label`이 있으면 루트가 `getByRole("region", { name: label })`로 찾히고, 없으면 `caption`도 `region` 역할도 없다(`tabIndex=0`은 남는다), (3) `align="end"` 열의 `th` · `td`가 `text-end tabular-nums`, 기본 열은 `text-start`, (4) `rows: [{ cells: [...] }]`의 셀 수만큼 `td`가 나오고 셀에 엘리먼트(`<code>`)를 넣을 수 있다, (5) 루트가 `tabIndex=0`이고 소비자 `className`이 루트에 병합된다, (6) recipe — `td`가 `px-3 py-2 text-sm`과 토큰 값 일치. 타입: `@ts-expect-error` `align="center"`, `@ts-expect-error` 셀 배열의 배열(`rows={[["a"]]}` — 행은 `{ cells }` 객체다), `number` 타입 prop 부재는 기존 AC-15 테스트가 한다
- 완료 조건: 위 확인 명령 통과
- 닫는 AC: AC-7 (R27) 일부(Table)

**T-W10 CodeBlock**
- 읽을 파일: decisions-r27 9 · 10 · 11 · 12 · 21, 스펙 알려진 동작 28 · 29, 이 문서 §3.6 · §4.9
- 할 일: `Contracts.CodeBlock`, `component/code-block.json`(키 `codeBlock` — `padding 4` · `text sm` · `radius lg`), `packages/web/src/code-block.tsx`. 루트는 늘 `<figure>`(채움 · 모서리 + `className`), `label`이 있으면 `<figcaption>`, 그 아래 `<pre tabIndex={0}><code>{children}</code></pre>`(`label`이 있으면 `pre`에 `role="region"` + `aria-label={label}`). `children`은 그대로 렌더한다(배열을 join하지 않는다 — 최종 리뷰. JSDoc에 "줄 배열은 `lines.join("\n")`으로 넘긴다"). `"use client"` 없음
- **probe 추가**: `packages/tokens/tests/probe.test.ts`에 "`font-mono` · `font-serif`는 Tailwind 기본값으로 남는다(알려진 동작 28)" — `build(["font-mono", "font-serif"])` 출력에 두 규칙이 있다
- 테스트: (1) `children` 문자열이 공백 · 줄바꿈 그대로 `code` 안에 있다(`textContent` 비교), 배열 `["a", "b"]`는 `"a\nb"`다, (2) `label`이 있으면 `figcaption`이 있고 `pre`가 `getByRole("region", { name: label })`로 찾힌다, 없으면 둘 다 없다, (3) `pre`가 `tabIndex=0` · `overflow-x-auto` · `bg-transparent` · `font-mono`, (4) 소비자 `className="bg-surface"`가 루트에서 `bg-surface-muted`를 밀어낸다(AC-11), (5) recipe — `pre`가 `p-4 text-sm`, 루트가 `rounded-lg`. 타입: `@ts-expect-error` 엘리먼트 `children`(`<CodeBlock>{<span />}</CodeBlock>`)
- 완료 조건: 위 확인 명령 통과(tokens probe 포함)
- 닫는 AC: AC-7 (R27) 일부(CodeBlock). §9 S-7의 probe 가드

**T-W11 Prose**
- 읽을 파일: decisions-r27 13 · 14 · 15, 스펙 알려진 동작 30, 이 문서 §4.9 Prose 선택자
- **첫 단계 — 회귀 가드**: 표기는 Tailwind 4.3.3에서 확인했다(2026-10-24, §4.9). `packages/tokens/tests/probe.test.ts`에 "임의 변형이 특이성 0 선택자를 낸다" — `build(["[:where(&)_h2]:text-xl", "[:where(&)>*+*]:mt-4", "[:where(&)_:not(pre)>code]:font-mono"])` 출력의 선택자가 `:where(`로 시작하고 값을 담는지 단언한다. Tailwind를 올려 이 테스트가 깨지면 같은 특이성을 내는 표기를 찾아 §4.9를 고치고, 방법이 없으면 멈추고 보고한다(decisions-r27 13 재검토)
- 할 일: `Contracts.Prose`, `packages/web/src/prose.tsx`(`<div>` 루트, §4.9 Prose 선택자 전부를 정적 리터럴로). recipe 파일 없음. `"use client"` 없음
- 테스트: (1) 루트에 `text-md text-fg`와 선택자 클래스들이 붙고 소비자 `className`이 병합된다, (2) **recipe 일치** — Prose 클래스 문자열에 `[:where(&)_pre]:p-${component.codeBlock.padding}` · `[:where(&)_td]:px-${component.table.paddingX}` 같은 클래스가 있다(값은 `@eeennsu/tokens` `component`에서, 조립은 테스트 쪽에서만), (3) 원시 `h2` · `p` · `code`를 자식으로 렌더할 수 있다. 계산된 스타일(특이성 · 간격)은 jsdom이 Tailwind CSS를 갖지 않아 여기서 보지 않고 T-V4 Playwright가 본다
- 완료 조건: 위 확인 명령 통과(tokens probe 포함)
- 닫는 AC: AC-7 (R27) 일부(Prose)

**T-W12 Tabs**
- 읽을 파일: decisions-r27 2 · 3 · 4 · 5 · 6 · 18, 스펙 C-12 (R27) · C-13 Tabs 항목 · 알려진 동작 31, 이 문서 §4.9 Base UI 파트
- 할 일: `TabItem` · `Contracts.Tabs`, `component/tabs.json`(`paddingX 4` · `paddingY 2` · `text md`), `packages/web/src/tabs.tsx`(`"use client"`)
- 테스트: (1) `role="tablist"`의 접근성 이름이 `label`, 탭마다 `role="tab"`이고 이름이 항목 `label`, (2) 비제어 기본은 첫 항목 — 첫 탭 `aria-selected="true"`, 첫 패널 내용만 DOM에 있다, (3) 클릭으로 바꾸면 `onValueChange`가 값 문자열 하나로 불린다(인자 1개), (4) 제어 — `value`를 바꾸면 패널이 바뀌고 클릭만으로는 바뀌지 않는다, (5) 키보드 — 첫 탭 포커스 → `ArrowRight`가 포커스를 다음 탭으로 옮기고(아직 활성 아님) `Enter`가 활성화한다, `End` · `Home`, (6) 탭 버튼이 `type="button"`(C-21), (7) recipe — 탭 버튼이 `px-4 py-2 text-md`이고 `-mb-px`가 붙는다. tokens probe에 `-mb-px` 출력이 있는지 한 줄 더한다(spacing 리셋과 무관한 정적 값인지 확인). 타입: `@ts-expect-error` `<Tabs items={[]} />`(label 누락, AC-14 describe), `value={1}`, `onValueChange={(v: number) => …}`, `@ts-expect-error` 항목 `content` 누락
- 완료 조건: 위 확인 명령 통과
- 닫는 AC: AC-7 (R27) 일부(Tabs). AC-13 · AC-14의 새 대상

**T-W13 Collapsible**
- 읽을 파일: decisions-r27 16 · 17 · 18, 스펙 C-12 (R27) · C-13 Collapsible 항목 · 알려진 동작 31 · 32, 이 문서 §4.9
- 할 일: `Contracts.Collapsible`, `component/collapsible.json`(`paddingX 3` · `paddingY 2` · `text md` · `radius md`), `packages/web/src/collapsible.tsx`(`"use client"`). 꺾쇠는 `./icon.js`의 `Glyph`(공개 Icon 아님)
- 테스트: (1) 트리거가 `role="button"`이고 이름이 `label`, 기본 `aria-expanded="false"`이며 패널 내용이 DOM에 없다, (2) 클릭하면 `aria-expanded="true"` · 내용이 보이고 `onOpenChange(true)`가 인자 하나로 불린다, (3) `defaultOpen`이면 처음부터 열린다, (4) 제어 `open`, (5) 트리거 `type="button"`, (6) recipe — 트리거가 `px-3 py-2 text-md rounded-md`. 타입: `@ts-expect-error` label 누락(AC-14 describe), `@ts-expect-error` `onValueChange`(개폐 3종만)
- 완료 조건: 위 확인 명령 통과
- 닫는 AC: AC-7 (R27) 완료(다섯 개). AC-13 · AC-14의 새 대상

**T-V4 verify-next `/components` 화면 · Playwright (Chip · Icon 포함)**
- 읽을 파일: 스펙 AC-7 (R27) 검증 항목 · AC-11 · C-4, decisions-r27 22, 구현 노트 §4 "웹 Chip · Icon 은 verify-next 화면에 없다"(DS 재검증 테스트 공백 6) · F-25
- 할 일:
  - `apps/verify-next/app/(app)/components/page.tsx` — **서버 컴포넌트**(`"use client"` 없음). `(app)` 그룹이라 앱 전용 brand 재선언(`globals.css`)을 받는다. 내용: Tabs(항목 셋, 패널 하나에 CodeBlock), Table(`label`, 숫자 열 `align="end"`, 열을 여럿 둬서 393px 폭에서 넘치게, 그리고 canvas 위에 바로 놓인 Table 하나 — 구분선 확인용), CodeBlock(`label`, 긴 한 줄), Prose(원시 `h2` · `p` · `ul` · 인라인 `code` · `a` · `pre` · `blockquote` · `hr` · 마크다운식 `table`, 그리고 안에 DS `Text heading="2" size="sm"`과 DS CodeBlock), Collapsible 둘(`label="정답 보기"` 기본 닫힘, Card 안에 하나), 웹 Chip(고른 것 · 안 고른 것), Icon(`label` 있는 것 · 없는 것, `tone="muted"`)
  - `apps/verify-next/e2e/components.spec.ts` — 색 비교는 `e2e/color.ts`(`backgroundRgba` · `toRgba` · `expectSameColor`), 기대값은 `@eeennsu/tokens/brands/base`의 `colors`, brand는 `verify.spec.ts`의 `appBrand`와 같은 앱 값. **`test.use({ viewport: { width: 393, height: 851 } })`를 파일 위에 둔다** — `playwright.config.ts`에 뷰포트가 없어 기본은 1280×720이다(`screenshot.spec.ts` 9행과 같은 값)
- 단언:
  1. C-4 — 페이지가 Next 빌드 · 렌더된다(다섯 개 + Chip · Icon이 보인다)
  2. Tabs — `tablist` 이름, 첫 탭 선택, 키보드(첫 탭 `focus()` → `ArrowRight` → `Enter`)로 둘째 패널이 보이고 `aria-selected`가 옮겨진다, 활성 탭 아래 테두리 색 = 앱 brand(라이트)
  3. Collapsible — 기본 닫힘(답 글자가 안 보인다), 클릭 → `aria-expanded="true"`와 답이 보인다, `Enter` · `Space`로 다시 닫힌다
  4. Table — 숫자 열 `th` · `td`의 `text-align: end`와 `font-variant-numeric: tabular-nums`, 스크롤 영역 `scrollWidth > clientWidth`(393px 뷰포트, 위 `test.use`)와 `tabindex="0"`, `role="region"` 이름 = `label`, `caption` 글자
  5. CodeBlock — `pre`의 `font-family`가 `ui-monospace`로 시작, `figure` 배경 = `colors.light.bg["surface-muted"]`(다크 한 조합도), `overflow-x: auto`, `tabindex="0"`
  6. Prose — 원시 `h2` font-size 22px(xl) · `p` margin-top 16px · 인라인 `code` 배경 = surface-muted · `a` 색 = `colors.light.fg.brand`, **Prose 안의 DS `Text heading="2" size="sm"`이 14px**(`:where`가 DS 클래스에 진다), Prose 안 CodeBlock `pre` padding 16px, Prose 안에서 `className="bg-surface"`를 준 CodeBlock의 보이는 배경이 surface다(`figure` 배경 = surface, `pre` 배경 투명)
  7. Chip · Icon — 고른 Chip 배경 = 앱 brand, 안 고른 Chip 배경 = surface-muted, `aria-pressed`, `label` 있는 Icon은 `role="img"` + 이름, 없는 Icon은 `aria-hidden`, `tone="muted"` Icon의 `color` = `colors.light.fg.muted`
- 확인 명령: `pnpm -r build` → `pnpm --filter verify-next exec playwright test e2e/components.spec.ts`. **새 spec만 돌린다** — `pnpm --filter verify-next test`나 `pnpm -r test`는 `screenshot.spec.ts`까지 돌려 `docs/assets/ac23-web-*.png`를 덮어쓴다(F-25). 덮였으면 `git checkout -- docs/assets`
- **사용자 확인 단계(구분선)**: `pnpm --filter verify-next dev`로 `/components`를 띄워 라이트 canvas 위 Table · Tabs 구분선(`border.default`, 약 1.12:1)과 surface 위 구분선을 사용자에게 보여 준다. 받아들이면 결과를 구현 노트에 적는다. 받아들이지 않으면 멈추고 갈래 둘을 묻는다 — (a) `border.default` 값을 올린다(Card 경계 · Tooltip 테두리도 바뀌고, 지금 값은 사용자가 R26에서 고른 인상이다), (b) 구분선 전용 semantic 토큰을 새로 둔다(C-5b 계약 표면). 어느 쪽이든 사용자 결정이고 decisions-r27 19를 갱신한다
- 완료 조건: 새 spec 통과, 기존 `verify.spec.ts`도 통과(`… playwright test e2e/verify.spec.ts`), `docs/assets` 변경 없음, 구분선 사용자 확인 기록
- 닫는 AC: AC-7 (R27) 검증 항목, AC-11 웹 통합 계층(Chip · Icon · 새 다섯 개), C-4 서버 렌더 확인. 구현 노트의 Chip · Icon 미룸 항목 해소

**T-P3 구현 기록 · `0.5.0` 준비 (에이전트)**
- 읽을 파일: [CLAUDE.md](../CLAUDE.md), 구현 노트 §4 "다음" · F-17 · F-25 · F-29, 이 문서 §5.3
- 할 일:
  1. `docs/implementation-notes.md` — 진행 상태에 R27, 새 N 번호(N-19) 한 절(다섯 컴포넌트 · recipe · 테스트 수), 구현 중 확인한 사실은 F-30부터, §4 "다음"의 웹 Chip · Icon 줄을 해소로 바꾼다
  2. `CLAUDE.md` — 문서 목록에 decisions-r27, 현재 기준 문장(R27), "현재 코드 상태"의 web 컴포넌트 수(21)와 테스트 수, verify-next Playwright 수
  3. `packages/web/README.md` "어휘 위치"에 `font-mono`는 Tailwind 기본값이라는 한 줄(알려진 동작 28)
  4. `pnpm version:set 0.5.0` — 세 `package.json`이 함께 바뀐다(lockstep. native는 코드 변경이 없어도 올린다)
  5. `pnpm -r build` → `pnpm -r test` → `git checkout -- docs/assets`(F-25, 스크린샷이 바뀌었으면) → `pnpm verify:pack`
- 완료 조건: 세 명령 모두 통과, 세 패키지 버전이 `0.5.0`, `docs/assets` 변경 없음. 결과(테스트 수, verify:pack 통과)를 구현 노트에 적는다
- 닫는 AC: AC-18 · AC-16 · AC-17의 "타르볼 설치" 재확인(0.5.0)

**T-P4 publish (사용자)**
- 에이전트는 하지 않는다. 브랜치를 main에 합친 뒤(pnpm은 main에서만 publish한다) 사용자가 자기 터미널에서 `npm whoami`로 확인 → 필요하면 `npm login` → `pnpm -r publish --access public`. 패키지마다 브라우저 2FA 인증을 한다(F-17). 에이전트 세션은 TTY가 없어 인증 링크가 나오지 않는다(F-29)
- publish 뒤 에이전트가 구현 노트 진행 상태에 `0.5.0` publish 날짜를 적는다(0.4.1 때와 같은 docs 커밋)
- 닫는 AC: AC-16 · 17 · 18의 "npm 설치" 의미(0.5.0)

### R28 — C-5c · 표현 어휘 · Link · Callout · Stepper (`0.6.0`)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 앱마다 모서리 · 표면 관계를 바꿀 수 있게 하고(C-5c), 굵기 · 큰 제목 · 고정폭 글꼴 · 상태색 · 큰 크기 어휘와 웹 · native Link · Callout · Stepper를 더해 `0.6.0`으로 낸다.

**Architecture:** 토큰 소스(DTCG)에 키를 더하면 빌드가 토큰 CSS · native 래퍼 · JS 객체 · `twMergeConfig`를 함께 낸다. 계약은 `packages/tokens/src/contracts.ts` 한 곳이고 web · native가 각자 구현해 맵 동등성 테스트(C-17)가 대칭을 본다. RN 착수 게이트(Task 3)는 토큰 태스크 뒤 · native 구현 앞이다.

**Tech Stack:** pnpm 10.28.1 workspace, TypeScript, Tailwind 4.3.3, Base UI 1.8.0, lucide 1.41.0, tailwind-merge 3, NativeWind 5.0.0-preview.4 · react-native-css 3.0.7, Vitest, Playwright, jest-expo + RNTL 14.

**Spec:** [design-system-spec.md](design-system-spec.md) R28(요약 · C-5c · C-6 · C-7a · C-7b · C-8 · C-12 · C-13 · C-17 · C-19 (R28) · AC · 알려진 동작 33~38). 근거와 값 판단은 [decisions-r28.md](decisions-r28.md). 값 표는 §4.10.

#### Global Constraints

- Node 22(`node -v`가 `v22.*`). Node 20이면 web 테스트가 jsdom 로딩에서 죽는다(구현 노트 N-18)
- 워크트리 없이 `main`에서 제자리 진행한다. 같은 폴더에서 다른 세션이 돌 수 있으니 커밋 직전에 `git branch --show-current`가 `main`인지 본다. 태스크마다 커밋 하나, 제목은 50자 안쪽 명사형(`feat: …` · `docs: …`), 끝에 `Co-Authored-By` 줄
- 닫힌 결정(R21~R27)과 R25 보류(데이터 값 `number` prop)를 열지 않는다. `tone` · 간격 열거 · `Size`에는 값을 더하기만 한다. `variant`는 4개 그대로다
- 컴포넌트 클래스는 정적 문자열 리터럴이다(C-4 (2)). 맵은 `Record<…, string>` 객체로 둔다
- 생성물(`packages/*/themes/*.css`, `packages/tokens/src/generated`, `src/brands`)과 `dist`는 추적하되 손으로 고치지 않는다 — `pnpm -r build`가 덮는다
- 새 의존성을 추가하지 않는다(폰트 패키지도 DS가 의존하지 않는다 — 파일 미동봉, C-7b)
- `pnpm -r test`나 `pnpm --filter verify-next test`를 돌렸으면 커밋 전에 `git checkout -- docs/assets`(F-25). 웹 Playwright는 태스크가 적은 spec 파일만 돌린다
- `packages/native`의 `react` · `react-native` devDependency는 verify-expo와 정확히 같은 버전으로 둔다(N-11). 이 라운드에서 바꿀 일은 없다
- 한 컴포넌트 = 계약 키 하나 · `FC<Props>` 하나, `ref` · `as` · `render` · `style` 없음(Link · Callout · Stepper 공통)
- 외부 사실(라이선스 · 패키지 이름)은 출처 URL과 확인일을 달아 구현 노트에 적는다

#### Review Focus

- **`Tone` · `TypographyStep` 전수 맵**: 키가 늘면 DS 안의 `Record<Tone, …>`(web `text.tsx` · `icon.tsx`, native `text.tsx` · `icon.tsx`)와 `Record<TypographyStep, …>`(양쪽 `text.tsx`)가 전부 채워져야 한다. Task 1 · 2가 tsc로 잡고, Task 2는 새 `tone` 네 값의 렌더 클래스를 web · native 단위 테스트로 본다
- **`invalid` · 포커스 테두리가 `border-border-surface`를 이긴다**: 쉬는 테두리 색이 투명 정적 색에서 semantic 키로 바뀌므로 `cn(base, "border-danger")` 병합이 그대로여야 한다. Task 4가 web · native Input의 `invalid` 클래스와 verify-expo `toHaveStyle`로 본다(F-28 재발 방지)
- **Stepper의 어긋난 입력**: `value`가 어느 항목과도 맞지 않을 때, `reached`가 `value`보다 앞이거나 없는 항목일 때, `items`가 빈 배열일 때 던지지 않는다. Task 8 · 10의 `stepStates` 테스트가 본다
- **소비자가 radius를 덮었을 때 계약 밖 모서리**: `--radius-md` · `--radius-xl`을 덮어도 `--radius-lg`(재선언 안 한 키)와 `rounded-full`은 그대로다. Task 11의 `/surface` 라우트가 `rounded-lg` 요소 16px과 `className="rounded-full"`을 준 Box의 `border-radius`(9999px 계열 값)를 본다
- **긴 한국어 · 긴 식별자**: Prose · Callout의 `break-keep`이 어절 단위로 바꾸되 줄보다 긴 URL은 넘치지 않는다. Task 11이 393px 뷰포트에서 긴 URL 문단의 `scrollWidth <= clientWidth`를 본다

#### 공통 — 고칠 파일과 확인 명령

컴포넌트 태스크(5 ~ 10)는 R27 "모든 컴포넌트 태스크에 공통인 것"을 따른다 — 계약 항목 · 키 목록 · 구현 · export · `components` 맵 · 테스트를 한 태스크에 함께 넣는다. native 쪽 대응 파일은 `packages/native/src/<x>.tsx` · `packages/native/src/index.ts` · `packages/native/tests/contracts.test-d.tsx` · `packages/native/tests/dist.test.ts`이고, native 동작 테스트는 `apps/verify-expo/tests/ds.test.tsx`(jest)에 둔다.

확인 명령(레포 루트): `pnpm -r build` → `pnpm --filter @eeennsu/tokens test` · `pnpm --filter @eeennsu/web test` · `pnpm --filter @eeennsu/native test` · `pnpm --filter verify-expo test`(태스크가 고친 패키지만).

### Task 1: 고정폭 글꼴 확인과 어휘 토큰 — 굵기 · 간격 · 큰 제목 · `font-mono`

**Files:**
- Modify: `packages/tokens/src/tokens/primitive/typography.json`, `primitive/spacing.json`, `component/text.json`
- Modify: `packages/tokens/scripts/build-outputs.ts`(`TEXT_STEPS`, `fontFamilyOf`, `tokenCss`, `nativeWrapperCss`, `valuesTs`)
- Modify: `packages/tokens/src/contracts.ts`(`Size`), `packages/web/src/text.tsx`, `packages/native/src/text.tsx`
- Test: `packages/tokens/tests/probe.test.ts`, `build-output.test.ts`, `token-source.test.ts`, `tw-merge.test.ts`, `packages/web/tests/contracts.test-d.tsx`
- Modify: `docs/implementation-notes.md`(F-32 글꼴 확인)

**Interfaces:**
- Produces: `Size = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl"`; 클래스 `text-3xl` · `text-4xl` · `font-normal` · `font-semibold` · `font-bold` · `h-64` · `max-h-96` 등; `fontFamily` JS 객체 `{ sans: { web, native }, mono: { web, native } }`; `twMergeConfig.spacing` 16키 + `"0"`, `twMergeConfig.text` 7키, `twMergeConfig.fontWeight = ["normal","semibold","bold"]`(tailwind-merge v3 theme 키 이름 `font-weight`가 맞는지 Step 6에서 확인)

- [ ] **Step 1: 글꼴 라이선스 · 배포처 확인(decisions-r28 8, 확인 필요 항목)**

JetBrains Mono의 라이선스와 소비 앱이 쓸 배포처를 1차 출처에서 확인한다: 라이선스 파일(github.com/JetBrains/JetBrainsMono `OFL.txt` 또는 `LICENSE`), 웹 npm 패키지(`@fontsource/jetbrains-mono` · `@fontsource-variable/jetbrains-mono` 존재와 무게 400 · 600 · 700), Expo 패키지(`@expo-google-fonts/jetbrains-mono` 존재와 무게별 export 이름). 결과를 `docs/implementation-notes.md` §3에 **F-32**로 출처 URL · 확인일(실행한 날)과 함께 적는다. Expo 패키지의 등록 이름(`JetBrainsMono_400Regular` 같은 것)은 `useFonts({ JetBrainsMono: … })`의 키로 바꿔 등록해야 native 래퍼 이름 `JetBrainsMono`와 맞는다는 점도 적는다.
**라이선스가 OFL 1.1이 아니거나 웹 · Expo 배포처 중 하나라도 없으면 여기서 멈추고** 대안(예: IBM Plex Mono, D2Coding)과 각자의 라이선스 · 배포처를 정리해 사용자에게 가져간다.

- [ ] **Step 2: 실패하는 테스트 쓰기**

`probe.test.ts`:
- "AC-6b 열거 밖 어휘가 무효다"의 음성 목록을 `["mt-5", "mt-17", "w-28", "font-medium", "text-base"]`로 바꾼다(테스트 이름도)
- 새 `it("R28 새 키가 생성된다")` — `["h-64", "max-h-96", "w-80", "p-32", "text-3xl", "text-4xl", "font-normal", "font-semibold", "font-bold"]` 전부 `hasRule === true`, 그리고 출력에 `font-weight: var(--font-weight-semibold)`가 있고 `--font-weight-semibold: 600`이 선언돼 있다
- "font-mono · font-serif"를 둘로 나눈다 — `font-mono`는 `var(--font-mono)`이고 토큰 CSS에 `--font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;`가 있다. `font-serif`는 여전히 생성된다(Tailwind 기본)
- 웹 우선순위: `build(["text-lg", "font-bold"])` 출력에서 `.text-lg`의 font-weight가 `var(--tw-font-weight, var(--text-lg--font-weight))`이다(decisions-r28 7의 웹 근거)
- "R23 요구 (a)"의 radius 재선언 테스트 이름에 "(C-5c 계약)"을 붙이고 `--radius-xl: 2px`도 함께 덮어 `rounded-xl`이 `var(--radius-xl)`인지 본다

`build-output.test.ts`: native 래퍼(`packages/native/themes/base.css`)에 `--font-mono: JetBrainsMono;`와 `--text-3xl--line-height: ${44/36}` · `--text-4xl--line-height: ${56/48}`(값은 `String(44 / 36)` 그대로)이 있다. `token-source.test.ts`의 component text 인벤토리 키에 `3xl` · `4xl`. `tw-merge.test.ts`: `cn("font-normal", "font-bold") === "font-bold"`, `cn("h-64", "h-96") === "h-96"`, `cn("mt-4", "mt-5") === "mt-4 mt-5"`(그대로), `cn("text-md", "text-4xl") === "text-4xl"`.

- [ ] **Step 3: 테스트가 실패하는지 확인**

Run: `pnpm --filter @eeennsu/tokens test`
Expected: FAIL — 새 키 미생성, `--font-mono` 없음, 래퍼에 줄 없음

- [ ] **Step 4: 토큰 소스와 빌드 수정**

- `spacing.json`: `32` 128px · `40` 160px · `48` 192px · `64` 256px · `80` 320px · `96` 384px
- `typography.json`: `fontSize` `36` · `48`, `lineHeight` `44` · `56`, `fontFamily.mono` = `["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"]` + `$extensions: { "ds.native": "JetBrainsMono" }`. `fontWeight`는 이미 `regular` · `medium` · `semibold` · `bold`가 있다 — 유틸리티 키는 `normal`(= regular 400) · `semibold`(600) · `bold`(700) 셋이고 `medium`은 내지 않는다
- `component/text.json`: `3xl` = 36 / 44 / bold, `4xl` = 48 / 56 / bold
- `build-outputs.ts`: `TEXT_STEPS`에 `"3xl"`, `"4xl"`. `fontFamilyOf`가 `sans` · `mono` 둘을 돌려준다. `tokenCss`의 `@theme`에서 `--font-weight-*: initial;` 뒤에 `--font-weight-normal: 400; --font-weight-semibold: 600; --font-weight-bold: 700;`, `--font-sans` 줄 뒤에 `--font-mono: <웹 스택>;`. `nativeWrapperCss`가 `--font-mono: <native 이름>;`을 `--font-sans` 줄 옆에 낸다(배수 line-height 루프는 `TEXT_STEPS`를 따라 자동). `valuesTs`의 `twMergeConfig`에 굵기 키
- `contracts.ts`: `Size` 7단, JSDoc의 "5단"을 "7단(R28)"으로
- web · native `text.tsx`의 `steps`에 `"3xl": "text-3xl"`, `"4xl": "text-4xl"`
- web `contracts.test-d.tsx`: `<Text size="4xl">`가 컴파일되고 `@ts-expect-error <Text size="5xl">`

- [ ] **Step 5: 빌드 후 통과 확인**

Run: `pnpm -r build` → `pnpm --filter @eeennsu/tokens test` · `pnpm --filter @eeennsu/web test` · `pnpm --filter @eeennsu/native test`
Expected: 전부 PASS. AC-6a 브랜드 diff 테스트도 통과(새 줄은 두 브랜드 공통)

- [ ] **Step 6: twMerge 굵기 그룹 확인**

`tw-merge.test.ts`의 `cn("font-normal", "font-bold")`가 통과하지 않으면 tailwind-merge 3의 theme 키 이름(`font-weight`)을 `node_modules/tailwind-merge/dist/types.d.ts`에서 찾아 `valuesTs`가 그 이름으로 내게 고친다.

- [ ] **Step 7: 커밋**

```bash
git add packages/tokens packages/web/src/text.tsx packages/web/tests packages/native/src/text.tsx packages/web/dist packages/native/dist packages/native/themes packages/web/themes docs/implementation-notes.md
git commit -m "feat: 굵기 · 간격 · 큰 제목 · font-mono 토큰"
```

### Task 2: 상태색 · `border.surface` 토큰과 `tone` 7개

**Files:**
- Modify: `packages/tokens/src/tokens/primitive/color.json`, `semantic/base.json`, `semantic/bakery.json`
- Modify: `packages/tokens/src/contracts.ts`(`Tone`)
- Modify: `packages/web/src/text.tsx` · `icon.tsx`, `packages/native/src/text.tsx` · `icon.tsx`(`tones` 맵)
- Test: `packages/tokens/tests/contrast.test.ts`, `probe.test.ts`, `tw-merge.test.ts`, `packages/web/tests/components.test.tsx`, `apps/verify-expo/tests/ds.test.tsx`

**Interfaces:**
- Produces: `:root` 변수 `--bg-brand-subtle` · `--bg-success-subtle` · `--bg-warning-subtle` · `--bg-info-subtle` · `--bg-danger-subtle` · `--fg-success` · `--fg-warning` · `--fg-info` · `--border-surface`; 클래스 `bg-brand-subtle` · `bg-success-subtle` · `bg-warning-subtle` · `bg-info-subtle` · `bg-danger-subtle` · `text-fg-success` · `text-fg-warning` · `text-fg-info` · `border-border-surface`; `Tone = "default" | "muted" | "danger" | "brand" | "success" | "warning" | "info"`; JS `colors.<scheme>.bg["success-subtle"]` 등

- [ ] **Step 1: 실패하는 테스트 쓰기**

`contrast.test.ts`의 `textPairs`에 더한다(decisions-r28 12): `fg.success` · `fg.warning` · `fg.info` 각각 `bg.canvas` · `bg.surface` · 자기 `-subtle` 위, `fg.brand / bg.brand-subtle`, `fg.danger / bg.danger-subtle`, `fg.default` / 다섯 `-subtle` 위. `tw-merge.test.ts` 색 키 목록 기대값에 새 키 9개(semantic 순서대로 정적 색 3개 앞). `probe.test.ts` "semantic 색 클래스는 생성된다"에 `bg-info-subtle` · `text-fg-success` · `border-border-surface`. web `components.test.tsx`에 `describe("R28 tone")` — `<Text tone="success">`가 `text-fg-success`, `<Icon name="info" tone="brand">`가 `text-fg-brand` 클래스를 갖는다(네 값 전부 `it.each`). verify-expo `ds.test.tsx`에 `<Text tone="warning">`의 `color`가 `colors.light.fg.warning`의 jest 환산값이다(기존 tone 단언과 같은 방식).

- [ ] **Step 2: 실패 확인**

Run: `pnpm --filter @eeennsu/tokens test`
Expected: FAIL — `s.fg.success` undefined 등

- [ ] **Step 3: primitive · semantic 값 넣기**

primitive에 Tailwind 4.3.3 `theme.css`의 `green` · `orange` · `sky` 11단을 복사하고(§3.2 방식), 투명 `transparent` = `oklch(0% 0 0 / 0)`을 더한다. semantic 값은 §4.10 표의 출발값이다. `probe.test.ts`의 primitive 개수 단언(62)을 새 개수로 고치고 주석을 갱신한다.

- [ ] **Step 4: 대비가 통과할 때까지 값 조정**

Run: `pnpm -r build` → `pnpm --filter @eeennsu/tokens test`
Expected: PASS. 실패하는 쌍이 있으면 **기존 글자색(`fg.brand` · `fg.danger` · `fg.default`)은 그대로 두고** 새 값만 같은 램프 안에서 옮긴다 — 라이트는 채움을 한 단계 밝게 또는 새 글자를 한 단계 진하게, 다크는 반대. 바꾼 값은 §4.10 표에 반영한다

- [ ] **Step 5: `Tone` 7개와 맵**

`contracts.ts` `Tone`에 `brand` · `success` · `warning` · `info`(JSDoc에 "fg semantic 과 1:1, R28"). web · native `text.tsx` · `icon.tsx`의 `tones`에 `brand: "text-fg-brand"`, `success: "text-fg-success"`, `warning: "text-fg-warning"`, `info: "text-fg-info"`.

- [ ] **Step 6: 통과 확인**

Run: `pnpm -r build` → tokens · web · native 테스트 → `pnpm --filter verify-expo test`
Expected: 전부 PASS

- [ ] **Step 7: 커밋**

```bash
git commit -am "feat: 상태색 · border.surface 토큰과 tone 7개"
```
(생성물 · dist 새 파일이 있으면 `git add` 후)

### Task 3: R28 RN 착수 게이트 4항목

native 컴포넌트를 고치는 태스크(4 · 9 · 10 · 12)보다 먼저 끝낸다(스펙 C-19 (R28)). Task 1 · 2가 native `text.tsx` · `icon.tsx` 맵에 키를 더하는 것은 컴파일을 유지하려는 것이라 이 게이트의 대상이 아니다.

**Files:**
- Test: `apps/verify-expo/tests/gate.test.tsx`(새 `describe("R28 게이트 …")` 넷)
- Modify: `docs/gate-c19.md`(끝에 `## R28 착수 게이트 (날짜)` 절)

**Interfaces:**
- Consumes: Task 1 · 2의 native 래퍼(`--font-mono: JetBrainsMono`, 배수 line-height, 굵기 키), `compileGlobalCss(extraCss)` · `registerCSS` · `react-native-css/components`의 `View` · `Text`(기존 게이트 헬퍼)

- [ ] **Step 1: 게이트 테스트 넷 쓰기**

기존 게이트 (6)처럼 `compileGlobalCss(extraCss)`로 컴파일해 `react-native-css/components`의 `View` · `Text`를 렌더하고 `toHaveStyle`로 단언한다:
1. `extraCss = ":root { --radius-md: 2px; }"` → `<View className="rounded-md" />`의 `borderRadius`가 2. 대조군으로 재선언 없이 12
2. `<Text className="text-lg font-normal">` → `fontWeight` `400`(숫자 — react-native-css 가 숫자로 낸다, F-35), `<Text className="font-normal text-lg">`도 `400`; `<Text className="text-md font-bold">`와 순서 바꾼 것 → `700`
3. `<Text className="font-mono">` → `fontFamily` `"JetBrainsMono"`
4. `<View className="h-64 max-h-96" />` → `height` 256 · `maxHeight` 384; `<Text className="text-4xl">` → `fontSize` 48 · `lineHeight` 56

- [ ] **Step 2: 실행**

Run: `pnpm -r build` → `pnpm --filter verify-expo test`
Expected: 넷 통과가 목표다. 실패하면 **테스트를 고치지 말고** 측정값을 기록한다

- [ ] **Step 3: 실패 처리(R24 방식)**

- (2) · (3) · (4) 실패: native 래퍼가 낼 수 있는 우회 선언이 있으면(T-N0 · N-17 방식) `nativeWrapperCss`에 넣고 Step 2를 다시 돌린다. 없으면 그 항목을 RN 계약에서 빼고 스펙 알려진 동작에 추가할 문장을 `gate-c19.md`에 적고 멈춰서 보고한다
- **(1) 실패: 멈추고 사용자에게 가져간다**(C-5c RN — 사용자 결정이 웹 · RN 둘 다였다). native 태스크를 시작하지 않는다

- [ ] **Step 4: 기록**

`docs/gate-c19.md` 끝에 R28 절: 항목별 통과/실패, 측정값, 우회 여부, 버전(nativewind 5.0.0-preview.4 · react-native-css 3.0.7 · Expo SDK 57). 기기 확인은 하지 않았다고 적는다.

- [ ] **Step 5: 커밋**

```bash
git add apps/verify-expo/tests/gate.test.tsx docs/gate-c19.md
git commit -m "feat: R28 RN 착수 게이트 4항목"
```

### Task 4: 표면 경계선과 Badge · Chip 모서리 (웹 · native)

**Files:**
- Modify: `packages/web/src/card.tsx` · `input.tsx`(textarea가 쓰는 `controlBase` 포함) · `chip.tsx` · `badge.tsx`; `packages/native/src/card.tsx` · `input.tsx` · `chip.tsx` · `badge.tsx`(Textarea가 `controlBase`를 공유하는지 확인하고 아니면 `textarea.tsx`도)
- Modify: `packages/tokens/src/tokens/component/badge.json` · `chip.json`(`radius` → `{primitive.radius.xl}`)
- Test: `packages/web/tests/components.test.tsx` · `recipe.test.tsx`, `apps/verify-expo/tests/ds.test.tsx`, `apps/verify-expo/tests/gate.test.tsx`(N-16 음성 대조에 `rounded-full`이 있으면 확인)

**Interfaces:**
- Consumes: 클래스 `border-border-surface`(Task 2), `rounded-xl`

- [ ] **Step 1: 실패하는 테스트**

web: Card 루트가 `border border-border-surface`를 갖는다; Input · Textarea가 `border-border-surface`이고 `border-transparent`가 없다; `invalid`면 `border-danger`이고 `border-border-surface`가 병합으로 빠진다; 고르지 않은 Chip이 `border-border-surface`, 고른 Chip은 `border-brand`; Badge · Chip이 `rounded-xl`. recipe 테스트: Badge · Chip 클래스의 radius가 `component.badge.radius` · `component.chip.radius`(= `xl`)와 일치. verify-expo: `<Card>`의 `borderWidth` 1과 `borderColor`가 투명(jest 환산값), `<Input invalid>`의 `borderColor`가 danger, `<Badge>`의 `borderRadius` 20.

- [ ] **Step 2: 실패 확인** — Run: web · verify-expo 테스트. Expected: FAIL

- [ ] **Step 3: 클래스 수정** — 위 파일에서 `border-transparent` → `border-border-surface`(Card는 `border border-border-surface` 추가), Badge · Chip `rounded-full` → `rounded-xl`. Button은 `border-transparent` 그대로

- [ ] **Step 4: 통과 확인** — Run: `pnpm -r build` → tokens · web · native · verify-expo 테스트. Expected: PASS

- [ ] **Step 5: 커밋** — `feat: 표면 경계선 · Badge Chip 모서리 xl`

### Task 5: Collapsible `disabled` · `variant` (웹)

**Files:**
- Modify: `packages/tokens/src/contracts.ts`(`Collapsible`), `packages/web/src/collapsible.tsx`
- Test: `packages/web/tests/components.test.tsx` · `recipe.test.tsx` · `contracts.test-d.tsx`

**Interfaces:**
- Produces: `Collapsible`에 `disabled?: boolean`, `variant?: Extract<Variant, "ghost" | "secondary">`(기본 `"ghost"`)

- [ ] **Step 1: 실패하는 테스트**

(1) 기본(`ghost`) 트리거에 `px-3` · `rounded-md` · `hover:bg-surface-hover`가 없고 `text-fg-muted hover:text-fg`가 있다, 패널에 `px-3`가 없다; (2) `variant="secondary"` 트리거가 `px-3 rounded-md bg-surface-muted text-fg hover:bg-surface-hover`, 패널이 `px-3`이고 패널에 `bg-` 클래스가 없다; (3) `disabled`면 클릭해도 `aria-expanded`가 바뀌지 않고 `onOpenChange`가 불리지 않는다; (4) `defaultOpen disabled`면 열린 채로 남는다; (5) recipe — `secondary` 트리거의 `px-3`이 `component.collapsible.paddingX`. 타입: `@ts-expect-error variant="primary"`.

- [ ] **Step 2: 실패 확인** — Run: `pnpm --filter @eeennsu/web test`. Expected: FAIL

- [ ] **Step 3: 구현** — `disabled`는 `BaseCollapsible.Root`의 `disabled`로 넘긴다. Base UI가 트리거에 다는 상태 표식(`disabled` 속성 또는 `data-disabled`)을 확인해 그 선택자로 `opacity-50 pointer-events-none`(Button 비활성과 같은 값). `variant`별 트리거 · 패널 클래스는 `Record<"ghost" | "secondary", { trigger: string; panel: string }>`

- [ ] **Step 4: 통과 확인** — Run: `pnpm -r build` → `pnpm --filter @eeennsu/web test`. Expected: PASS

- [ ] **Step 5: 커밋** — `feat: Collapsible disabled · variant`

### Task 6: Prose 한국어 줄바꿈 · 링크 포커스와 Table 세로 스크롤 (웹)

**Files:**
- Modify: `packages/web/src/prose.tsx`, `packages/web/src/table.tsx`
- Test: `packages/web/tests/components.test.tsx`, `packages/tokens/tests/probe.test.ts`

- [ ] **Step 1: 실패하는 테스트** — Prose 루트에 `break-keep` · `wrap-break-word`; 클래스 문자열에 `[:where(&)_a:focus-visible]:outline-2` · `[:where(&)_a:focus-visible]:outline-offset-2` · `[:where(&)_a:focus-visible]:outline-border-focus`가 있고 기존 `a` 밑줄 클래스가 남아 있다. Table 루트가 `overflow-auto`(`overflow-x-auto` 대신)이고 `className="max-h-96"`이 루트에 병합된다. probe: `break-keep` · `wrap-break-word` · `[:where(&)_a:focus-visible]:outline-2`가 생성된다(Tailwind 4.3.3 이름 확인)
- [ ] **Step 2: 실패 확인** — Run: web · tokens 테스트. Expected: FAIL
- [ ] **Step 3: 구현** — 위 클래스. probe에서 `wrap-break-word`가 없으면 4.3.3의 `overflow-wrap: break-word` 유틸리티 이름을 찾아 쓴다
- [ ] **Step 4: 통과 확인** — Expected: PASS
- [ ] **Step 5: 커밋** — `feat: Prose 줄바꿈 · 링크 포커스, Table 세로 스크롤`

### Task 7: 웹 Link · Callout

**Files:**
- Modify: `packages/tokens/src/contracts.ts`(`Link` · `Callout`, `webComponents` 끝에 `"Link"`, `"Callout"`)
- Create: `packages/tokens/src/tokens/component/callout.json`, `packages/web/src/link.tsx`, `packages/web/src/callout.tsx`
- Modify: `packages/web/src/text.tsx`(`tones` · `steps`를 export), `packages/web/src/index.ts`
- Test: `packages/web/tests/components.test.tsx` · `recipe.test.tsx` · `contracts.test-d.tsx`; `packages/tokens/tests/build-output.test.ts` · `token-source.test.ts`(recipe 인벤토리)

**Interfaces:**
- Produces (contracts.ts, §4.10 그대로):
  ```ts
  Link: { label: string; tone?: Tone; size?: TypographyStep; className?: string } & (P extends "web" ? { href: string } : { onPress: () => void });
  Callout: { children: P extends "web" ? ReactNode : ElementChildren; tone?: Extract<Tone, "info" | "success" | "warning" | "danger" | "brand">; title?: string; icon?: IconName; className?: string };
  ```
  `component.callout = { padding: 4, radius: "lg", gap: 3, text: "md" }`

- [ ] **Step 1: 실패하는 테스트**

Link: (1) `<a>`이고 `href`가 그대로, 이름이 `label`; (2) 기본 `text-fg-brand text-md`, `tone="muted" size="sm"`이면 `text-fg-muted text-sm`; (3) `hover:underline` · `focus-visible:underline` · `focus-visible:outline-2` · `focus-visible:outline-border-focus`가 있고 쉬는 `underline`이 없다; (4) 소비자 `className="text-fg"`가 `text-fg-brand`를 밀어낸다. 타입: `@ts-expect-error` `href` 누락(AC-14 describe에 label 누락도), `@ts-expect-error onClick`, `@ts-expect-error children`.
Callout: (1) `role="note"`, 기본 `bg-info-subtle`; (2) `tone`별 채움 · 제목 색(`it.each` 다섯 — `bg-<t>-subtle` · `text-fg-<t>`); (3) `title`이 있으면 `font-semibold` 제목 글, 없으면 제목 요소가 없다; (4) `icon`이 없으면 svg가 없고, 있으면 `aria-hidden` svg가 제목 앞에 하나; (5) 루트에 `break-keep wrap-break-word`, 테두리 클래스(`border`)가 없다; (6) recipe — `p-4 rounded-lg gap-3`이 `component.callout`과 일치. 타입: `@ts-expect-error tone="muted"`, `@ts-expect-error tone="default"`.

- [ ] **Step 2: 실패 확인** — Expected: FAIL

- [ ] **Step 3: 구현** — 클래스는 §4.10 표. Link는 `"use client"` 없음(이벤트 prop 없음), Callout도 없음. 아이콘은 공개 `Icon`(`tone`이 Callout `tone`의 상위집합이라 그대로 넘긴다, `label` 없이)

- [ ] **Step 4: 통과 확인** — Run: `pnpm -r build` → tokens · web 테스트. Expected: PASS(native 맵 테스트는 `nativeComponents`를 안 바꿔 그대로 통과)

- [ ] **Step 5: 커밋** — `feat: 웹 Link · Callout`

### Task 8: 웹 Stepper

**Files:**
- Modify: `packages/tokens/src/contracts.ts`(`StepItem`, `Stepper`, `webComponents` 끝에 `"Stepper"`)
- Create: `packages/tokens/src/tokens/component/stepper.json`, `packages/web/src/stepper.tsx`
- Modify: `packages/web/src/index.ts`(`export type { StepItem } from "@eeennsu/tokens"`)
- Test: `packages/web/tests/components.test.tsx` · `recipe.test.tsx` · `contracts.test-d.tsx` · `dist.test.ts`(`interactive`에 `stepper.js`)

**Interfaces:**
- Produces:
  ```ts
  export type StepItem<P extends Platform> = { value: string; label: string; content?: P extends "web" ? ReactNode : ElementChildren };
  Stepper: { label: string; items: StepItem<P>[]; value: string; reached?: string; onValueChange?: (value: string) => void; className?: string };
  ```
  `stepStates(items: readonly { value: string }[], value: string, reached?: string): ("done" | "current" | "upcoming")[]` — `stepper.tsx` 안의 export(native도 같은 이름으로 따로 둔다)
  `component.stepper = { paddingY: 2, gap: 3, markerWidth: 4, text: "md" }`

- [ ] **Step 1: 실패하는 테스트**

`stepStates`: `items` a · b · c · d에서 `("b")` → `[done, current, upcoming, upcoming]`; `("b", "d")` → `[done, current, done, done]`; `("c", "a")` → `[done, done, current, upcoming]`(reached가 앞이면 value); `("z")` → 전부 upcoming; `("b", "z")` → `[done, current, upcoming, upcoming]`; 빈 배열 → `[]`.
렌더: (1) `<ol>` 이름이 `label`; (2) 펼친 단계 `li`만 `aria-current="step"`이고 그 `content`만 DOM에 있다; (3) `onValueChange`가 있으면 지난 단계가 `type="button"` 버튼이고 이름에 "완료"가 들어가며 누르면 `onValueChange("a")`가 인자 하나로 불린다; (4) 남은 단계 · 펼친 단계에는 버튼이 없다; (5) `onValueChange`가 없으면 버튼이 하나도 없다; (6) 지난 단계에 체크 svg, 펼친 단계 표시가 `border-l-2 border-brand`, 펼친 단계 글이 `font-semibold text-fg`, 지난 · 남은 단계 글이 `text-fg-muted`; (7) 번호 글자(1, 2, 3)가 렌더되지 않는다. recipe: 줄 `py-2` · `gap-3`, 표시 자리 `w-4`. 타입: `@ts-expect-error` `value` 누락, `value={1}`, `current={2}`(없는 prop), `defaultValue`, label 누락(AC-14 describe); `import type { StepItem } from "../src/index.js"`.

- [ ] **Step 2: 실패 확인** — Expected: FAIL

- [ ] **Step 3: 구현** — `"use client"`. 구조와 클래스는 §4.10 Stepper. `stepStates` 규칙: `vi = indexOf(value)`; `vi < 0`이면 전부 upcoming; `last = max(vi, indexOf(reached))`; `i === vi` current, `i <= last` done, 나머지 upcoming. 지난 단계 버튼의 숨김 글은 `<span className="sr-only">, 완료</span>`

- [ ] **Step 4: 통과 확인** — Expected: PASS

- [ ] **Step 5: 커밋** — `feat: 웹 Stepper`

### Task 9: native Link · Callout

Task 3(게이트)이 끝난 뒤.

**Files:**
- Modify: `packages/tokens/src/contracts.ts`(`nativeComponents` 끝에 `"Link"`, `"Callout"`, JSDoc 갱신)
- Create: `packages/native/src/link.tsx`, `packages/native/src/callout.tsx`
- Modify: `packages/native/src/index.ts`
- Test: `packages/native/tests/contracts.test-d.tsx` · `dist.test.ts`, `apps/verify-expo/tests/ds.test.tsx`

**Interfaces:**
- Consumes: Task 7 계약, native `tones` · `steps`(`packages/native/src/text.tsx` export), native `Icon`

- [ ] **Step 1: 실패하는 테스트**(verify-expo jest) — Link: `getByRole("link", { name: label })`, 누르면 `onPress` 한 번, 글자 `color`가 `fg.brand`(라이트), `fontFamily` `Pretendard`. Callout: 채움 `backgroundColor`가 `bg.info-subtle`, `tone="danger"` 제목 글 `color`가 `fg.danger`, 제목 `fontWeight` `600`(숫자), `borderWidth`가 없다(0 또는 미설정). 타입(native contracts.test-d): `@ts-expect-error href`, `@ts-expect-error` `onPress` 누락, `@ts-expect-error` Callout 문자열 children
- [ ] **Step 2: 실패 확인** — Run: `pnpm -r build` → `pnpm --filter verify-expo test`. Expected: FAIL
- [ ] **Step 3: 구현** — Link: `react-native-css/components`의 `Pressable`(`accessibilityRole="link"`, `accessibilityLabel={label}`, `onPress`, `className={cn("self-start active:opacity-80", className)}`) 안에 `Text`(`font-sans` + tone + step). Callout: `View`(§4.10 Callout 클래스에서 `break-keep wrap-break-word` 제외) + 제목 `Text font-sans font-semibold` + `Icon`. 클래스가 표면(Pressable · View)에 붙고 글자 클래스는 안쪽 Text에 닿지 않는다(알려진 동작 22)는 것을 JSDoc에 한 줄
- [ ] **Step 4: 통과 확인** — Run: native · verify-expo 테스트. Expected: PASS
- [ ] **Step 5: 커밋** — `feat: native Link · Callout`

### Task 10: native Stepper

**Files:**
- Modify: `packages/tokens/src/contracts.ts`(`nativeComponents` 끝에 `"Stepper"`)
- Create: `packages/native/src/stepper.tsx`, `packages/native/src/step-states.ts`
- Modify: `packages/native/src/index.ts`(`export type { StepItem }`)
- Test: `packages/native/tests/step-states.test.ts`, `packages/native/tests/contracts.test-d.tsx`, `apps/verify-expo/tests/ds.test.tsx`

**Interfaces:**
- Consumes: Task 8 계약 · `stepStates` 규칙(같은 시그니처로 native 파일에 다시 둔다), native `Glyph`

- [ ] **Step 1: 실패하는 테스트** — `stepStates` 여섯 사례(Task 8과 같은 기대값). `stepStates`는 react-native를 import하지 않는 `packages/native/src/step-states.ts`에 두고 native vitest `packages/native/tests/step-states.test.ts`가 그 파일을 직접 import한다(vitest는 react-native를 불러오지 못한다). jest: 펼친 단계만 `content` 렌더, 지난 단계 `getByRole("button", { name: /완료/ })` 누르면 `onValueChange` 값, 펼친 단계 줄의 `accessibilityState.selected === true`, 남은 단계는 버튼이 아니다, 펼친 단계 표시 `borderLeftWidth` 2 · `borderLeftColor` brand
- [ ] **Step 2: 실패 확인** — Expected: FAIL
- [ ] **Step 3: 구현** — 웹과 같은 구조를 `View` · `Pressable` · `Text`로. 지난 단계 Pressable `accessibilityRole="button"` · `accessibilityLabel={`${label}, 완료`}`, 펼친 단계 줄 `accessibilityState={{ selected: true }}`. 목록 `View`에 `accessibilityLabel={label}`
- [ ] **Step 4: 통과 확인** — Expected: PASS
- [ ] **Step 5: 커밋** — `feat: native Stepper`

### Task 11: verify-next 화면 · 재선언 라우트 · Playwright

**Files:**
- Modify: `apps/verify-next/app/(app)/components/page.tsx`
- Create: `apps/verify-next/app/surface/layout.tsx`, `apps/verify-next/app/surface/page.tsx`, `apps/verify-next/app/surface/surface.css`(기존 `app/partial/`과 같은 구성)
- Create: `apps/verify-next/e2e/r28.spec.ts`

**Interfaces:**
- Consumes: Task 4 ~ 8의 웹 컴포넌트, `e2e/color.ts`(`backgroundRgba` · `toRgba` · `expectSameColor`), `@eeennsu/tokens/brands/base`의 `colors`

- [ ] **Step 1: 화면 쓰기** — `/components`에 더한다: Link 셋(기본, `tone="muted"`, `size="lg"`), Callout 다섯 tone(`title` · `icon` 있는 것 하나, 없는 것 하나), Stepper(다섯 단계 — 구현에서 네 단계가 다섯으로 늘었다. 4단계로는 `value="b"` · `reached="d"`에 "남은 단계 버튼 없음" 검사를 둘 다 만족할 수 없다, N-20. `value="b"` · `reached="d"`, 클라이언트 상태를 쓰므로 작은 `"use client"` 래퍼 파일 `components/stepper-demo.tsx`), Collapsible `secondary` 하나 · `disabled` 하나, `className="max-h-96"` Table(39행), 긴 URL이 든 Prose 문단, `Text size="4xl"` · `Text className="font-semibold"` · `font-mono` 글. `/surface`는 `surface.css`에서 `@import "@eeennsu/web/themes/base.css";` 뒤에 `:root { --radius-md: 2px; --radius-xl: 4px; --bg-canvas: oklch(100% 0 0); --border-surface: oklch(87% 0 0); }`(다크 블록은 이 라우트가 라이트만 보므로 생략하고 주석으로 이유)를 두고 Card · Input · Badge · Chip · Button과 `rounded-lg` Box · `rounded-full` Box를 놓는다
- [ ] **Step 2: Playwright 단언 쓰기** — `test.use({ viewport: { width: 393, height: 851 } })`. (1) Link `href` · 포커스 시 `outline-style: solid`, 쉬는 `text-decoration-line: none`, hover 시 `underline`; (2) Callout `role="note"` · 배경 = `colors.light.bg["info-subtle"]` · 제목 색 = `fg.info`; (3) Stepper `aria-current="step"` 하나, 지난 단계 버튼 클릭 시 펼친 단계가 바뀐다, 남은 단계에 버튼 없음; (4) Collapsible ghost 트리거 `padding-left: 0px`, disabled 트리거 클릭해도 `aria-expanded="false"`; (5) Prose `word-break: keep-all`, 긴 URL 문단 `scrollWidth <= clientWidth`; (6) `max-h-96` Table 영역 `scrollHeight > clientHeight` · `overflow-y: auto` · `tabindex="0"`; (7) `text-4xl` font-size 48px, `font-semibold` font-weight 600, `font-mono` font-family가 `"JetBrains Mono"`로 시작; (8) `/surface` — `rounded-md` 요소(Input) `border-radius: 2px`, Card · Badge · Chip `4px`, 재선언 안 한 `rounded-lg` Box는 16px, `rounded-full` Box는 재선언 전과 같은 값, Card · Input 테두리 색 = `oklch(87% 0 0)`의 sRGB, Card `border-top-width: 1px`
- [ ] **Step 3: 실행** — Run: `pnpm -r build` → `pnpm --filter verify-next exec playwright test e2e/r28.spec.ts e2e/components.spec.ts e2e/verify.spec.ts`. Expected: PASS(기존 두 spec도). `docs/assets` 변경 없음
- [ ] **Step 4: 사용자 확인(decisions-r28 17, 확인 필요 항목)** — `pnpm --filter verify-next dev`를 따로 띄우고(PID를 로그 옆 파일에 적는다) `/components`의 Stepper · Callout · Collapsible `secondary`를 라이트 · 다크로 사용자에게 보여 준다. Stepper 모양을 받아들이는지 묻고 답을 구현 노트에 적는다. 바꾸라고 하면 계약은 그대로 두고 내부 클래스만 고친다. 끝나면 띄운 PID만 끈다
- [ ] **Step 5: 커밋** — `feat: verify-next R28 화면 · 재선언 라우트`

### Task 12: verify-expo 화면 · jest

**Files:**
- Modify: `apps/verify-expo/App.tsx`, `apps/verify-expo/tests/ds.test.tsx`

- [ ] **Step 1: 화면 · 테스트** — App.tsx에 Link · Callout(둘) · Stepper(`useState`) · `Text size="4xl"` · `Text className="font-semibold"` · `tone` 넷(`brand` · `success` · `warning` · `info`)을 더한다. jest(`describe("R28")`): 새 tone 네 개의 `color`, `text-4xl` `fontSize` 48, `font-semibold` `fontWeight` `600`(숫자), Badge · Chip `borderRadius` 20, smoke가 App을 렌더한다. 앞 태스크가 이미 단언한 것은 반복하지 않는다
- [ ] **Step 2: 실행** — Run: `pnpm -r build` → `pnpm --filter verify-expo test`. Expected: PASS
- [ ] **Step 3: 커밋** — `feat: verify-expo R28 화면`

### Task 13: README 소비 규칙

**Files:**
- Modify: `packages/web/README.md`, `packages/native/README.md`(`### 앱이 바꿀 수 있는 것` · `### 바꾸지 않는 것` · `### 어휘 위치`, native는 `### RN 에서만 지켜야 하는 것`)

- [ ] **Step 1: 다시 쓰기(decisions-r28 25 목록 전부)** — 앱마다 갈리는 축(색: 메인 색 · 표면 관계, 모서리, 간격 리듬, 화면 구조); 재선언 변수 세 묶음(메인 색 다섯 `--bg-brand` · `--bg-brand-hover` · `--fg-on-brand` · `--fg-brand` · `--bg-brand-subtle`, 표면 관계 여섯 `--bg-canvas` · `--bg-surface` · `--bg-surface-muted` · `--bg-surface-hover` · `--border-default` · `--border-surface`, 모서리 넷 `--radius-sm` · `--radius-md` · `--radius-lg` · `--radius-xl`)과 "나머지 semantic 색도 재선언 대상이다(C-5b)" 한 줄; 모서리는 `:root` 한 블록; 표면 짝 맞추기; 폰트 로딩 의무(Pretendard 400 · 600 · 700, `font-mono`를 쓰면 JetBrains Mono — 웹은 로딩 방법과 `document.fonts`로 확인하는 법, native는 등록 이름 `Pretendard` · `JetBrainsMono`와 Task 1 F-32의 Expo 키 바꾸기); 바꾸지 않는 것(컴포넌트 소스 · 치수 · 폰트 패밀리 · `--radius-full` · `@theme` 확장 · 스케일 밖 임의값); 0.6.0 안내(Collapsible `-mx-3` 보정 제거, Callout의 뜻은 글로, 웹 Link는 문서 이동이고 문단 속 링크는 Prose `a`, `Tone` · `TypographyStep` 전수 맵에 새 키, `font-medium` 없음)
- [ ] **Step 2: 다듬기** — `korean-humanizer` 스킬로 두 README의 바뀐 절을 한 번 다듬는다(변수 이름 · 명령은 그대로)
- [ ] **Step 3: 커밋** — `docs: README 소비 규칙 R28`

### Task 14: 구현 기록 · `0.6.0` 준비

**Files:**
- Modify: `docs/implementation-notes.md`, `CLAUDE.md`, `docs/plan.md`(§4.10 값이 Task 2에서 바뀌었으면), 세 `package.json`(스크립트가 바꾼다)

- [ ] **Step 1: 기록** — 구현 노트: 기준일 · 진행 줄에 R28, 완료 표에 한 줄, **N-20** 절(태스크별 요약, 게이트 결과, Stepper 확인 결과, 테스트 수), 구현 중 확인한 사실은 F-33부터, §4 "다음"에 design-flow 쪽 알림(시안 축 "brand 색 네 변수" → 다섯, my-agent-setup은 레포 밖이라 0.6.0 뒤 그 세션에 알린다 — decisions-r28 25). `CLAUDE.md`: 문서 목록에 decisions-r28, 현재 기준 문장(R28), "현재 코드 상태"의 컴포넌트 수(웹 24 · native 14)와 테스트 수, C-5c 열림. CLAUDE.md는 `writing-for-agents` 스킬을 읽고 고친다
- [ ] **Step 2: 버전과 전체 확인** — Run: `pnpm version:set 0.6.0` → `pnpm -r build` → `pnpm -r test` → `git checkout -- docs/assets` → `pnpm verify:pack`. Expected: 전부 통과, 세 패키지 `0.6.0`. AC-23 스크린샷은 Card 테두리 1px로 달라질 수 있으나(decisions-r28 2) RN과 짝을 맞춰 다시 찍기 전까지 되돌린다(F-25 · 구현 노트 0.4.0 메모)
- [ ] **Step 3: 커밋** — `chore: 0.6.0 준비 · R28 구현 기록`

### Task 15: publish (사용자)

에이전트는 하지 않는다. 사용자가 자기 터미널에서 `npm whoami` → 필요하면 `npm login` → `pnpm -r publish --access public`(패키지마다 브라우저 2FA, F-17 · F-29). publish 뒤 에이전트가 구현 노트에 `0.6.0` publish 날짜를 적는 docs 커밋을 하고, design-flow 쪽에 Task 14의 알림을 전한다.

### R29 — 웹 빼기 · RN 피드백 반영 (`0.7.0`)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 웹 패키지와 웹 검증 앱을 레포에서 빼고, 첫 RN 소비 앱(spendback) 피드백 7건(밀도 통로 C-5d · 앱 색 토큰 · 진한 상태 채움 · 간격 `9` · `10` · Divider · Icon `soft` · 아이콘 통로 · Text `numberOfLines` · Android 강조색 안내)을 반영해 tokens + native `0.7.0`으로 낸다.

**Architecture:** 웹 빼기가 먼저다 — 태그 → 삭제 · 배포 스크립트 → tokens 웹 계약 정리 → 전체 테스트 통과. 그 위에 토큰 추가(DTCG 소스 → 빌드가 토큰 CSS · native 래퍼 · JS 객체 · `twMergeConfig`를 낸다), RN 착수 게이트(native 구현 앞), native 컴포넌트, 화면 · 테스트, 문서 순이다. 계약은 `packages/tokens/src/contracts.ts` 한 곳이고 이제 native만 구현한다.

**Tech Stack:** pnpm 10.28.1 workspace, TypeScript, Tailwind 4.3.3, tailwind-merge 3, NativeWind 5.0.0-preview.4 · react-native-css 3.0.7, lucide-react-native 1.41.0, Vitest, jest-expo + RNTL 14(Expo SDK 57).

**Spec:** [decisions-r29.md](decisions-r29.md)(승인된 R29 설계, 상태 요약 1 ~ 22와 1 ~ 12절). 스펙 [design-system-spec.md](design-system-spec.md)는 Task 24가 R29로 고친다. 끝남 기준 원본은 [2026-11-29-r29-done.md](works/repo/r29/2026-11-29-r29-done.md)다.

**설계와 갈린 순서 하나:** decisions-r29 12절은 "착수 게이트 → 토큰 추가" 순이지만 게이트 (4)가 새 키 `9` · `10` · `bg-warning`을 재므로 토큰 추가(Task 18)를 게이트(Task 19) 앞에 둔다. R28도 같은 순서였다. 게이트는 여전히 native 컴포넌트 태스크(20 · 21)보다 앞이다.

#### Global Constraints

- Node 22(`node -v`가 `v22.*`)
- 이 워크트리(`C:\Users\xxx99\orca\workspaces\design-system\r29`, 브랜치 `eeennsu/r29`)에서 진행한다. 커밋 직전에 `git branch --show-current`가 `eeennsu/r29`인지 본다. 태스크마다 커밋 하나, 제목은 50자 안쪽 명사형(`feat:` · `fix:` · `refactor:` · `chore:` · `docs:`), 끝에 `Co-Authored-By` 줄
- 닫힌 결정(R21 ~ R28)과 R25 보류(Progress 등 데이터 값 `number` prop)를 열지 않는다. 다시 연 것은 decisions-r29가 적은 셋(웹 패키지, 간격 · 타이포 앱 단위 불변, 진한 상태 채움)뿐이다. `Variant` 4개 · `Tone` 7개 · `IconName` 28개는 그대로다
- 컴포넌트 클래스는 정적 문자열 리터럴이다(C-4 (2), `packages/native/tests/dist.test.ts`가 템플릿 리터럴을 잡는다). 맵은 `Record<…, string>` 객체로 둔다
- 생성물(`packages/*/themes/*.css`, `packages/tokens/src/generated`, `packages/tokens/src/brands`)과 `dist`는 추적하되 손으로 고치지 않는다 — `pnpm -r build`가 덮는다
- 새 의존성을 더하지 않는다. 예외 하나: `apps/verify-expo`가 `lucide-react-native` `1.41.0`(native와 같은 정확한 버전)을 `dependencies`에 더한다(Task 21, 실제 소비 앱처럼 아이콘 통로를 쓰기 위해)
- `packages/native`의 `react` · `react-native` devDependency는 verify-expo와 정확히 같은 버전이다(N-11). 이 라운드에서 바꾸지 않는다
- 한 컴포넌트 = 계약 키 하나 · `FC<Props>` 하나, `ref` · `as` · `render` · `style` 없음
- `docs/assets/`의 웹 스크린샷(`ac23-web-*.png` 등)은 스펙 · 게이트 기록이 가리키므로 지우지 않는다. Task 16 삭제 전에 `pnpm -r test`를 돌리면 verify-next가 `ac23-web-*.png`를 덮어쓰니 `git checkout -- docs/assets`로 되돌린다(F-25)
- 웹이 "있었다"는 기록(스펙 R28까지의 개정 요약, decisions-r21 ~ r28, 구현 노트 N-1 ~ N-20 · F-1 ~ F-39, plan.md §1 ~ §6의 R28까지)은 고치지 않는다. 사실이 바뀐 문장만 고친다
- 외부 사실(npm 상태, 패키지 버전)은 출처(명령 · URL)와 확인일을 달아 구현 노트에 적는다
- 밖으로 나가는 일(태그 push, publish, `npm deprecate`, 이슈 생성)은 Task 26에서만, 사용자 확인 뒤에 한다

#### Review Focus

- **재선언하지 않은 앱의 모양이 그대로다**(실패 조건 3): 토큰 추가와 C-5d가 기본값을 건드리면 안 된다. Task 22가 앱 CSS 기준으로 `p-4` 16 · Button `md` 가로 16 · 세로 8 · `text-md` 16 / 24 · Card `p-6` 24를 대조군으로 본다
- **웹을 뺀 뒤 native 산출물이 0.6.0과 같다**(실패 조건 2): Task 17 Step 6이 `git diff 6ec2131 -- packages/native/dist packages/native/themes`가 빈 출력인지 본다(`6ec2131`은 0.6.0 publish 기록 커밋이고 그 뒤 소스 변경이 없다)
- **빌드가 `packages/web`을 다시 만들지 않는다**: 웹 래퍼 생성 코드를 남기면 삭제한 폴더가 빌드마다 되살아난다. Task 16이 `buildOutputs` 경로에 `web/`이 없음을 단언하고 빌드 뒤 `packages/web`이 없는지 본다
- **Icon에 `name` · `svg`를 함께 주거나 둘 다 빼는 호출**: 타입이 막아야 한다. Task 21이 `@ts-expect-error` 두 줄로 본다
- **`soft` 원이 세로 부모에서 가로로 늘어나지 않는다**: RN `View`는 세로 부모에서 폭이 늘어나므로 원은 고정 `size-*`로 그린다. Task 21이 `Box` 안 `soft` Icon의 `width` · `height`가 같은지 본다

#### 공통 — 고칠 파일과 확인 명령

native 컴포넌트 태스크(20 · 21)는 계약(`contracts.ts`) · `nativeComponents` · 구현 · `packages/native/src/index.ts` export · `components` 맵 · 타입 테스트(`packages/native/tests/contracts.test-d.tsx`) · 동작 테스트(`apps/verify-expo/tests/ds.test.tsx`, jest)를 한 태스크에 함께 넣는다.

확인 명령(레포 루트): `pnpm -r build` → `pnpm --filter @eeennsu/tokens test` · `pnpm --filter @eeennsu/native test` · `pnpm --filter verify-expo test`(태스크가 고친 패키지만). verify-expo의 `test`는 `tsc --noEmit && jest`다.

### Task 16: 웹 태그와 웹 패키지 · 검증 앱 삭제

**Files:**
- Delete: `packages/web/`, `apps/verify-next/`, `apps/verify-vite/`
- Modify: `scripts/verify-pack.mjs`, `scripts/version-set.mjs`, `.github/workflows/ci.yml`, `pnpm-lock.yaml`(`pnpm install`이 고친다)
- Modify: `packages/tokens/scripts/build-outputs.ts`(`webWrapperCss`와 그 출력 줄), `packages/tokens/scripts/build.ts`(머리 주석의 출력 목록)
- Test: `packages/tokens/tests/build-output.test.ts`

**Interfaces:**
- Produces: `buildOutputs()` 출력 7개 — 브랜드마다 `tokens/themes/<b>.css` · `native/themes/<b>.css` · `tokens/src/brands/<b>.ts`, 공통 `tokens/src/generated/values.ts`. 로컬 태그 `web-final-0.6.0`(push는 Task 26)

- [ ] **Step 1: 태그 달기**

삭제 전 HEAD가 0.6.0 publish 소스와 같은지 본다: `git diff 6ec2131 HEAD --stat -- packages apps scripts`가 빈 출력이어야 한다(그 뒤 커밋은 docs뿐이다). 빈 출력이면 `git tag web-final-0.6.0`. 비어 있지 않으면 멈추고 보고한다.

- [ ] **Step 2: 실패하는 테스트로 바꾸기**

`build-output.test.ts`:
- "산출물 목록"의 기대값을 위 7개 경로(브랜드 순서 base → bakery, 각 브랜드 안 순서는 tokens CSS · native CSS · brands TS)로 바꾸고 이름을 "브랜드당 3개 + 공통 1개 = 7개다"로. 같은 `it`에 `expect(outputs.some((o) => o.path.startsWith("web/"))).toBe(false)`
- "래퍼 4개도 커밋된 파일과 같다" → "래퍼 2개도 …"
- `AC-3` describe에서 "web 래퍼: …" `it`을 지우고, "브랜드마다 자기 토큰 파일을 가리킨다"에서 web 줄을 지운다
- `--font-sans` 테스트의 `expect(output("web/themes/base.css")).not.toContain("--font-sans")` 줄과 "토큰 CSS 와 web 래퍼는 무변경이다" `it`의 web 줄을 지우고 이름을 "토큰 CSS 는 무변경이다 — 배수는 native 래퍼에만 있다"로
- 파일 머리 주석의 "래퍼 2종"을 "native 래퍼"로

- [ ] **Step 3: 실패 확인**

Run: `pnpm --filter @eeennsu/tokens test`
Expected: FAIL — 산출물 목록이 9개라 어긋난다

- [ ] **Step 4: 빌드 코드와 삭제**

- `build-outputs.ts`: `webWrapperCss` 함수와 `outputs.push({ path: \`web/themes/${brand}.css\`, … })` 줄을 지운다. `build.ts` 머리 주석에서 `packages/web/themes/<brand>.css` 줄을 지운다
- `git rm -r packages/web apps/verify-next apps/verify-vite`. 지운 뒤 남은 빈 폴더 · 무시된 산출물(`node_modules`, `.next`, `test-results`)이 있으면 그 세 경로 아래만 지운다
- `scripts/verify-pack.mjs`: 기본 대상 `["verify-expo"]`, `packages = ["tokens", "native"]`, `["web", "native"]` 반복 두 곳을 `["native"]`로. 머리 주석의 기본값과 "web 타르볼" 예시는 native 기준으로 고친다. 레지스트리 검사 정규식 `!/@eeennsu\/(tokens|web|native)@\d/`는 그대로 둔다 — `@eeennsu/web`이 다시 설치되어도 실패로 잡는다
- `scripts/version-set.mjs`: `PACKAGES = ["tokens", "native"]`, 주석 "세 패키지" → "두 패키지"
- `.github/workflows/ci.yml`: Playwright 브라우저 설치 단계와 그 위 주석 두 줄을 지우고, 빌드 순서 주석을 "tokens -> native -> apps"로
- `pnpm install`(lockfile에서 지운 세 importer가 빠진다). `git diff --stat pnpm-lock.yaml`이 삭제 위주인지 보고, 남은 importer의 버전이 바뀐 줄이 있으면 멈추고 보고한다

- [ ] **Step 5: 통과 확인**

Run: `pnpm -r build` → `pnpm -r test` → `pnpm verify:pack`
Expected: 전부 PASS. `verify:pack` 끝에 "verify:pack 통과", 타르볼은 tokens · native 둘. 그 뒤 `git status --short packages/web`이 빈 출력(빌드가 폴더를 되살리지 않았다)

- [ ] **Step 6: 커밋**

```bash
# 지운 세 경로는 Step 4 의 git rm 이 이미 스테이징했다. git add 에 넣으면 pathspec 에러로 전체가 실패한다
git add -A scripts .github pnpm-lock.yaml packages/tokens
git status --short   # D packages/web/… 와 위 변경이 함께 스테이징됐는지 본다
git commit -m "refactor: 웹 패키지 · 웹 검증 앱 삭제"
```

### Task 17: tokens에서 웹 계약 덜어 내기

**Files:**
- Modify: `packages/tokens/src/contracts.ts`, `packages/tokens/package.json`(`description`)
- Delete: `packages/tokens/src/tokens/component/code-block.json` · `collapsible.json` · `dialog.json` · `drawer.json` · `table.json` · `tabs.json` · `tooltip.json`
- Modify(주석만): `packages/native/src/cn.ts`(6행), `packages/native/src/icon.tsx`(39행), `packages/native/tsconfig.json`(9행), `apps/verify-expo/App.tsx`(39행), `apps/verify-expo/global.css`(6행), `apps/verify-expo/tests/ds.test.tsx`(38행)
- Test: `packages/native/tests/contracts.test-d.tsx`, `packages/tokens/tests/token-source.test.ts`, `packages/tokens/tests/build-output.test.ts`

**Interfaces:**
- Produces: `Platform = "native"`. `Contracts<P extends Platform>`는 모양을 유지하고(`Contracts<"native">["Button"]` 호출부 그대로) 키는 native 14개뿐이다. `StepItem<P extends Platform>`도 매개변수를 유지한다. 지우는 export: `webComponents`, `WebKey`, `TabItem`, `TableColumn`, `TableRow`. 남는 export: `NativeKey`, `nativeComponents`, 그 밖 기존 타입 전부. `component` JS 객체에서 `dialog` · `drawer` · `tooltip` · `table` · `codeBlock` · `tabs` · `collapsible` 키가 빠진다

- [ ] **Step 1: 실패하는 테스트로 바꾸기**

- `contracts.test-d.tsx`: "Chip 은 누름 갈래만 웹과 다르고 …" `it`은 `Contracts<"web">` 줄 둘만 지우고 native Chip의 `onPress` 있음 · `onClick` 없음 두 줄은 남긴다(이름은 "Chip 은 onPress 갈래다"). "추가한 4개는 웹과 prop 이 같다" `it`과 "웹 Button 은 반대다", "누름 말고는 웹과 prop 이름이 같다"를 지운다. 대신 `it("웹 계약이 없다 (R29)")` — `expectTypeOf<Platform>().toEqualTypeOf<"native">()`, `expectTypeOf<keyof Contracts<"native">>().toEqualTypeOf<NativeKey>()`(웹 전용 키가 남아 있으면 깨진다), 그리고 `// @ts-expect-error webComponents 는 R29 에 지웠다` 뒤 `import("@eeennsu/tokens").then((m) => m.webComponents)`. "전역 축과 제어 API" describe의 `it("variant · tone · size 가 웹과 같은 전역 집합이다")` 이름에서 "웹과 같은"을 뺀다. 파일 머리 주석의 "웹 구현과 같은 계약 맵"을 "tokens 계약 맵"으로
- `token-source.test.ts` "component 계층 인벤토리": 기대 키에서 일곱 개를 빼 `["badge","button","callout","card","chip","icon","input","stepper","text","textarea"]`, 이름을 "native 가 쓰는 10개다 (R29 에 웹 전용 7개 삭제)"로
- `build-output.test.ts` "나머지 컴포넌트": `component.dialog` ~ `component.collapsible` 일곱 줄을 지우고 `expect(Object.keys(component).sort()).toEqual(["badge","button","callout","card","chip","icon","input","stepper","textarea"])` — JS `component` 객체는 `text`를 따로 내므로(`build-outputs.ts` `componentRecipes`) JSON 인벤토리와 달리 9개다

- [ ] **Step 2: 실패 확인**

Run: `pnpm -r build` → `pnpm --filter @eeennsu/tokens test` · `pnpm --filter @eeennsu/native test`
Expected: FAIL — 인벤토리 17개, `Platform`이 `"web" | "native"`

- [ ] **Step 3: 계약 정리**

`contracts.ts`:
- `Platform = "native"`. JSDoc은 "구현 플랫폼. R29 에 웹을 뺐다. 매개변수는 호출부(`Contracts<"native">`)를 지키려고 남긴다"
- `P extends "web" ? A : B` 네 곳을 B로 편다: `Press`는 `{ onPress?: () => void }`(이름 `Press` 그대로, 매개변수 없이), `StepItem`의 `content?: ElementChildren`, `Link`의 `& { onPress: () => void }`, `Callout`의 `children: ElementChildren`
- 지운다: `ButtonGroup` · `Tooltip` · `Dialog` · `Drawer` · `Form` · `Table` · `CodeBlock` · `Prose` · `Tabs` · `Collapsible` 키, `TabItem` · `TableColumn` · `TableRow`, `webComponents`, `WebKey`. 쓰이지 않게 된 `ReactNode` import도
- `Contracts` JSDoc의 "웹·RN 구현이 이 맵을 그대로 만족해야 한다(C-17, AC-21)"를 "native 구현이 이 맵을 그대로 만족해야 한다(AC-21). 웹 · native 동등성(C-17)은 R29 에 폐기했다"로. `Press` · `Chip` · `Icon` · `Link` · `IconName`(48 ~ 54행 "웹·RN lucide 버전 … 양쪽 맵 3곳") JSDoc에서 웹 갈래를 설명하는 문장은 사실만 남긴다(`IconName`은 "추가는 tokens + native 맵 2곳")
- `nativeComponents` JSDoc의 "오버레이 · Form · ButtonGroup 은 v2"는 그대로 둔다

`package.json` `description`: "디자인 시스템 토큰 · 컴포넌트 계약 타입 (React Native)".

- [ ] **Step 4: 컴포넌트 토큰 JSON 삭제와 주석**

일곱 JSON을 `git rm`한다(native `src`가 `component.icon` · `component.textarea`만 읽는 것을 확인했다 — `grep -rn "component\." packages/native/src apps/verify-expo`로 다시 본다). 주석: `cn.ts`는 "웹과 같은 설정 객체" → "tokens 의 `twMergeConfig` 를 그대로 쓴다"; `icon.tsx`는 "웹(`@eeennsu/web`)의 맵과 같은 28개이며" → "tokens 의 `IconName` 28개이며"; `tsconfig.json`은 "tokens 는 NodeNext 다"; verify-expo 세 곳은 "`apps/verify-next`(R29 에 삭제, 태그 `web-final-0.6.0`)" 꼴로 사실만 바꾼다.

- [ ] **Step 5: 통과 확인**

Run: `pnpm -r build` → `pnpm -r test`
Expected: 전부 PASS

- [ ] **Step 6: native 산출물이 0.6.0과 같은지 확인**

Run: `git diff 6ec2131 --stat -- packages/native/dist packages/native/themes packages/tokens/themes`
Expected: 바뀐 파일이 `packages/native/dist/cn.*` · `icon.*`뿐이다(Step 4의 주석 — tsc가 JSDoc을 dist에 남긴다). 두 파일의 `git diff 6ec2131 -- <파일>`을 열어 바뀐 줄이 모두 주석 줄인지 본다. themes CSS나 다른 dist 파일이 바뀌었거나 주석 밖 줄이 바뀌었으면 멈추고 보고한다

- [ ] **Step 7: 커밋**

```bash
git add -A packages/tokens packages/native apps/verify-expo
git commit -m "refactor: tokens 웹 계약 · 웹 전용 토큰 삭제"
```

### Task 18: 진한 상태 채움과 간격 키 9 · 10

**Files:**
- Modify: `packages/tokens/src/tokens/semantic/base.json` · `bakery.json`(light · dark 각각), `packages/tokens/src/tokens/primitive/spacing.json`
- Test: `packages/tokens/tests/contrast.test.ts` · `tw-merge.test.ts` · `probe.test.ts` · `build-output.test.ts`

**Interfaces:**
- Produces: `:root` 변수 `--bg-success` · `--bg-warning` · `--bg-info`; 클래스 `bg-success` · `bg-warning` · `bg-info`; JS `colors.<scheme>.bg.success` 등; `--spacing-9: 36px` · `--spacing-10: 40px`, 클래스 `size-9` · `size-10` · `p-9` · `gap-10` 등; `twMergeConfig.spacing`에 `"9"` · `"10"`(0 포함 19키), `twMergeConfig.color` semantic 29개 + 정적 3개

- [ ] **Step 1: 실패하는 테스트 쓰기**

- `contrast.test.ts` `nonTextPairs`에 `(["success", "warning", "info"] as const).flatMap(...)`으로 `bg.<t> / bg.canvas` · `bg.<t> / bg.surface` 여섯 쌍(이름에 "(R29 상태 채움 — 막대 · 점 · 게이지)"), `bg.danger / bg.canvas` · `bg.danger / bg.surface` 두 쌍도 새로 넣는다(토큰은 이미 있지만 같은 용도라 같이 본다). `it` 이름을 "포커스 표시 · 고른 칩 · 상태 채움이 3:1 이상이다"로
- `tw-merge.test.ts` 색 키 기대 목록에 `"danger-subtle"` 다음 `"success"`, `"warning"`, `"info"`를 넣고 이름을 "semantic 29개 + 정적 색 3개다 (R29)"로. 새 `it("R29 간격 9 · 10 은 같은 그룹이다")` — `cn("size-9", "size-10") === "size-10"`, `cn("p-4", "p-9") === "p-9"`, `cn("bg-warning", "bg-surface") === "bg-surface"`
- `probe.test.ts` 생성 확인에 `bg-success` · `bg-warning` · `bg-info` · `size-9` · `size-10` · `p-10`. AC-6b 음성 목록에 `9` · `10` 키가 있으면 `mt-5`처럼 여전히 없는 키로 바꾼다
- `26` 세 곳 → `29`(이름도): `build-output.test.ts`의 다크 선언 개수(`toHaveLength(26)`, "T-N0 native 래퍼 다크" describe)와 "inline 은 색 26개뿐이다" `it`, `token-source.test.ts`의 "semantic 색은 그룹 3개 · 26개다" `it`

- [ ] **Step 2: 실패 확인**

Run: `pnpm --filter @eeennsu/tokens test`
Expected: FAIL — `s.bg.success` undefined, `size-9` 미생성

- [ ] **Step 3: 값 넣기**

`spacing.json`: `"8"` 다음에 `"9": "36px"`, `"10": "40px"`(키는 숫자 순).
semantic(두 브랜드 같은 값, 각 파일의 bg 그룹 끝 `danger-subtle` 다음):

| 키 | light | dark |
| --- | --- | --- |
| `bg.success` | `{primitive.color.green.700}` | `{primitive.color.green.600}` |
| `bg.warning` | `{primitive.color.orange.600}` | `{primitive.color.orange.600}` |
| `bg.info` | `{primitive.color.sky.600}` | `{primitive.color.sky.600}` |

출발값의 canvas · surface 중 낮은 쪽 대비(2026-11-29 계산): base 라이트 4.49 · 3.26 · 3.65, base 다크 5.51 · 4.94 · 4.41, bakery 라이트 4.77 · 3.46 · 3.87, bakery 다크 5.52 · 4.94 · 4.42. 글자 짝(`fg.on-*`)은 더하지 않는다(decisions-r29 7).

- [ ] **Step 4: 통과 확인**

Run: `pnpm -r build` → `pnpm --filter @eeennsu/tokens test` · `pnpm --filter @eeennsu/native test` · `pnpm --filter verify-expo test`
Expected: 전부 PASS. 대비가 3:1 아래인 쌍이 있으면 그 값만 같은 램프에서 한 단계 옮기고(라이트는 진하게, 다크는 밝게) 위 표를 고친다

- [ ] **Step 5: 커밋**

```bash
git add packages/tokens packages/native/themes packages/native/dist
git commit -m "feat: 상태 채움 bg 셋 · 간격 키 9 · 10"
```

### Task 19: R29 RN 착수 게이트 4항목

native 컴포넌트 태스크(20 · 21)보다 먼저 끝낸다(decisions-r29 11절).

**Files:**
- Test: `apps/verify-expo/tests/gate.test.tsx`(끝에 `describe("R29 게이트 …")` 넷)
- Modify: `docs/gate-c19.md`(끝에 `## R29 착수 게이트 (날짜)` 절)

**Interfaces:**
- Consumes: 기존 헬퍼 `styleOf(className, { extraCss, scheme })` · `textStyleOf(className)`(같은 파일), `compileGlobalCss(extraCss)` · `registerCSS` · `setColorScheme`, `@eeennsu/native`의 `Button` · `Card`, Task 18의 `--spacing-9` · `--spacing-10` · `bg-warning`
- Produces: 게이트 결과 — Task 22 · 23 · 24가 C-5d 블록(`@theme`인지 `:root`도 되는지)과 앱 색 병합 문구를 이 결과로 쓴다

- [ ] **Step 1: 게이트 테스트 넷 쓰기**

`textStyleOf`는 `extraCss`를 받지 않으므로 `textStyleOf(className, extraCss = "")`로 넓혀 기존 호출을 그대로 둔다(`@source inline` 뒤에 `extraCss`를 붙인다). DS 컴포넌트를 쓰는 항목은 `registerCSS(await compileGlobalCss(extra))` 뒤 `render`하고 `screen.getByText` · `screen.toJSON()`으로 읽는다.

1. 밀도: `D = "@theme { --spacing-4: 14px; --text-md: 15px; }"`
   - `styleOf("p-4", { extraCss: D + '\n@source inline("p-4");' })` → `padding: 14`(dist 리터럴에 기대지 않게 `@source inline`을 붙인다. 대조군도 같다); `textStyleOf("text-md", D)` → `fontSize: 15`
   - `<Button label="확인" />`(md, `px-4 py-2`) 루트 style 문자열이 `/"padding(Horizontal|Inline|Left)":14/`, 라벨 `getByText("확인")`의 `fontSize` 15
   - 같은 값을 `:root { --spacing-4: 14px; --text-md: 15px; }`로 줬을 때 `p-4` · `text-md`를 잰다. 통과 여부를 모르는 항목이라 기대값 14 · 15로 쓰고, 실패하면 관측값으로 바꿔 `// 관측값: :root 블록은 밀도에 닿지 않는다 — 계약은 @theme` 주석을 단다
   - 대조군: 재선언 없이 `p-4` 16, `text-md` 16
2. 줄 높이: `textStyleOf("text-md", D)` → `lineHeight: 22.5`(15 × 1.5)
3. 앱 색 토큰: `C`는 아래 CSS다(decisions-r29 6절의 spendback 방식)
   ```css
   :root { --chart-2: #eb6834; }
   @media (prefers-color-scheme: dark) { :root { --chart-2: #d95926; } }
   @theme { --color-chart-2: var(--chart-2); }
   @source inline("bg-chart-2 text-chart-2");
   ```
   - `styleOf("bg-chart-2", { extraCss: C })` → `backgroundColor: "#eb6834"`, `scheme: "dark"`면 `"#d95926"`; `textStyleOf("text-chart-2", C)` → `color: "#eb6834"`
   - DS 컴포넌트 위 앱 색 두 쌍: `<Card className="bg-chart-2">{null}</Card>`(DS 기본 `bg-surface`)와 `<Button label="확인" className="bg-chart-2" />`(primary, DS 기본 `bg-brand`)의 루트 `backgroundColor`. Tailwind는 같은 속성 유틸리티를 이름순으로 내므로(`bg-brand` < `bg-chart-2` < `bg-surface`, 의미 검토 2026-11-29 컴파일 관측) Card는 DS 색 `#fff`, Button은 앱 색 `#eb6834`가 예상이다. 예상값으로 쓰고, 어긋나면 관측값으로 바꾼다. 두 단언 위에 `// 관측값: 승패는 클래스 이름 순서에 달렸다 — 계약 밖(decisions-r29 11)` 주석. 어느 쪽이든 `cn("bg-surface", "bg-chart-2")`가 둘 다 남기는지 같은 `test`에서 `expect(cn("bg-surface", "bg-chart-2")).toBe("bg-surface bg-chart-2")`로 고정한다(`cn`은 `@eeennsu/native` export)
4. 새 키: `styleOf("size-9 p-10", { extraCss: '@source inline("size-9 p-10");' })` → `width: 36, height: 36, padding: 40`; `styleOf("size-10", …)` → 40; `styleOf("bg-warning", { extraCss: '@source inline("bg-warning");' })`의 `backgroundColor`가 `undefined`가 아니고 `colors.light.bg.warning`(`@eeennsu/tokens/brands/base`)의 jest 환산값과 같다 — 환산값은 실행으로 확정해 상수로 두고 주석에 `orange-600`

- [ ] **Step 2: 실행**

Run: `pnpm -r build` → `pnpm --filter verify-expo test`
Expected: (1)의 `@theme` · (2) · (3)의 클래스 생성 · (4)는 통과가 목표다. 기대값을 모른다고 적은 두 곳(`:root` 밀도, DS 컴포넌트 위 앱 색 두 쌍)만 관측값으로 바꿀 수 있다. 그 밖이 실패하면 테스트를 고치지 말고 측정값을 기록한다

- [ ] **Step 3: 실패 처리**

- (1)의 `@theme` 밀도가 닿지 않거나 (3)에서 `bg-chart-2`가 생성되지 않으면 **멈추고 사용자에게 가져간다**(C-5d · 앱 색 토큰은 사용자 결정 Q2 · Q6 · Q7). native 태스크를 시작하지 않는다
- (2) 실패: native 래퍼가 낼 우회 선언이 있으면(T-N0 방식) `nativeWrapperCss`에 넣고 Step 2를 다시 돌린다. 없으면 `gate-c19.md`에 알려진 동작 문장을 적고 멈춰서 보고한다
- (4) 실패: `spacing.json` · semantic 값을 다시 보고, 생성 문제면 멈추고 보고한다

- [ ] **Step 4: 기록**

`docs/gate-c19.md` 끝에 R29 절: 항목별 통과/실패와 측정값, `:root` 밀도 관측, Card · Button 위 앱 색 관측(이름순 규칙인지), 우회 여부, 버전(nativewind 5.0.0-preview.4 · react-native-css 3.0.7 · Expo SDK 57). 기기 확인은 하지 않았다고 적는다.

- [ ] **Step 5: 커밋**

```bash
git add apps/verify-expo/tests/gate.test.tsx docs/gate-c19.md
git commit -m "feat: R29 RN 착수 게이트 4항목"
```

### Task 20: native Divider와 Text `numberOfLines`

Task 19가 끝난 뒤.

**Files:**
- Modify: `packages/tokens/src/contracts.ts`(`Divider` 키, `Text`에 `numberOfLines`, `nativeComponents` 끝에 `"Divider"`, JSDoc "RN 구현 14개" → 15개)
- Create: `packages/native/src/divider.tsx`
- Modify: `packages/native/src/text.tsx`, `packages/native/src/index.ts`
- Test: `packages/native/tests/contracts.test-d.tsx`, `apps/verify-expo/tests/ds.test.tsx`

**Interfaces:**
- Produces:
  ```ts
  /** 가로 구분선(R29). 1px `border.default` 선이고 꾸밈이라 보조 기술에서 숨긴다. */
  Divider: { className?: string };
  Text: { …기존; numberOfLines?: number };
  ```
  `export { Divider }`, `components.Divider`

- [ ] **Step 1: 실패하는 테스트**

타입: "C-17 맵 동등성"의 키 유니온에 `"Divider"`; AC-15 `NumberPropNames` 기대를 `never`에서 `"numberOfLines"`로 바꾸고 이름을 "number 타입 prop 은 Text numberOfLines 하나뿐이다(C-14 R29 예외)"로; `assertType(<Text numberOfLines={1}>x</Text>)`, `// @ts-expect-error Divider 는 children 을 받지 않는다` `assertType(<Divider>{<Text>x</Text>}</Divider>)`.
jest(`describe("R29 Divider · numberOfLines")`): (1) `<Divider />` 루트 style에 `borderBottomWidth: 1`과 border.default 라이트 환산값(react-native-css가 `borderBottomColor`로 내는지 `borderColor`로 내는지 실행으로 보고 그 키로 단언, F-36), 루트 props `accessibilityElementsHidden: true` · `importantForAccessibility: "no-hide-descendants"`; (2) `<Divider className="my-4" />`의 `marginVertical`(또는 `marginBlock`) 16; (3) `<Text numberOfLines={1}>긴 가맹점 이름</Text>`의 `getByText(…).props.numberOfLines === 1`, `numberOfLines`를 안 주면 `undefined`

- [ ] **Step 2: 실패 확인**

Run: `pnpm -r build` → `pnpm --filter @eeennsu/native test` · `pnpm --filter verify-expo test`
Expected: FAIL — `Divider` export 없음, `numberOfLines` 타입 에러

- [ ] **Step 3: 구현**

- `divider.tsx`: `react-native-css/components`의 `View`, `className={cn("self-stretch border-b border-border", className)}`(`self-stretch`는 `items-center` 세로 부모에서 폭이 0이 되지 않게 한다 — jest 단언 (1)에 `alignSelf: "stretch"`를 더한다), `accessibilityElementsHidden` · `importantForAccessibility="no-hide-descendants"`. 세로선 · 글자 낀 선 · `tone`은 없다(decisions-r29 9)
- `text.tsx`: `numberOfLines`를 RN Text에 그대로 넘긴다. JSDoc 한 줄: "줄 수라는 배치 지시라 C-14 의 예외다(R29). 데이터 값 number prop(Progress 등, R25 보류)은 이 예외가 아니다"
- `index.ts` export · `components` 맵

- [ ] **Step 4: 통과 확인** — Run: Step 2와 같다. Expected: PASS

- [ ] **Step 5: 커밋** — `feat: native Divider · Text numberOfLines`

### Task 21: Icon `soft`와 아이콘 통로

**Files:**
- Modify: `packages/tokens/src/contracts.ts`(`IconComponent` 타입, `Icon` 계약), `packages/native/src/icon.tsx`
- Modify: `apps/verify-expo/package.json`(`dependencies`에 `"lucide-react-native": "1.41.0"`), `pnpm-lock.yaml`
- Test: `packages/native/tests/contracts.test-d.tsx`, `apps/verify-expo/tests/ds.test.tsx`, `apps/verify-expo/tests/gate.test.tsx`(게이트 (3) "DS 가 쓰지 않는 클래스는 생성되지 않는다"의 음성 목록에서 `rounded-full`을 빼고 주석을 "R29 Icon soft 가 다시 쓴다"로. 대신 (3) 양성 쪽에 `expect(hasClass(css, "rounded-full")).toBe(true); // Icon soft (R29)`)

**Interfaces:**
- Produces:
  ```ts
  /** 앱이 Icon 에 직접 주는 아이콘 컴포넌트(R29). tokens 는 lucide 에 의존하지 않는다. */
  export type IconComponent = ComponentType<{ size?: number; color?: string }>;
  Icon: {
    size?: ControlSize;
    tone?: Tone;
    variant?: "plain" | "soft";
    label?: string;
    className?: string;
  } & ({ name: IconName; svg?: never } | { svg: IconComponent; name?: never });
  ```
  prop 이름은 `svg`다(Frame 의 내부 이름과 같다). 기본 `variant` 는 `"plain"`(지금 모양). Button · Callout 의 `icon?: IconName` 은 그대로다. native `index.ts`가 `export type { IconComponent, StepItem } from "@eeennsu/tokens"`로 타입을 다시 낸다

- [ ] **Step 1: 실패하는 테스트**

타입: `import Utensils from "lucide-react-native/icons/utensils"` 후 `assertType(<Icon svg={Utensils} tone="brand" variant="soft" />)`; `// @ts-expect-error name 과 svg 는 하나만` `assertType(<Icon name="home" svg={Utensils} />)`; `// @ts-expect-error 둘 중 하나는 준다` `assertType(<Icon />)`; `// @ts-expect-error variant 는 plain | soft` `assertType(<Icon name="home" variant="primary" />)`.
jest(`describe("R29 Icon soft · svg")`):
1. `<Icon name="home" variant="soft" tone="brand" />` 루트 View style이 `width: 36, height: 36` · `borderRadius: 9999` · `backgroundColor` = brand-subtle 라이트 환산값, svg `stroke`는 DS `fg.brand` 라이트 환산값(verify-expo 앱 CSS는 `--bg-brand`만 덮는다)
2. `size` 별 지름: `sm` 32 · `md` 36 · `lg` 40(`it.each`)
3. `tone` 별 채움(`it.each` 일곱): 기준값은 같은 테스트에서 `<Box className="<기대 클래스>">{null}</Box>`를 먼저 렌더해 읽는다(기존 Callout 테스트 방식). `default` · `muted` → `bg-surface-muted`, 나머지 다섯 → `bg-<tone>-subtle`. 상수로 굳히면 `softFills` 매핑이 틀려도 통과하므로 상수를 쓰지 않는다
4. `<Box><Icon name="home" variant="soft" /></Box>`에서도 Icon 루트 `width`가 숫자 36이다(jest에는 레이아웃이 없어 `width === height` 비교는 둘 다 `undefined`여도 통과하므로 숫자로 본다. 실제로 늘어나지 않는지는 에뮬레이터 확인이다)
5. `plain`(기본)은 R28과 같다: 루트 style에 `backgroundColor` · `width`가 없다
6. `<Icon svg={Utensils} tone="muted" />`: 루트 아래 svg `type`이 `"RNSVGSvgView"`, `stroke`가 `DS_FG_MUTED_LIGHT`, `width` 20; `size="lg"`면 24; `label="식비"`면 `getByRole("image", { name: "식비" })`

- [ ] **Step 2: 실패 확인**

`apps/verify-expo/package.json`에 의존성을 더하고 `pnpm install`. Run: `pnpm -r build` → `pnpm --filter @eeennsu/native test` · `pnpm --filter verify-expo test`. Expected: FAIL — `variant` · `svg` 타입 에러

- [ ] **Step 3: 구현**

- `contracts.ts`: `import type { ComponentType, … } from "react"`(의미 검토가 lucide 1.41.0 `LucideIcon`과 `icons/utensils` 타입이 이 타입에 대입되는 것을 확인했다). `Icon` JSDoc에 한 줄: "두 갈래가 `name` · `svg` 를 모두 선언해야 한다 — `keyof` 는 유니온의 공통 키만 보므로 한 갈래에만 키를 더하면 AC-11a · AC-15 순회에서 빠진다"
- `icon.tsx`: `FrameProps.svg`를 `IconComponent`로. Icon은 `svg ?? icons[name]`로 그림을 고른다(유니온이라 하나만 있다). 클래스 맵 둘과 바탕 하나:
  - `softBoxes: Record<ControlSize, string> = { sm: "size-8", md: "size-9", lg: "size-10" }` — 아이콘 16 · 20 · 24에 안쪽 여백 8씩
  - `softFills: Record<Tone, string>` — `default` · `muted`는 `"bg-surface-muted"`, 나머지 다섯은 `"bg-<tone>-subtle"`
  - `soft`면 `cn(tones[tone], "items-center justify-center rounded-full", softBoxes[size], softFills[tone], className)`, `plain`이면 지금 그대로
- JSDoc: `soft`는 지름을 `size-*`(간격 토큰)로 정하므로 C-5d 밀도 재선언을 따라 줄고, 안의 아이콘은 JS 숫자라 따라 줄지 않는다. 앱 아이콘은 `lucide-react-native/icons/<이름>` 경로로 import 한다(F-22)

- [ ] **Step 4: 통과 확인** — Run: Step 2와 같다 → `pnpm verify:pack`(verify-expo 새 의존성이 lockfile 없는 설치에서도 풀리는지, F-33). Expected: PASS

- [ ] **Step 5: 커밋**

```bash
git add packages/tokens/src/contracts.ts packages/tokens/dist packages/native apps/verify-expo pnpm-lock.yaml
git commit -m "feat: Icon soft · svg 아이콘 통로"
```

### Task 22: verify-expo 화면과 C-5d 재선언 테스트

**Files:**
- Modify: `apps/verify-expo/App.tsx`, `apps/verify-expo/tests/ds.test.tsx`

**Interfaces:**
- Consumes: Task 18 ~ 21의 토큰 · 컴포넌트, Task 19가 정한 밀도 블록(`@theme`), `compileAppCss(extraCss)`

- [ ] **Step 1: 화면** — `App.tsx`에 R29 절: `Divider` 둘(카드 안 줄 사이), `soft` Icon 일곱 tone 한 줄과 `sm` · `md` · `lg` 한 줄, `svg` 통로 아이콘 하나(`lucide-react-native/icons/utensils`, `variant="soft"`, `label="식비"`), `bg-warning` · `bg-success` · `bg-info` 채움 막대(`h-2 rounded-full`, 폭은 `w-24` 등 기존 간격 키), `numberOfLines={1}`인 긴 가맹점 이름 한 줄
- [ ] **Step 2: 테스트** — `describe("R29 C-5d 밀도 재선언")`: `D = "@theme { --spacing-4: 14px; --spacing-2: 6px; --text-md: 15px; }"`로 `compileAppCss(D)`를 등록하는 `mountWith(ui, extraCss)` 헬퍼(기존 `mount`에 `extraCss` 인자를 더해도 된다). (1) Button md(`px-4 py-2`) 루트 가로 14 · 세로 6, 라벨 `fontSize` 15 · `lineHeight` 22.5; (2) Input `lg`(`px-4 py-3`)의 가로 여백 14; (3) 대조군 — 재선언 없이 같은 Button이 가로 16 · 세로 8, 라벨 16 / 24, Card `padding` 24, `<Box className="p-4">`의 `padding` 16; (4) 기존 `test("App 이 새 조각과 함께 렌더된다")`에 R29 조각 단언 두 줄 — 긴 가맹점 이름 `getByText(…).props.numberOfLines === 1`, `svg` 통로 아이콘에 준 `label`로 `getByRole("image", { name })`(화면을 빼먹으면 깨지게 한다. 이 화면이 사용자가 `soft` 모양을 판단하는 근거다). 앞 태스크가 단언한 것은 반복하지 않는다
- [ ] **Step 3: 실행** — Run: `pnpm -r build` → `pnpm --filter verify-expo test`. Expected: PASS
- [ ] **Step 4: 커밋** — `feat: verify-expo R29 화면 · 밀도 재선언 테스트`

### Task 23: native README 소비 규칙

**Files:**
- Modify: `packages/native/README.md`

- [ ] **Step 1: 다시 쓰기(decisions-r29 10절 전부)**
  - 첫 문단: 웹 패키지와 공유한다는 문장을 "React Native 앱 공통 디자인 시스템이다. 웹 패키지 `@eeennsu/web` 은 0.6.0 이 마지막이다(R29)"로. 오버레이 · Form 이 v2라는 사실은 남긴다
  - `### 앱이 바꿀 수 있는 것`: 갈리는 축에 밀도를 더한다. 재선언 묶음에 넷째 "밀도: 간격 18키(`--spacing-1` ~ `--spacing-96`, `0` 제외)와 글자 7스텝 크기(`--text-sm` ~ `--text-4xl`)". 밀도는 Task 19가 확인한 블록(`@theme`)에 DS import **뒤에** 쓴다는 것(import 앞에 쓰면 DS 값이 이겨 조용히 무효다 — 의미 검토 2026-11-29 컴파일 관측), 줄 높이는 배수라 따라오고 `--text-*--line-height` · `--text-*--font-weight`는 계약 밖, Icon 그림 크기는 JS 숫자라 따라 줄지 않는다, 컨트롤 높이는 `py + 줄 높이 + 테두리`라 같이 준다, 바닥 권고(누름 영역 44px 아래는 앱 책임, `1` · `2`와 `12` 이상은 그대로 두기를 권한다) 예시 CSS 한 블록(decisions-r29 5절)
  - "간격 리듬" 문단의 "간격·글자 스케일은 전 앱이 공유한다"를 C-5d로 고친다
  - 부딪히는 문장 둘도 고친다: `### 바꾸지 않는 것` 첫 항목의 "내부 형태를 앱 단위로 바꾸는 통로는 없다. 바꿀 수 있는 것은 위 '표면 관계'와 '모서리'의 변수뿐이다"(밀도 재선언으로 함께 바뀌는 것을 더한다), "폰트 패밀리" 항목의 "크기·줄 높이·무게 스케일은 DS 가 갖는다"(크기는 C-5d 로 앱이 덮을 수 있다)
  - `### 바꾸지 않는 것`: "`@theme` 확장과 새 토큰" 항목을 "앱이 더하는 색 토큰"으로 다시 쓴다 — `:root` · 다크 블록 짝 + `@theme { --color-<이름>: var(--<이름>) }` 예시(decisions-r29 6절), 조건 둘(DS semantic 이름과 겹치지 않기, 스킴별 값이면 두 블록), 앱 색은 앱 자신의 요소에 쓴다. DS 컴포넌트 `className`에 준 앱 색은 Task 19 관측대로 적는다 — 예상대로면 "클래스 이름 순서에 따라 이기기도 지기도 한다(Card 에서는 지고 primary Button 에서는 이긴다). 보장하지 않는다". "간격 · 타이포 · shadow 변수는 재선언 대상이 아니다"를 "shadow 변수는 …"으로. "컴포넌트 치수" 줄에 "밀도 재선언으로 같이 주는 것 말고는"을 붙인다
  - `### RN 에서만 지켜야 하는 것`에 **Android 강조색** 항목: 재선언은 Android가 그리는 것(스위치 · 커서 · AlertDialog · 날짜 대화상자)과 첫 프레임 창 배경에 닿지 않는다, 앱이 `colors.xml`에 옮겨 적는다, 다크에서 채움 brand가 어두운 대화상자 위에서 흐리면 fg-brand 값을 따로 고른다. 위치는 이 절 하나로 정한다(`### 앱이 바꿀 수 있는 것`의 알려진 동작 11 줄에는 "Android 가 그리는 것은 아래 'Android 강조색'" 한마디만 붙인다)
  - **0.7.0 에서 달라진 것** 절(0.6.0 절 위): C-5d, 앱 색 토큰, `bg-success` · `bg-warning` · `bg-info`(도형 채움 전용, 위에 글자를 올리지 않는다), 간격 `9` · `10`, Divider, Icon `variant="soft"` · `svg`(앱 아이콘은 `lucide-react-native/icons/<이름>` 경로 import — 목록 파일 import는 아이콘 전부가 번들에 든다), Text `numberOfLines`, 0.6.0에서 없는 클래스라 조용히 무효였던 `size-9` · `p-10` · `bg-warning` 같은 것이 이제 적용된다(이미 붙여 둔 곳은 화면이 바뀐다), `@eeennsu/tokens`에서 웹 계약 export와 `component`의 웹 전용 키 일곱(`dialog` · `drawer` · `tooltip` · `table` · `codeBlock` · `tabs` · `collapsible`)이 빠졌다
  - "웹과 다르게 동작하는 것" 제목은 그대로 두고 첫 줄에 "웹 패키지(0.6.0)와 비교한 기록이다"
- [ ] **Step 2: 다듬기** — `korean-humanizer` 스킬로 바뀐 절만 한 번 다듬는다(변수 이름 · 명령 · 클래스 이름은 그대로)
- [ ] **Step 3: 커밋** — `docs: native README 소비 규칙 R29`

### Task 24: 스펙 R29 개정

**Files:**
- Modify: `docs/design-system-spec.md`

- [ ] **Step 1: 개정 요약과 이력** — 이력에 R29 한 줄, R28 요약 뒤에 `### R29 개정 요약 (2026-11-29)`: 웹을 뺀 이유(실험 결과 한 문단, 근거 decisions-r29), 패키지 2개, C-5d 신설, 앱 색 토큰(C-5b 보강), 진한 상태 채움, 간격 18키, Divider · Icon `soft` · `svg` · Text `numberOfLines`, Task 19 게이트 결과, 폐기 표시 목록. 끝 줄은 R28처럼 "번호 유지, 삭제 · 재번호 없음"
- [ ] **Step 2: Goal · 범위** — Goal 첫 문단을 decisions-r29 3절 네 줄대로 다시 쓴다(React Native 디자인 시스템, npm 패키지 2개, 재선언으로 인상을 정한다, 웹은 실험 결과로 뺐다, "Next 프로젝트 5개의 드리프트"는 더 이 레포가 푸는 문제가 아니다). Non-Goals에 "새 웹 프로젝트의 출발점"과 "밀도 프리셋"
- [ ] **Step 3: 조항 고치기** — C-5a(남는 불변은 폰트 패밀리와 component 계층), C-5d 신설(decisions-r29 5절 계약 · 블록 · 바닥), C-5b에 앱 색 토큰(6절), C-8 · AC-9에 "Icon `variant`(`plain | soft`)는 의도 축이 아니라 모양 축이라 전역 `Variant`와 별개다(R29)" — decisions-r29 15가 고른 이름이 C-8 "variant 4개 고정"과 부딪히는 것을 이 예외 문장으로 푼다, C-14에 `numberOfLines` 예외(9절), C-19에 R29 게이트, AC-6b(간격 9 · 10, `bg-success` · `bg-warning` · `bg-info`), AC-20(native 15개, Divider), AC-26(RN (f) 밀도 재선언). 알려진 동작 14(앱마다 갈리는 축에 밀도)와 39부터 새 항목: 앱 색을 DS 컴포넌트 `className`에 줬을 때(Task 19 관측), Icon 그림 크기는 밀도를 따르지 않는다, Android 강조색
- [ ] **Step 4: 폐기 표시** — 웹 조항 줄 머리에 **(R29 폐기)**: Topology의 `components`, AC-7 ~ AC-15(native에도 걸리는 문장이 있는 항목은 **(R29 폐기 — 웹 부분)**으로 두고 RN 문장을 남긴다), AC-16 ~ AC-19의 웹 부분, C-17의 웹 · native 동등성(native 맵 테스트는 남는다), 웹 전용 알려진 동작. 번호를 바꾸지 않는다. 고른 목록을 Step 1 요약의 폐기 표시 목록에 그대로 싣는다
- [ ] **Step 5: 확인** — Run: `node -e "const s=require('fs').readFileSync('docs/design-system-spec.md','utf8');for(const n of ['AC-7','AC-16','C-17','C-5d','R29 개정 요약'])if(!s.includes(n))throw n;console.log('ok')"`. Expected: `ok`. `git diff --stat docs/design-system-spec.md`에서 삭제 줄이 추가 줄보다 훨씬 적다(지우지 않고 표시한다)
- [ ] **Step 6: 커밋** — `docs: 스펙 R29 개정`

### Task 25: 구현 기록 · CLAUDE.md · `0.7.0` 준비

**Files:**
- Modify: `docs/implementation-notes.md`, `CLAUDE.md`, `packages/tokens/package.json` · `packages/native/package.json`(스크립트가 바꾼다)

- [ ] **Step 1: 기록** — 구현 노트: 기준일 · 진행 줄에 R29(웹 삭제, 태그 `web-final-0.6.0`), 완료 표 한 줄, **N-21** 절(태스크별 요약, 게이트 결과, 테스트 수 — tokens · native · verify-expo), 구현 중 확인한 사실은 F-40부터(`npm view @eeennsu/web@0.6.0 dependencies` 결과와 확인일 포함). `CLAUDE.md`는 `writing-for-agents` 스킬을 읽고 고친다: 첫 줄 · 목표 · 범위 · 하지 않는 것(decisions-r29 3절), 문서 목록에 decisions-r29와 "R29 는 §6 Task 16 ~ 26", 현재 기준 문장(R29, `0.7.0`), "현재 코드 상태"에서 `packages/web` · `apps/verify-next` · `apps/verify-vite` 줄을 지우고 native 15개 · 테스트 수, 배포 lockstep "두 패키지", Node 20 · jsdom 줄(웹 테스트 이유)과 `docs/assets` 덮어쓰기 줄(verify-next 이유)을 사실에 맞게
- [ ] **Step 2: 버전과 전체 확인** — Run: `pnpm version:set 0.7.0` → `pnpm -r build` → `pnpm -r test` → `pnpm verify:pack`. Expected: 전부 통과, 두 패키지 `0.7.0`, `packages/web` 없음
- [ ] **Step 3: 커밋** — `chore: 0.7.0 준비 · R29 구현 기록`

### Task 26: publish · 태그 push · `npm deprecate` (사용자 확인)

에이전트는 publish와 `npm deprecate`를 하지 않는다(브라우저 2FA, F-17 · F-29). 순서는 이렇다.

1. 브랜치를 main에 합친다(pnpm은 main에서만 publish한다). 합치는 방식은 브랜치 마무리에서 사용자가 고른다
2. 에이전트가 사용자 확인을 받고 `git push origin web-final-0.6.0`
3. 사용자가 자기 터미널에서 `npm whoami` → 필요하면 `npm login` → `pnpm -r publish --access public`(tokens · native)
4. 에이전트가 `npm deprecate` 문구를 제안하고 사용자가 고친다. 제안: `npm deprecate @eeennsu/web "더 이상 관리하지 않습니다. 0.6.0 이 마지막 버전입니다."`. 사용자가 실행한다
5. 에이전트가 확인한다: `npm view @eeennsu/tokens version` · `npm view @eeennsu/native version`이 `0.7.0`, `npm view @eeennsu/web deprecated`에 문구, 빈 임시 폴더에서 `npm i @eeennsu/web@0.6.0`이 설치된다(경고만 나온다)
6. 에이전트가 구현 노트에 publish · deprecate 날짜를 적는 docs 커밋을 하고, decisions-r29 "레포 밖 후속" 중 design-flow 세 건(DS 없는 새 웹 프로젝트의 기반 만들기 단계, `rubric.md` 판정 기준 1 ~ 3, 스킬 설명의 "DS(`@eeennsu/web` · `@eeennsu/native`) 소비 프로젝트" 문구)을 한 이슈로 묶어 사용자 확인 뒤 `gh issue create -R eeennsu/my-agent-setup --label enhancement`로 적는다(본문에 계기 한 줄, 회사 이름 없음)

### Phase 7 — publish

**T-P1 publish 게이트**
- 읽을 파일: C-1 · C-4a, 이 문서 §5.3
- 할 일: 전체 테스트 · T-V3 · T-R1 타르볼 재실행 → `pnpm -r publish --dry-run` → publish
- 완료 조건: npm에 세 패키지가 같은 버전으로 존재. 새 빈 프로젝트에서 npm 설치로 AC-16 화면이 뜬다(수동 1회)
- 닫는 AC: AC-16 · 17 · 18 · 23의 "npm 설치" 의미 최종 충족

---

## 7. AC 매핑

스펙의 AC 전부(접미 번호 포함 31개 항목)를 태스크에 매핑한다. "게이트 전/후" 열이 C-19 게이트 기준 위치다.

| AC | 내용 요약 | 검증 수단 | 닫는 태스크 | 게이트 전/후 |
|---|---|---|---|---|
| AC-1 | 토큰 소스 단일 DTCG 파일군 | 스키마 테스트 | T-T1 | 전 |
| AC-2 | 3계층이 파일 구조·네이밍으로 구분 | 디렉터리 + 참조 방향 테스트 | T-T1 | 전 |
| AC-3 (웹 절) | 빌드가 토큰 CSS 생성, web 래퍼가 import, 웹 Tailwind가 읽음 | 스냅샷 + T-V1 렌더 | T-T2 → T-V1 | 전 |
| AC-3 (RN 절) | native 래퍼가 같은 토큰 파일 import, NativeWind가 읽음 | 게이트 (1)(3)(8) + T-R1 렌더 | T-G2 → T-R1 | **후** |
| AC-4 | 같은 소스에서 RN JS 객체 생성 | 스냅샷 | T-T2 | 전 |
| AC-5 | semantic 한 줄 변경이 CSS + JS에 동시 전파 | 빌드 스냅샷 테스트 | T-T2 | 전 |
| AC-6 | primitive 직접 참조 없음 | probe 컴파일(`bg-red-500` 출력 없음) | T-T4 | 전 |
| AC-6a | 브랜드 교체 시 semantic 색만 변경 | `base` vs `bakery` diff 테스트 | T-T4 | 전 |
| AC-6b | spacing 희소 열거 + 열거 외 무효 + size 타입 | probe(`mt-5 mt-17 w-64 font-bold`) + 계약 타입 | T-T4 + T-T3 | 전 |
| AC-6c | `fontFamily` 토큰 존재, 폰트 파일 미동봉 | 토큰 존재 테스트 + 타르볼 검사 | T-T1 → T-V3 | 전 |
| AC-7 | 웹 12개 구현 + Text · Textarea · Label · Badge 계약 | 단위 + 맵 테스트 | T-W3 ~ T-W7 → T-W8 | 전 |
| AC-7 (R25) | Chip · Icon | 단위 + 맵 테스트 | T-N6 | — |
| AC-7 (R27) | Tabs · Table · CodeBlock · Prose · Collapsible 계약 · 구현 | 단위 + recipe + 맵 · 타입 테스트 | T-W9 ~ T-W13 | — |
| AC-7 (R27) 검증 | 다섯 개 + 웹 Chip · Icon을 verify-next 서버 컴포넌트 화면에서 확인 | Playwright(`e2e/components.spec.ts`) | T-V4 | — |
| AC-8 | Stack · Box, 4 prop, 간격 prop 없음 | 단위 + 타입 | T-W2 → T-W8 | 전 |
| AC-9 | `variant` · `tone` 전역 집합 | 맵 동등성 테스트 | T-W8 | 전 |
| AC-10 | `Size` 전역 + 부분집합 타입 고정 | 맵 동등성 테스트 | T-W8 | 전 |
| AC-11 (웹 절) | `className` 병합, 소비자 승리 | 단위 병합 문자열 · `toHaveClass` + Playwright computed style | T-W8 + T-V1. R27: Chip · Icon · 새 다섯 개는 T-V4 | 전 |
| AC-11 (RN 절) | 같은 병합이 RN에서도 | `toHaveStyle` 또는 className 스냅샷(게이트 (9)) | T-R1 | **후** |
| AC-11a | `style` 없음, `{...rest}` 없음 | mapped type 테스트 | T-W8 | 전 |
| AC-12 | `as` · `render` · `asChild` 미노출 | mapped type 테스트 | T-W8 | 전 |
| AC-13 | 제어 API 두 갈래, 웹 `onClick`만 | 맵 테스트 + `@ts-expect-error` | T-W8 (RN 절은 T-N4). R27: Tabs 값 3종 · Collapsible 개폐 3종은 T-W12 · T-W13 | 전 / RN 절 **후** |
| AC-14 | `label` 누락 시 타입 에러 | `@ts-expect-error` 7개(R25 Chip, R27 Tabs · Collapsible 추가로 10개) | T-W8, T-N6, T-W12 · T-W13 | 전 |
| AC-15 | `number` prop 없음, 색 의도 prop은 enum만 | mapped type 테스트 1개 | T-W8 | 전 |
| AC-15a | `icon` 문자열만, 잘못된 이름·노드 거부 | `@ts-expect-error` | T-W8 | 전 |
| AC-16 | Next.js 부트스트랩 + 로그인 화면 + 자동완성 속성 | Playwright + 수동 1회 | T-V1 → T-V3 → T-P1 | 전 |
| AC-17 | Vite 동일 경로 렌더 | Playwright | T-V2 → T-V3 | 전 |
| AC-18 | `.d.ts` 배포 | dist 생성 + 타르볼 검사 | T-W1 → T-V3 → T-P1 | 전 |
| AC-19 (a) 웹 | 루트 클래스 없으면 OS 추종 | Vite Playwright `emulateMedia` 2조합 | T-V2 | 전 |
| AC-19 (b) 웹 | 루트 클래스가 OS보다 우선 | Next Playwright 4조합 | T-V1 | 전 |
| AC-19 (c) RN | 시스템 색 구성표 + 수동 전환 | 게이트 (2)(4) + jest `Appearance` 2조합 | T-G2 → T-R1 | **후** |
| AC-20 | RN 5개 구현 | 렌더 테스트 | T-N2 · T-N3 | **후** |
| AC-21 | prop 시그니처 일치 + 실제로 깨짐 확인 | 맵 테스트 + 의도적 파괴 기록 | T-N4 | **후** |
| AC-22 | `label` → RN 접근성 이름 | jest `accessibilityLabel` 단언 | T-N3 → T-R1 | **후** |
| AC-23 | Expo 크로스플랫폼 화면 | 렌더 + 스크린샷 수동 비교 | T-R1 | **후** |
| AC-24 | 버튼 하나만 `className`으로 변경 | Playwright | T-V1 | 전 |
| AC-25 | 같은 `className`이 RN에서 같은 결과 | `toHaveStyle` 또는 스냅샷 + 수동 | T-R1 | **후** |
| AC-26 웹 (a)(b)(c)(d) | 로컬 오버라이드 4조합 · 격리 · 설정 부재 · 회귀 가드 | Playwright | T-V1 | 전 |
| AC-26 RN 절 | 같은 3블록이 RN에서 X/Y | 게이트 (6) + jest 2조합 | T-G2 → T-R1 | **후** |
| AC-6a · 6b · 6c (R28) | 새 키 생성 · 음성 `w-28` `font-medium` · `fontFamily.mono` · 브랜드 diff | probe · build-output · 대비 | R28 Task 1 · 2 | — |
| AC-7 (R28) | Link · Callout · Stepper, Collapsible · Prose · Table 수정 | 단위 + 맵 · 타입 + Playwright | R28 Task 5 ~ 8 → 11 | — |
| AC-9 · AC-10 (R28) | `tone` 7개 · `Size` 7단 | 맵 동등성 + 타입 | R28 Task 1 · 2 | — |
| AC-13 · AC-14 · AC-15 (R28) | Stepper 제어 전용 · Link `href`/`onPress` · label 필수 · number prop 없음 | `@ts-expect-error` + mapped type | R28 Task 7 ~ 10 | 웹 / native **R28 게이트 후** |
| AC-20 (R28) | native 14개 | jest | R28 Task 9 · 10 · 12 | **R28 게이트 후** |
| AC-26 (e) (R28) | radius · 표면 관계 재선언 | Playwright `/surface` + 게이트 (1) | R28 Task 11 · 3 | — |
| C-19 (R28) | RN 착수 게이트 4항목 | jest `toHaveStyle` | R28 Task 3 | native 태스크 **앞** |

- 게이트 후 항목: AC-3 RN절, AC-11 RN절, AC-13 RN절, AC-19 (c), AC-20, AC-21, AC-22, AC-23, AC-25, AC-26 RN절. 나머지는 전부 게이트 전에 닫힌다
- AC-16 · 17 · 18 · 23은 "설치"의 의미를 세 단계로 닫는다 — `workspace:*`(개발) → 타르볼 `file:`(T-V3 · T-R1) → npm(T-P1)

---

## 8. 결정 사항 요약

스펙이 계획으로 넘긴 항목의 결정이다. D-1은 사용자가 2026-09-05에 확정했고 나머지는 추천안대로 확정한다(이 문서가 근거 문서). 되돌리기 난이도를 함께 적는다.

| # | 항목 | 결정 | 근거 | 되돌리기 |
|---|---|---|---|---|
| **D-1** | **`fontFamily.sans` 값** | **사용자 확정(2026-09-05): Pretendard**(웹 `"Pretendard Variable", Pretendard, …`, RN `Pretendard`) | 스펙 R18 실측에서 Inter가 다수였으나 한글 글리프가 없어 라틴·한글이 섞여 렌더된다. 소비 프로젝트 도메인이 전부 한국어 UI(빵집 · 운세 · 사진 · 블로그 · 이력서)다. Pretendard는 한글·라틴을 한 패밀리로 덮고 가변 폰트 배포가 있어 웹 `@font-face` 1개로 끝난다. 폰트 파일은 동봉하지 않으므로(C-7b) DS가 갖는 건 이름뿐이다 | 중. 이름만 바꾸면 DS는 minor지만 소비자는 로딩 코드를 바꿔야 한다 |
| D-2 | semantic 변수 이름 체계 | §3.1 · §3.3 (`--<그룹>-<이름>`, 16개) | 스펙 예시 `--bg-brand` · `fg.default`와 일치. `@theme` 키에서 `bg` 그룹만 생략해 `bg-brand` 클래스 유지 | 상(공개 계약, major) |
| D-3 | `border.focus`는 별칭 | `var(--bg-brand)`. **(R26)** `fg.danger`는 별칭을 풀고 자기 값을 갖는다(이전 `var(--bg-danger)`) | 채움 위 흰 글자와 표면 위 글자를 한 값으로 맞출 수 없다(decisions-r26 5) | 하(별칭 해제는 값 변경) |
| D-4 | `@theme inline` 범위 | 색만 inline, 나머지 비-inline | C-5b 메커니즘에 필요한 최소. R23 요구 (a) 답을 T-T4가 기록 | 하 |
| D-5 | primitive 팔레트 | Tailwind v4 gray · blue · red · amber 4램프 복사 | 자체 팔레트는 v1 범위 밖. primitive는 계약 밖 | 하 |
| D-6 | 컨트롤 높이 | 고정 `h-*` 없이 `py-* + text-*` 조합. Input은 `border-border` 1px, Button·Badge는 `border-transparent`로 테두리 두께를 맞춰 **30 / 42 / 54**(v2 F-7, 사용자 확정). **(R26)** lg 스텝 line-height 26으로 **30 / 42 / 52**, Input 테두리는 투명 + 채움 | spacing 열거에 40px(키 10)이 없다. 열거를 넓히지 않고 조합으로 만든다. 투명 테두리가 없으면 Input이 Button보다 2px 높다 | 하 |
| D-7 | Stack · Box 역할 | Stack만 4 prop, Box는 `children` + `className` | 둘 다 같은 prop이면 하나가 죽은 코드 | 하(Box에 prop 추가는 추가적) |
| D-8 | `IconName` 소스 | tokens의 큐레이션 유니온 24개 + 플랫폼별 `Record` 맵 | 계약이 tokens에 있어 lucide 의존 불가. 이름 추가는 추가적 | 하 |
| D-9 | focus ring | `border.focus` 하나, 웹 `outline-*`, RN `focus:border-*` | 별도 ring 토큰은 유지보수 표면만 늘림 | 하 |
| D-10 | Dialog · Drawer `label` | 제목으로 렌더 + `aria-labelledby` | C-13 "aria-labelledby 또는 aria-label" 중 가시 제목 쪽. Button `label`과 같은 원칙 | 중(숨김 옵션 추가는 추가적) |
| D-11 | Tooltip 앵커 | `children: ReactElement` 1개, Base UI `Trigger render` 내부 사용 | B-11이 계획으로 넘긴 항목 | 하 |
| D-12 | Drawer 구현 | Base UI Dialog + `side` 클래스 | 별도 라이브러리 불필요 | 하 |
| D-13 | Form 내부 | 순수 `<form>` + Tailwind, Base UI `Form` · `Field` 미사용 | v1은 submit · 검증 개념이 없어 Base UI Form의 가치가 0. Input DOM이 Form 안팎에서 같아야 한다. §9 S-4 참조 | 하(나중에 Field 도입은 내부 변경) |
| D-14 | Textarea `size` → 행수 | 3 / 5 / 8 | 스펙 "매핑값은 계획" | 하 |
| D-15 | Badge 부분집합 | variant `primary \| secondary \| danger`, size `sm \| md` | AC-9 예시대로 `ghost` 제외. `lg` 이상은 Badge 용도 밖 | 하(추가는 추가적) |
| D-16 | Input `invalid` prop | 기능 불리언으로 추가 | C-21 오류 표시에 테두리 상태가 필요. `disabled`와 같은 부류 | 하 |
| D-17 | exports · peer · lockstep | §5.2 · §5.3 | — | 중(exports 경로는 소비자 import에 박힘) |
| D-18 | 빌드 도구 | tokens `tsx` 스크립트, web · native `tsc`만 | `"use client"` 보존 · 파일별 dist · `.d.ts` 동시 생성 | 하 |
| D-19 | 테스트 러너 | Vitest + Playwright(레포), `jest-expo`(verify-expo만) | RN 런타임 테스트를 검증 앱으로 몰아 레포 러너 2개 유지 | 하 |
| D-20 | 검증 앱 위치 | 레포 `apps/*`, `workspace:*` + 타르볼 재검증 | 형제 프로젝트 사용 금지(C-4a). 타르볼이 없으면 exports · `.d.ts` 동봉을 검증하지 못한다 | 하 |
| D-21 | npm 스코프 이름 | `@eeennsu` 확정(2026-09-05 사용자 결정) | `package.json` `name`에 리터럴이 필요. 보류 항목이 없어졌다 | 하 |
| D-22 | ESM 단일 출력 | CJS 미출력 | 소비처 3개 전부 ESM | 하 |
| D-23 | 게이트 실패 시 개정 절차 | 스펙 R24로 기록 후 계획 갱신 | 게이트 실패는 스펙이 예정한 개정 경로 | — |
| **D-24** (v2) | 토큰 CSS 레이어 | 토큰 파일은 `@layer`를 쓰지 않는다(§3.11) | 소비자 무레이어 `:root` 재선언이 "같은 셀렉터·뒤가 이김"으로 덮여야 한다(C-5b). probe에서 Tailwind가 비-inline `@theme` 변수를 `@layer theme`에 넣어도 무레이어 소비자 선언이 이기는 것을 확인 | 하 |
| **D-25** (v2) | `:root` semantic 값 형태 | primitive `var()` 참조가 아니라 해석값 기입. 별칭 2개만 `var()`(§3.3) | 소비자가 primitive를 모른 채 덮을 수 있어야 하고 RN JS 객체도 해석값이어야 한다 | 하 |
| **D-26** (v2) | component 계층 산출물 | CSS 변수로는 타이포 스텝만, 나머지는 JS `component` 객체 + 정적 클래스(§3.8 · §3.10) | C-6 산출물 범위를 좁힌다. 클래스가 정적 문자열이어야 `@source` 스캔이 잡는다(C-4 (2)) | 하 |
| **D-27** (v2) | tokens 의존 형태 | web·native의 **일반 의존성**(peer 아님) + lockstep(§5.2 · §5.3) | 소비자가 tokens를 직접 설치하지 않아도 래퍼 import가 해석돼야 한다. 중복 설치는 lockstep으로 막는다 | 중 |
| **D-28** (v2 F-9) | 게이트 Expo SDK | `create-expo-app@latest`(57) 우선, (7) 실패 시 54 재시도 | 새 소비 프로젝트가 받는 기본 SDK로 검증한다. NativeWind 문서 예시는 54이나 peer는 57을 배제하지 않는다. 사용자 확정 | 하 |
| **D-29** (v2 F-1) | Label·Badge `children` | `string \| string[]` | C-17·Text와 통일. AC-7의 `string`은 §9 S-11. 사용자 확정 | 하(좁히면 파괴) |
| **D-30** (v2 F-18) | ButtonGroup `size` | 없음 | 자식 Button이 각자 가진다. 추가는 추가적. §9 S-16. 사용자 확정 | 하 |
| **D-31** (v2 F-11) | 타르볼 설치 검증 위치 | 워크스페이스 밖 임시 디렉터리 + 앱 자체 `pnpm.overrides` | 루트 overrides는 워크스페이스 소스 패키지까지 타르볼로 바꾼다(probe) | 하 |
| D-32 (R27) | 웹 컴포넌트 5종의 API | §4.2 · §4.8 R27 추가분. 한 컴포넌트 = 계약 키 하나 · `FC<Props>` 하나, `ref` 없음 | decisions-r27 1 ~ 18. 전부 설계자 판단 | 중(구조를 파트 방식으로 바꾸면 소비자 코드가 바뀐다) |
| D-33 (R27) | 5종의 recipe 값 | §3.8 R27 행. 탭 버튼 · 트리거는 높이 42(D-6), Prose는 recipe 없음 | decisions-r27 20 | 하 |
| D-34 (R27) | Prose 선택자 특이성 | `:where`로 요소 수준 이하. 표기는 4.3.3에서 확인(2026-10-24), T-W11 probe가 회귀 가드 | Prose 안 DS 컴포넌트 · 소비자 클래스가 이겨야 한다(decisions-r27 13 · 15) | 중 |
| D-35 (R27) | 5종 검증 화면 | verify-next `(app)/components` 서버 컴포넌트 라우트, 웹 Chip · Icon 포함. `/`(AC-23 스크린샷)는 그대로 | decisions-r27 22, F-25 | 하 |
| D-36 (R28) | 새 semantic 색 출발값 | §4.10 표(primitive `green` · `orange` · `sky` 추가). 대비 테스트가 최종 판정 | decisions-r28 "구현에 맡기는 것" | 하(값) |
| D-37 (R28) | `border.surface` 투명 표현 | primitive `transparent` = `oklch(0% 0 0 / 0)` 참조 | 대비 테스트의 oklch 파서와 JS 객체 형태를 그대로 쓴다 | 하 |
| D-38 (R28) | Link · Callout · Stepper 클래스와 recipe | §4.10 표 | decisions-r28 14 ~ 17 위임분 | 하(내부 모양) |
| D-39 (R28) | `/surface` 재선언 라우트 | `app/surface/`(`partial`과 같은 별도 layout · CSS). `(app)` 라우트 무영향 | AC-26 (e), F-25 | 하 |

---

## 9. 스펙 수정 필요

계획 작성 중 발견한 스펙 내부의 불일치·빈틈이다. **스펙을 고치지 않았다.** 두 등급으로 나눈다 — "보류"는 해당 태스크를 스펙 정정 전에 착수하지 않는 것이고, "정합"은 태스크 진행에 지장이 없어 다음 개정에서 문구만 맞추면 되는 것이다.

| # | 위치 | 내용 | 등급 | 영향 태스크 |
|---|---|---|---|---|
| S-1 | C-8 | `tone`의 danger를 `fg.danger`와 1:1이라 하고, 같은 문단에서 `variant`·`tone`의 danger가 "같은 semantic 색(`color.danger`)"이라 한다. 토큰 이름 표기가 `fg.danger` / `color.danger` / `bg.brand` 세 가지로 갈린다 | 정합 | 없음. D-3 별칭으로 두 문장을 동시에 만족시켰다. 개정 시 §3.3 이름으로 통일하고 별칭 2개를 명시 |
| S-2 | C-17 children 규칙 | "웹 전용(Dialog · Drawer · Tooltip · Form)만 `ReactNode`"인데 C-12 · B-11은 Tooltip `children`을 앵커로 정의한다. 앵커는 `ReactElement` 1개여야 한다(Base UI `render`) | 정합 | 없음. D-11대로 `ReactElement`. 개정 시 C-17 문장에서 Tooltip 제외 |
| S-3 | C-3 · B-7 | "토큰 파일 직접 import 경로는 공개하지 않는다"이나 래퍼의 `@import "@eeennsu/tokens/themes/<brand>.css"`가 해석되려면 tokens `exports`에 `./themes/*.css`가 있어야 한다. 기술적으로는 소비자도 import 가능 | 정합 | 없음. "공개하지 않는다 = 문서화하지 않는다"로 읽고 §5.2에 주석 |
| S-4 | C-21 (출처 decisions-r21 B-6, v2 F-30) | "Base UI `Form` / `Field`를 내부 기반으로 쓰되"라고 했으나 v1 범위(submit 없음, 오류 표시는 `Text tone="danger"`)에서 Base UI Form의 기능이 쓰이지 않고, `Field`로 Input을 감싸면 Input 단독 사용과 DOM이 달라진다. D-13은 순수 `<form>`을 택했다 | 정합 | T-W6. B-6은 Form **범위**를 정한 결정이고 Base UI 사용은 구현 세부라 재개방이 아니다. 계약·AC 영향 없음. 개정 시 "Base UI Form은 v1에서 쓰지 않는다"로 |
| S-5 | C-3 native 항목 ↔ NativeWind v5 문서 | 스펙은 래퍼가 `@import "tailwindcss"`를 먼저 포함한다고 하나, NativeWind v5 문서의 `global.css`는 `tailwindcss/theme.css layer(theme)` · `preflight.css layer(base)` · `utilities.css` 분리 import + `@import "nativewind/theme"`를 요구한다 | **종결(2026-09-06)** | 게이트 (8) 통과. 래퍼를 그대로 둔다 — C-3 문장 개정 없음. `@import "nativewind/theme"`는 **넣을 수 없다**(DS의 `--spacing: initial` 리셋과 충돌해 컴파일이 깨진다). 그것 없이 v1 어휘가 전부 동작한다. T-N1 보류 해제 |
| S-6 | AC-19 (c) | RN 검증이 "`Appearance` 모킹 2조합"인데 NativeWind가 테스트 환경에서 className을 style로 해석하지 못할 때의 격하 규칙이 AC-25 · AC-26 RN절에는 있고 AC-19 (c)에는 없다 | 정합 | T-R1. AC-25 격하 규칙을 준용하고 `docs/gate-c19.md`에 명시. 개정 시 AC-19 (c)에 같은 문장 추가 |
| S-7 | C-6 리셋 범위 · C-15 어휘 봉쇄 | `--font-*`(패밀리)를 리셋하지 않고 `--font-sans`만 덮어쓰므로 Tailwind 기본 `--font-mono` · `--font-serif`가 남아 `font-mono` · `font-serif` 클래스가 생성된다. "className에 쓸 수 있는 클래스는 DS 토큰 어휘뿐"의 예외 | **종결(R27)** | 스펙 알려진 동작 28과 C-6 리셋 범위 (R27) 문장으로 옮겼다. CodeBlock · Prose가 `font-mono`를 쓰고 tokens probe가 출력을 지킨다(T-W10). 리셋하면 CodeBlock이 쓸 글꼴이 없어져 유지 |
| S-8 | CLAUDE.md "C-19 게이트(… + pnpm peer)" | pnpm peer 해석 확인(C-3)은 웹이 먼저 필요로 하며 스펙은 이를 C-3 "착수 전 기술 확인"으로 둔다. 게이트 항목으로 두면 웹 착수가 게이트에 묶인다 | 정합 | 없음. T-W0에서 선확인, 게이트 (8)에서 native 재확인. CLAUDE.md 문구는 "C-3 선확인 + C-19 게이트"로 |
| S-9 | decisions-r21 A-4 | "아이콘 전용일 때만 `aria-label`"은 R21 후속에서 뒤집혔고 스펙은 갱신됐으나 근거 문서 원문은 그대로다(B-9는 r21 헤더가 재개정 각주를 이미 달고 있어 제외. v2 F-30) | 정합 | 없음. 근거 문서는 이력이며 스펙이 우선. 개정 시 A-4에 "R21 후속으로 대체" 각주 |
| S-10 | AC-26 (b) · C-8 (v2 F-30 위치 정정) | D-3 별칭 때문에 소비자가 `--bg-danger`를 덮으면 `--fg-danger`도 따라간다. AC-26 (b) "변수 단위로 격리"와 표면상 어긋나 보이나, 별칭은 스펙 C-8이 요구한 "같은 색"의 구현이다 | 정합 | T-V1의 AC-26 (b) 테스트는 별칭이 아닌 변수(`--bg-danger` 자체를 재선언하지 않은 상태)로 격리를 검사한다. 개정 시 알려진 동작에 "별칭 변수는 원본을 따라간다" 추가 |
| S-11 (v2) | C-17 ↔ AC-7 | C-17은 텍스트 컴포넌트 3종(Text · Badge · Label) `children`을 `string \| string[]`로, AC-7은 Label · Badge를 `string`으로 쓴다 | 정합 | D-29가 `string \| string[]`를 택했다(사용자 확정). 개정 시 AC-7을 C-17에 맞춘다 |
| S-12 (v2) | C-4 ↔ C-13 | C-4는 Form을 "인터랙티브 컴포넌트"(`"use client"` 대상)에 넣고 C-13은 Form을 "비인터랙티브"(`label` 대상 아님)로 둔다. 같은 용어, 다른 집합 | 정합 | 계획은 각각 맞게 처리(T-W6 `"use client"`, `label` 없음). 개정 시 C-4는 "클라이언트 컴포넌트", C-13은 "접근성 이름 대상"으로 용어 분리 |
| S-13 (v2) | R21 개정 요약 l.45 ↔ C-19 | 요약은 "NativeWind v5 확인 항목 5건"인데 R22가 (6)을 추가해 6건이다(CLAUDE.md도 6건) | 정합 | 없음. 개정 시 요약 갱신 |
| S-14 (v2) | C-17 children 규칙 | 텍스트 3 · 컨테이너 3 · 웹 전용 4 = 10에 ButtonGroup(children 있음)이 빠졌다 | 정합 | 계획 §4.8은 `ReactElement \| ReactElement[]`로 정했다(Button 엘리먼트만. `boolean \| null` 미포함이라 조건부 자식은 소비자가 배열 필터로 처리). 개정 시 C-17에 ButtonGroup 항목 추가 |
| S-15 (v2) | C-5b ↔ C-6 | "semantic 변수 이름은 twMergeConfig 색 키와 1:1"은 이름이 같다는 뜻이 아니라 대응 관계다(변수 `--bg-brand` ↔ 키 `brand`) | 정합 | 계획 §3.1 `semanticVariables` 맵이 그 대응의 실체. 개정 시 "1:1 대응(이름은 다름)"으로 |
| S-16 (v2) | C-7a · decisions-r21 B-8 ↔ C-13 · AC-7 · AC-13 | C-7a와 B-8은 ButtonGroup을 `size` 컨트롤로 열거하나 C-13 · AC-7 · AC-13에는 ButtonGroup `size`가 없다 | 정합 | D-30이 `size` 없음을 택했다(사용자 확정). 개정 시 C-7a 열거에서 ButtonGroup 제거 |
| S-17 (v2) | C-7c · Ontology Icon | "색·크기는 토큰으로 결정"인데 계획은 색을 `currentColor`(글자색 상속)로 둔다. 글자색이 `tone`/variant 토큰에서 오므로 간접 토큰 결정이다 | 정합 | 없음. 개정 시 "색은 글자색 상속" 명시. **(R25)** 공개 Icon 은 `tone` 으로 색을 직접 가진다 — 상속은 Button 안 아이콘에만 남는다 |
| S-18 (v2) | 알려진 동작 후보 | tailwind-merge의 font-size 스케일에 `base`가 하드코딩돼 소비자 `className="text-base"`가 DS `text-md`를 밀어내고 CSS도 없어 글자 크기가 사라진다(F-27). 리셋 네임스페이스 no-op(알려진 동작 1)의 특수 사례 | 정합 | T-T5 테스트 이름에 기록. 개정 시 알려진 동작 1에 "`text-base`는 twMerge에서도 크기 그룹으로 분류돼 DS 값을 밀어낸다" 추가 |
| S-19 (R28) | 스펙 165행 "R28 보류" 문장 | "고정폭 글꼴 선택 확인 필요"가 아직 열린 것처럼 읽힌다 | **종결(2026-11-15)** | JetBrains Mono 로 정했고 라이선스(OFL 1.1) · 웹 · Expo 배포처를 확인했다(구현 노트 F-32). 개정 시 보류 문장에서 삭제 |
| S-20 (R28) | 스펙 165행 · 421행 Stepper 모양 확인 | "구현 화면을 보고 사용자가 확인"이 열린 것처럼 읽힌다 | **종결(2026-11-16)** | 사용자가 라이트 · 다크 스크린샷을 보고 그대로 수용했다(구현 노트 2절 "Stepper 모양 확인"). 개정 시 보류 문장에서 삭제 |

- **보류 항목 S-5는 게이트 (8)로 종결됐다(2026-09-06).** 남은 보류 태스크는 없다. S-7은 R27에서 스펙으로 옮겨 종결했다(2026-10-24). 게이트 (2)·(4) 실패로 발생한 스펙 개정은 이 절과 별개이며 R24로 반영했다
- 게이트 (1)~(8) 실패 시 개정 대상은 §2.2 표에 있다. 이 절과 별개로 취급한다
