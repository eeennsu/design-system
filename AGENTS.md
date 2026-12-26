# design-system

React Native(Expo, RN CLI) 앱 공통 개인 디자인 시스템. Expo 없는 RN CLI 소비자의 Metro 설정은 구현 노트 F-24 에 있다. 웹 패키지는 이 레포에 없다(R29). 마지막 버전 `@eeennsu/web@0.6.0` 은 npm 에서 deprecate 했고 소스는 태그 `web-final-0.6.0` 에 있다.

## 목표

새 React Native 프로젝트를 시작할 때 테마 세팅을 생략하고, 패키지 설치와 CSS import 한 줄만으로 화면 작성을 시작할 수 있게 한다. 앱은 색(C-5b) · 모서리와 표면 관계(C-5c) · 밀도(C-5d)를 재선언해 인상을 정하고 자기 역할 색을 더한다.

코드 복사가 아니라 **npm 패키지**로 배포한다. 컴포넌트 소스는 이 레포에만 있다. 처음 동기였던 Next 프로젝트 5개의 드리프트는 더는 이 레포가 푸는 문제가 아니다. 웹 앱은 2026-11-29 DS 비교 실험 결과로 앱마다 색과 부품을 직접 만든다(decisions-r29).

## 범위

- 배포 형태: npm 패키지 2개 (`tokens` / `native`). pnpm workspace 단일 레포, 공개 npm
- 소비 프로젝트는 `className`으로 커스텀할 수 있다. 어휘는 DS 토큰에서 나온 Tailwind 테마이고 RN은 NativeWind v5가 해석한다
- 앱은 DS 레포에 브랜드 파일을 추가하지 않고 자기 전역 CSS에서 값을 재선언한다. 메인 색(brand 짝 다섯)을 비롯한 semantic 색은 C-5b, 모서리 · 표면 관계는 C-5c, 간격 · 글자 크기(밀도)는 `@theme` 로 C-5d 를 따르고, 앱이 더하는 역할 색은 `@theme inline` 으로 낸다. 재선언할 수 있는 변수 목록은 [packages/native/README.md](packages/native/README.md) `## 소비 규칙` 이 계약이다
- 앱마다 갈리는 축은 색(메인 색 · 표면 관계 · 앱이 더하는 색) · 모서리 · 밀도 · 간격 리듬 · 화면 구조 다섯이다(알려진 동작 14)
- base 자체가 토스풍이다(R26, 사용자 결정). 토스는 인상의 참고일 뿐 API · 이름을 가져오지 않는다
- RN 핵심 컴포넌트 15개. RN 오버레이 컴포넌트는 v2
- 프레임워크 비종속. Expo는 검증 환경이다

## 하지 않는 것

- 웹 컴포넌트와 웹 패키지
- Storybook, MCP 서버, 자체 CLI, shadcn 레지스트리
- 폰트 패밀리 · 컴포넌트 소스 · 컴포넌트 치수의 앱 단위 변경

## 문서

- 스펙: [docs/design-system-spec.md](docs/design-system-spec.md). 토큰 구조, 컴포넌트 API 계약, 수용 기준이 여기 있다. 현재 기준은 R29 개정이다. 상단 "R21 개정 요약"~"R29 개정 요약"과 Constraints 아래 "알려진 동작(v1)"을 먼저 읽는다. **(R29 폐기)** 표시가 붙은 웹 조항은 기록으로만 남아 있다
- 결정 대기 1건(R25 보류): 사용률 막대(Progress)처럼 데이터 값 number prop을 열지(C-14 · AC-15와 부딪힌다) 사용자가 판단한다. 지금 열린 number prop 은 줄 수 배치 지시인 Text `numberOfLines` 하나다
- 결정 근거: [docs/decisions-r21.md](docs/decisions-r21.md), [docs/decisions-r22.md](docs/decisions-r22.md)(C-5b 색 재선언), [docs/decisions-r23.md](docs/decisions-r23.md)(C-5c 연기와 여는 조건), [docs/decisions-r25.md](docs/decisions-r25.md)(첫 RN 소비 앱 반영), [docs/decisions-r26.md](docs/decisions-r26.md)(base 토스풍), [docs/decisions-r27.md](docs/decisions-r27.md)(웹 컴포넌트 5종), [docs/decisions-r28.md](docs/decisions-r28.md)(C-5c · 어휘 · Link · Callout · Stepper), [docs/decisions-r29.md](docs/decisions-r29.md)(웹 제거 · C-5d 밀도 · 앱 색 토큰 · 진한 채움 · Divider · Icon). 스펙 본문은 결과만 싣고 대안 비교·조합 검증은 여기 있다. 닫힌 결정을 다시 열지 않는다
- 구현 계획: [docs/plan.md](docs/plan.md). 토큰 인벤토리·값, 컴포넌트 축 매트릭스, `Contracts<P>`, 패키지 구성, 태스크와 AC 매핑이 여기 있다. §1 ~ §5 의 웹 서술은 역사 기록이다. 스펙은 개정(R) 때만 고친다. 구현 중에는 고치지 않고 스펙과 어긋나는 지점을 plan.md §9에 모은다
- 계획 검증: [docs/plan-verification.md](docs/plan-verification.md). 구현 착수 전 계획을 검증한 기록이고 결과는 plan.md 에 반영돼 있다
- 게이트 기록: [docs/gate-c19.md](docs/gate-c19.md). NativeWind v5 에서 되는 것과 안 되는 것의 실측 9항목, 고정한 버전, AC-23 웹·RN 비교가 여기 있다
- 구현 노트: [docs/implementation-notes.md](docs/implementation-notes.md). 완료 상태와 버전별 publish 이력, 계획과 갈린 지점(N-n), 구현 중 확인한 사실(F-n), 남은 일(§4)이 여기 있다. 계획을 다시 읽기 전에 이걸 먼저 본다
- 작업 기록: [docs/works/README.md](docs/works/README.md). 작업 하나에 딸린 기록(끝남 기준 원본 · 결정 로그 · handoff)은 `docs/works/<영역>/<작업>/` 에 쓰고 상태 표를 고친다. 위 장기 문서는 `docs/` 에 그대로 둔다

