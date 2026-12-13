# design-system

React Native(Expo, RN CLI) 앱 공통 개인 디자인 시스템. Expo 없는 RN CLI 소비자의 Metro 설정은 구현 노트 F-24 에 있다. 웹 패키지는 R29(2026-11-29)에 레포에서 뺐다. `@eeennsu/web@0.6.0` 이 마지막이고 소스는 태그 `web-final-0.6.0` 에 있다(로컬 태그, push 는 Task 26 에서 사용자 확인 뒤).

## 목표

새 React Native 프로젝트를 시작할 때 테마 세팅을 생략하고, 패키지 설치와 CSS import 한 줄만으로 화면 작성을 시작할 수 있게 한다. 앱은 색(C-5b) · 모서리와 표면 관계(C-5c) · 밀도(C-5d)를 재선언해 인상을 정하고 자기 역할 색을 더한다.

코드 복사가 아니라 **npm 패키지**로 배포한다. 컴포넌트 소스는 이 레포에만 있다. 처음 동기였던 Next 프로젝트 5개의 드리프트는 더는 이 레포가 푸는 문제가 아니다. 웹 앱은 2026-11-29 DS 비교 실험 결과로 앱마다 색과 부품을 직접 만든다(decisions-r29).

## 범위

- 배포 형태: npm 패키지 2개 (`tokens` / `native`). pnpm workspace 단일 레포, 공개 npm
- 소비 프로젝트는 `className`으로 커스텀할 수 있다. 어휘는 DS 토큰에서 나온 Tailwind 테마이고 RN은 NativeWind v5가 해석한다
- 앱 단위 색은 소비 프로젝트가 전역 CSS에서 semantic 변수를 재선언해 바꾼다(C-5b). DS 레포에 브랜드 파일을 추가하지 않아도 된다. 간격 · 글자 크기는 `@theme` 로 재선언한다(C-5d)
- RN 핵심 컴포넌트 15개. RN 오버레이 컴포넌트는 v2
- 프레임워크 비종속. Expo는 검증 환경이다

## 하지 않는 것

- 웹 컴포넌트와 웹 패키지
- Storybook, MCP 서버, 자체 CLI, shadcn 레지스트리
- 폰트 패밀리 · 컴포넌트 소스 · 컴포넌트 치수의 앱 단위 변경

## 문서

- 스펙: [docs/design-system-spec.md](docs/design-system-spec.md). 토큰 구조, 컴포넌트 API 계약, 수용 기준이 여기 있다. 구현 전 검증(R21), 소비 프로젝트 특화 통로(R22), 확대안 연기 결정(R23), C-19 게이트 실행(R24), 첫 RN 소비 앱 반영(R25)까지 마쳤고 구현하면서 바뀔 수 있다
- 2026-11-29 R29 개정이 현재 기준(`0.7.0` 준비 완료, publish 전. 웹 패키지 · verify-next · verify-vite 를 레포에서 뺐고 tokens 에서 웹 계약을 덜었다. 밀도 통로 C-5d(간격 18키 · 글자 7스텝을 앱이 `@theme` 로 재선언), 앱 색 토큰(`@theme inline`), 진한 채움 `bg-success` · `bg-warning` · `bg-info`, 간격 `9` · `10`, native Divider · Icon `variant="soft"` · Icon `svg` prop · Text `numberOfLines`(C-14 예외)가 들어갔다. 구현 노트 N-21). 스펙 웹 조항은 **(R29 폐기)** 표시로 남는다. 그 전은 R28(`0.6.0`, 2026-11-17 publish. 사용자가 "색 말고는 인상이 구분되지 않는다"고 판단해 **C-5c 를 열었다** — `--radius-*` 네 개와 표면 관계(`--border-surface`)를 앱이 `:root` 한 블록으로 재선언한다. 어휘는 상태색 · 굵기 · 간격 6개 · 큰 제목 3xl/4xl · `font-mono`(JetBrains Mono, 글꼴 파일은 소비 앱이 로딩)가 늘고, Link · Callout · Stepper 가 웹 · native 에, Collapsible `disabled` · `variant` 와 Prose · Table 보정이 웹에 들어갔다. bakery 위험색은 사용자 결정으로 base 값을 따른다(decisions-r26 5 재개). 구현 노트 N-20). 그 전은 R27(웹 전용 Tabs · Table · CodeBlock · Prose · Collapsible 다섯 개, `0.5.0`)이고, 그 전은 R26(base 를 토스 앱 인상을 참고한 값으로 — 회색 canvas · 흰 surface · 채움 입력 칸 · 글자 스텝 · 모서리 · RN 글꼴, `fg.brand`. 사용자가 spendback 실험을 보고 채택했다)이고, 그 전은 R25(Chip · Icon, RN 보정, 글자 대비). 스펙 상단 "R21 개정 요약"~"R29 개정 요약"과 Constraints 아래 "알려진 동작(v1)"을 먼저 읽는다. **R24 는 게이트 실측 반영이다 — RN 다크는 hybrid 가 아니라 OS 단독이고, native 래퍼만 `@media (prefers-color-scheme: dark) { :root }` 블록을 추가로 낸다. 웹은 무변경.** R20 미결 3건은 닫혔다(1·2 종결, 3은 C-19 착수 게이트). 결정 대기는 R25 보류 1건이다 — 사용률 막대(Progress)처럼 데이터 값 number prop을 열지(C-14 · AC-15와 부딪힌다) 사용자가 판단한다. `numberOfLines` 는 R29 에서 줄 수 배치 지시라는 예외로 열렸다. R27 구분선(`border.default`, 라이트 canvas 위 1.12:1)은 2026-10-24 받아들였다(decisions-r27 19). plan §2.3 D-31(RN line-height는 native 래퍼가 배수로 낸다)은 2026-09-06 확정
- **base 자체가 토스풍이고 앱은 메인 색(brand 짝 다섯)을 C-5b 로, 모서리 · 표면 관계를 C-5c 로, 간격 · 글자 크기(밀도)를 C-5d 로 지정하고 자기 역할 색(`@theme inline`)을 더한다**(R26 · R28 · R29, 사용자 결정). 토스는 인상의 참고일 뿐 API · 이름을 가져오지 않는다
- **앱마다 갈리는 축은 색(메인 색 · 표면 관계 · 앱이 더하는 색) · 모서리 · 밀도 · 간격 리듬 · 화면 구조 다섯이다**(알려진 동작 14, R29). C-5c 는 소비 프로젝트 2개를 만든 뒤 열렸고(조건은 C-5b, R23) C-5d 는 R29 에서 열렸다. 컴포넌트 소스 · 폰트 패밀리는 앱 단위로 바꾸지 않는다
- 결정 근거: [docs/decisions-r21.md](docs/decisions-r21.md), [docs/decisions-r22.md](docs/decisions-r22.md), [docs/decisions-r23.md](docs/decisions-r23.md), [docs/decisions-r25.md](docs/decisions-r25.md)(첫 RN 소비 앱 반영), [docs/decisions-r26.md](docs/decisions-r26.md)(base 토스풍), [docs/decisions-r27.md](docs/decisions-r27.md)(웹 컴포넌트 5종), [docs/decisions-r28.md](docs/decisions-r28.md)(C-5c · 어휘 · Link · Callout · Stepper), [docs/decisions-r29.md](docs/decisions-r29.md)(웹 제거 · C-5d 밀도 · 앱 색 토큰 · 진한 채움 · Divider · Icon). 스펙 본문은 결과만 싣고 대안 비교·조합 검증은 여기 있다. 닫힌 결정을 다시 열지 않는다
- 구현 계획: [docs/plan.md](docs/plan.md) v2. 토큰 인벤토리·값, 컴포넌트 축 매트릭스, `Contracts<P>`, 패키지 구성, 태스크(T-0 ~ T-P1, R27 은 T-W9 ~ T-P4, R28 은 §6 Task 1 ~ 15, R29 는 §6 Task 16 ~ 26)와 AC 매핑이 여기 있다. 스펙과 어긋나는 지점은 plan.md §9에 모으고 스펙은 고치지 않는다
- 계획 검증: [docs/plan-verification.md](docs/plan-verification.md). 2026-09-05 검증 완료(B 2·P 21·N 13, 전부 plan.md v2에 반영). 사용자 확정 4건은 plan.md D-6 · D-28 · D-29 · D-30
- 착수 게이트는 두 단계이고 **둘 다 닫혔다** — 웹 선확인(T-W0) 2026-09-05 통과, C-19 게이트(T-G1 · T-G2) 2026-09-06 실행, 게이트 (7) 기기 화면 확인 2026-09-08 완료(Android 에뮬레이터 + Expo Go, 스크린샷은 `docs/assets/`). **Phase 5 착수 조건은 없다.** 기기 확인에서 (5) lineHeight 결함이 화면 레이아웃을 무너뜨리는 것을 봤고, T-N0 이 그것을 고쳤다
- 게이트 기록: [docs/gate-c19.md](docs/gate-c19.md). 9항목 판정과 고정한 버전이 여기 있다 — (1)(3)(6)(7)(8)(9) 통과, (2)(4) 실패(R24 개정 + T-N0 우회), (5) 부분(T-N0 배수 line-height 로 해소). T-R1 의 AC-23 웹·RN 비교도 이 문서에 있다
- 구현 노트: [docs/implementation-notes.md](docs/implementation-notes.md). 진행 상태(**Phase 0~7 완료 — npm `0.1.0` · `0.2.0`(2026-09-24), `0.3.0`(2026-09-25) publish, `0.4.0`(R26, 2026-09-26) publish, `0.4.1`(README 소비 규칙, 2026-10-21) publish, `0.5.0`(R27, 2026-10-25) publish, `0.6.0`(R28, 2026-11-17) publish, `0.7.0`(R29)은 2026-11-29 준비 완료 · publish 전**), 계획과 갈린 지점 21건, 구현 중 확인한 사실 43건이 여기 있다. 계획을 다시 읽기 전에 이걸 먼저 본다
- 작업 기록: [docs/works/README.md](docs/works/README.md). 작업 하나에 딸린 기록(끝남 기준 원본 · 결정 로그 · handoff)은 `docs/works/<영역>/<작업>/` 에 쓰고 상태 표를 고친다. 위 장기 문서는 `docs/` 에 그대로 둔다