## 현재 코드 상태

- `packages/tokens` — DTCG 소스 3계층 + 빌드 + 계약 타입
- `packages/native` — 컴포넌트. NativeWind · react-native-css peer 는 게이트를 통과한 정확한 버전으로 고정한다(gate-c19 "고정한 버전"). lucide 아이콘은 아이콘별 경로로 import 한다. 목록 import 는 Metro 가 아이콘 전체를 번들에 넣는다(구현 노트 F-22)
- `apps/verify-expo` — 게이트 · RN 검증 앱. Icon `svg` 통로를 검증하려고 `lucide-react-native` 를 `dependencies` 로 갖고, 버전은 native 와 정확히 같게 둔다
- 검증 화면 스크린샷은 `docs/assets/` 에 있다. 웹 스크린샷도 스펙 · 게이트 기록이 가리키므로 지우지 않는다
- `pnpm verify:pack` 은 lockfile 없이 설치해 새 의존성을 끌어온다. 혼자 실패하면 ESM 전용 패키지부터 본다(구현 노트 F-33)
- 명령: `pnpm -r build` · `pnpm -r test` · `pnpm verify:pack`(타르볼 설치 재검증) · `pnpm version:set <v>`. Node 22 에서 돌린다(2026-11-29 확인한 버전은 `v22.23.3`)
- 배포: npm `@eeennsu/{tokens,native}` 두 패키지를 lockstep 으로 함께 낸다. `@eeennsu/web` 은 더 내지 않는다. publish 와 `npm deprecate` 는 에이전트가 하지 않고 사용자가 자기 터미널에서 한다. publish 직전에 `npm login`, `pnpm -r publish --access public` 은 패키지마다 브라우저 2FA 인증을 요구한다(구현 노트 F-17 · F-29)
- 토큰 산출물(`packages/*/themes/*.css`, `packages/tokens/src/generated`, `src/brands`)과 `dist`는 **추적한다**. 손으로 고치지 않는다 — 빌드가 덮고 테스트가 잡는다
- RN 다크는 OS 설정만 따른다. NativeWind v5 가 `.dark` 와 `:root:not(.light)` 를 해석하지 못해서다(R24). 그래서 native 래퍼가 다크 블록(`@media (prefers-color-scheme: dark) { :root }`)을 따로 낸다. 토큰 CSS 에 없고 native 래퍼만 내는 것은 이 밖에 **배수** line-height(plan D-31), `.tabular-nums` 의 RN 선언(N-17), `--font-sans: Pretendard`(R26), `--font-mono: JetBrainsMono`(R28)다. RN 소비 앱은 `Pretendard` 글꼴을 등록해야 하고, `font-mono` 를 쓰면 `JetBrainsMono` 도 등록한다(구현 노트 N-18 · F-32)
- `packages/native` 의 `react` · `react-native` devDependency 는 검증 앱과 **정확히 같은 버전**이어야 한다. 어긋나면 pnpm 격리 레이아웃에서 React 가 두 벌이 되어 검증 앱이 "Invalid hook call" 로 죽는다(구현 노트 N-11)