## 현재 코드 상태

- `packages/tokens` — DTCG 소스 3계층 + 빌드(`scripts/build-outputs.ts`가 산출물 문자열, `scripts/build.ts`가 쓰기) + 계약 타입(`Platform` 은 `"native"` 하나). 테스트 84(브랜드 × 스킴 글자 대비 포함)
- `packages/native` — 컴포넌트 15개(Button · Input · Textarea · Label · Card · Badge · Chip · Icon · Text · Stack · Box · Link · Callout · Stepper · Divider. Textarea · Label · Badge · Box 는 N-16 · `0.2.0` publish, Chip · Icon 은 N-17 · `0.3.0` publish, Link · Callout · Stepper 는 N-20 · `0.6.0` publish, Divider 는 N-21 · `0.7.0` 준비), NativeWind 5.0.0-preview.4 · react-native-css 3.0.7 peer 고정, lucide-react-native 1.41.0(아이콘별 경로 import). 테스트 34(타입·dist·`step-states` 단위). 게이트 스텁은 실제 dist 로 대체됐다
- `apps/verify-expo` — 게이트 · RN 검증 앱(Expo SDK 57). jest-expo + RNTL 14, 테스트 105(게이트 · DS · smoke). `lucide-react-native` 1.41.0 을 `dependencies` 로 가진다(Icon `svg` 통로 검증, native 와 같은 정확한 버전)
- 검증 화면 스크린샷은 `docs/assets/` 에 있다 — 게이트 (7) 기기 확인 2장, AC-23 웹·RN 비교 4장, T-P1 npm 설치 확인 2장. 웹 스크린샷은 스펙 · 게이트 기록이 가리키므로 웹을 뺀 뒤에도 둔다
- `pnpm verify:pack` 은 lockfile 없이 설치해 새 의존성을 끌어온다. 혼자 실패하면 ESM 전용 패키지부터 본다(구현 노트 F-33)
- 명령: `pnpm -r build` · `pnpm -r test` · `pnpm verify:pack`(타르볼 설치 재검증) · `pnpm version:set <v>`. Node 22 에서 돌린다(2026-11-29 확인한 버전은 `v22.23.3`)
- 배포: npm `@eeennsu/{tokens,native}` 두 패키지를 lockstep 으로 함께 낸다. `@eeennsu/web` 은 `0.6.0` 이 마지막이라 더 내지 않는다(deprecate 는 사용자 확인 뒤). publish 직전에 `npm login`, `pnpm -r publish --access public` 은 패키지마다 브라우저 2FA 인증을 요구한다(구현 노트 F-17)
- 토큰 산출물(`packages/*/themes/*.css`, `packages/tokens/src/generated`, `src/brands`)과 `dist`는 **추적한다**. 손으로 고치지 않는다 — 빌드가 덮고 테스트가 잡는다
- native 래퍼만 다크 블록(`@media … { :root }`), **배수** line-height(T-N0), `.tabular-nums` 의 RN 선언(N-17), `--font-sans: Pretendard`(R26), `--font-mono: JetBrainsMono`(R28)를 추가로 낸다. RN 소비 앱은 `Pretendard` 글꼴을 등록해야 하고, `font-mono` 를 쓰면 `JetBrainsMono` 도 등록한다(구현 노트 N-18 · F-32). 토큰 CSS 는 무변경이다. 빌드는 산출물 7개를 낸다(웹 래퍼 없음)
- `packages/native` 의 `react` · `react-native` devDependency 는 검증 앱과 **정확히 같은 버전**이어야 한다. 어긋나면 pnpm 격리 레이아웃에서 React 가 두 벌이 되어 검증 앱이 "Invalid hook call" 로 죽는다(구현 노트 N-11)
