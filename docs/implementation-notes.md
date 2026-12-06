# 구현 노트

[plan.md](plan.md) 를 실행하면서 계획과 갈린 지점, 구현 중 확인한 사실을 모은다.
스펙 내부 불일치는 plan.md §9 에 있고 이 문서는 **계획 ↔ 구현** 사이만 다룬다.

- 기준일: 2026-11-29
- 진행: **Phase 0 ~ Phase 7 완료.** 2026-09-24 `@eeennsu/tokens` · `web` · `native` `0.1.0` 을 npm 에 publish 했다
- v1 이후: 2026-09-24 RN 컴포넌트 4개(Textarea · Label · Badge · Box)를 더한(N-16) `0.2.0` 을 **같은 날 npm 에 publish 했다**(`latest`)
- v1 이후 두 번째: 2026-09-25 Chip · Icon 과 RN 보정 · 글자 대비를 담은(N-17, 스펙 R25) `0.3.0` 을 **같은 날 npm 에 publish 했다**(`latest`)
- v1 이후 세 번째: 2026-09-25 base 를 토스 앱 인상을 참고한 값으로 바꾼(N-18, 스펙 R26) `0.4.0` 을 **2026-09-26 npm 에 publish 했다**(`latest`). spendback 이 0.4.0 으로 올라갔다
- v1 이후 네 번째: web · native 패키지 README 에 `## 소비 규칙` 을 실은 `0.4.1` 을 **2026-10-21 npm 에 publish 했다**(`latest`, 코드 무변경). spendback 이 0.4.1 로 올라갔다. my-agent-setup 의 design-flow 라우터가 설치본의 이 절을 읽는다
- v1 이후 다섯 번째: 웹 전용 컴포넌트 5개(Tabs · Table · CodeBlock · Prose · Collapsible)를 더한(N-19, 스펙 R27) `0.5.0` 을 **2026-10-25 npm 에 publish 했다**(`latest`). 구분선은 사용자 위임으로 지금 값을 받아들였다(N-19)
- v1 이후 여섯 번째: 모서리 4개 · 표면 관계 재선언 통로(C-5c 열림), 상태색 · 굵기 · 간격 · 큰 제목 · `font-mono` 어휘, Link · Callout · Stepper(웹 · native)와 Collapsible · Prose · Table 보정을 담은(N-20, 스펙 R28) `0.6.0` 을 **2026-11-17 npm 에 publish 했다**(`latest`). web 은 E409 로 한 번 막힌 것처럼 보였으나 이미 staged 상태였고 약 1분 뒤 보였다(F-39)
- v1 이후 일곱 번째: 웹 패키지 · verify-next · verify-vite 를 레포에서 빼고(마지막 웹 소스는 태그 `web-final-0.6.0`, 2026-11-29 원격에 push) 밀도 통로(C-5d) · 앱 색 토큰 · 진한 채움 · Divider · Icon `variant` · `svg` 를 담은(N-21, 스펙 R29) `0.7.0` 을 **2026-11-29 npm 에 publish 했다**(`latest`). 같은 날 `@eeennsu/web` 을 deprecate 했다(`0.6.0` 은 경고와 함께 여전히 설치된다)

## 1. 완료 상태

| Phase | 태스크 | 상태 | 증거 |
|---|---|---|---|
| 0 | T-0 레포 부트스트랩 | 완료 | `pnpm install` · `pnpm -r build` · `pnpm -r test` 통과 |
| 1 | T-T1 ~ T-T5 tokens | 완료 | `packages/tokens` 테스트 53개 |
| 2 | T-W0 웹 선확인 | 완료 | [gate-c19.md](gate-c19.md) "웹 선확인" |
| 2 | T-W1 ~ T-W8 web | 완료 | `packages/web` 테스트 67개 (타입 테스트 포함) |
| 3 | T-V1 verify-next | 완료 | Playwright 16개 |
| 3 | T-V2 verify-vite | 완료 | Playwright 5개 |
| 3 | T-V3 pack 설치 | 완료 | `pnpm verify:pack` |
| 4 | T-G1 `apps/verify-expo` 생성 | 완료 | [gate-c19.md](gate-c19.md) "T-G1" |
| 4 | T-G2 게이트 실행 | 완료 | jest + [gate-c19.md](gate-c19.md) 9항목. (7) 기기 확인 2026-09-08 |
| 5 | T-N0 native 래퍼 다크 · 배수 line-height | 완료 | `packages/native/themes/*.css`, tokens 테스트 58개 |
| 5 | T-N1 ~ T-N4 native | 완료 | `packages/native` 컴포넌트 5개, 테스트 22개(타입·dist) |
| 6 | T-R1 verify-expo 화면 · 테스트 | 완료 | jest 31개(게이트 20 + DS 10 + smoke 1) + 화면 비교 |
| 7 | T-P1 publish | 완료 | npm `0.1.0` 3패키지. 새 Next 프로젝트에서 npm 설치로 AC-16 화면 확인 |
| v1 이후 | RN Textarea · Label · Badge · Box (N-16) | 완료 · `0.2.0` publish(2026-09-24) | `packages/native` 테스트 24개, verify-expo jest 39개(DS 18) |
| v1 이후 | Chip · Icon, RN 눌림 · 누름 영역 · 포커스 · placeholder · 고정폭 숫자 · 아이콘별 import, 글자 대비 (N-17, R25) | 완료 · `0.3.0` publish(2026-09-25) | tokens 67 · web 79 · native 26 · verify-expo 50 |
| v1 이후 | base 토스풍 — 색 · 글자 스텝 · 모서리 · Card · 채움 입력 칸 · RN 글꼴, `fg.brand`, twMerge 정적 색 (N-18, R26) | 완료 · `0.4.0` publish(2026-09-26) | tokens 69 · web 79 · native 26 · verify-expo 50 · verify-next 18 · verify-vite 5 |
| v1 이후 | 웹 Tabs · Table · CodeBlock · Prose · Collapsible, `/components` 검증 화면 (N-19, R27) | 완료 · `0.5.0` publish(2026-10-25). 구분선 받아들임 | tokens 72 · web 129 · native 26 · verify-expo 50 · verify-next 37(+2 건너뜀) · verify-vite 5. `pnpm verify:pack` 통과 |
| v1 이후 | 모서리 · 표면 관계 재선언(C-5c), 상태색 · border.surface · 굵기 · 간격 · 큰 제목 · font-mono, Link · Callout · Stepper(웹 · native), Collapsible · Prose · Table 보정 (N-20, R28) | 완료 · `0.6.0` publish(2026-11-17) | tokens 83 · web 181 · native 34 · verify-expo 75 · verify-next 47(+2 건너뜀) · verify-vite 5. `pnpm verify:pack` 통과 |
| v1 이후 | 웹 제거, tokens 웹 계약 제거, C-5d 밀도 · 앱 색 토큰 · `bg.success`/`warning`/`info` · 간격 9 · 10, Divider · Icon `soft` · `svg` · Text `numberOfLines` (N-21, R29) | 완료 · `0.7.0` publish · web deprecate(2026-11-29) | tokens 84 · native 34 · verify-expo 105. `pnpm verify:pack` 통과. web · verify-next · verify-vite 는 없다 |

수동 확인 상태:

1. AC-16 의 "비밀번호 자동완성 제안 UI"(브라우저 크롬이라 자동 단언 불가) — **남아 있다.** DOM 쪽 근거(`<form>` + `autocomplete="current-password"`)는 Playwright 가 본다
2. ~~게이트 (7) 기기 화면 확인~~ — **완료(2026-09-08).** [gate-c19.md](gate-c19.md) (7) 절
3. ~~AC-23 웹·RN 화면 비교~~ — **완료(2026-09-08).** `docs/assets/ac23-{web,rn}-{light,dark}.png` 네 장. 색(브랜드 초록 · danger 빨강) · 카드 표면 · 간격 순서가 같고, `mt-6` 를 준 버튼만 양쪽에서 같은 만큼 내려간다
4. ~~T-P1 npm 설치 화면 확인~~ — **완료(2026-09-24).** `create-next-app@16.3.6`(Tailwind) 빈 프로젝트에 `pnpm add @eeennsu/web` 으로 npm 에서 설치하고,
   전역 CSS 를 `@import "@eeennsu/web/themes/base.css"` 한 줄로 바꾼 뒤 AC-16 로그인 화면을 작성했다.
   `next build`(타입 검사 포함) 통과, `postcss.config.mjs` · `next.config.ts` 는 생성 원본과 diff 0.
   Playwright 로 `<form>` · `autocomplete` · `type="button"` · Enter 무동작 · `onClick` 오류 표시를 확인했고
   화면은 `docs/assets/ac16-npm-{light,dark}.png` 두 장이다
5. ~~R27 구분선 확인(decisions-r27 19)~~ — **완료(2026-10-24).** `out/r27-dividers/{light,dark}.png` 를 보이고 권장안(지금 값 그대로)대로 진행하라는 사용자 위임을 받았다(N-19)

## 2. 계획과 갈린 지점

### N-1. 생성 TS 는 `src/` 에 두고 `tsc` 가 컴파일한다

plan §5.1 은 tokens `dist/` 를 "tsc + 생성 JS" 로 적었다. 구현은 빌드가 **TypeScript 소스**
(`src/generated/values.ts`, `src/brands/<brand>.ts`)를 생성하고 `tsc` 가 `dist` 로 컴파일한다.

이유: `exports` 가 `./dist/brands/base.d.ts` 를 가리키므로 `.d.ts` 가 필요한데, 빌드가 JS 를 직접
쓰면 `.d.ts` 도 직접 만들어야 한다. 소스를 생성하면 타입 정의가 같은 실행에서 나온다(AC-18).

### N-2. 스냅샷 대상은 커밋된 산출물 자체다

plan T-T2 는 "스냅샷 테스트가 CSS 2개 + JS 3개를 고정" 이라고 했다. 구현은 vitest
`toMatchFileSnapshot` 으로 **커밋된 산출물 파일** 을 스냅샷 대상으로 삼는다
(`packages/tokens/tests/build-output.test.ts`). 별도 `__snapshots__` 사본을 두면 같은 내용이
세 곳(소스 · 산출물 · 스냅샷)에 생기고, 토큰 값 하나를 바꿀 때 리뷰할 diff 가 두 배가 된다.

### N-3. `prebuild` 를 두지 않는다

plan T-T2 는 web·native 의 `prebuild` 가 tokens 빌드를 호출한다고 했다. 실제로 넣어 보니
`pnpm -r build` 가 web 과 native 의 `prebuild` 를 **동시에** 돌려 두 프로세스가
`packages/tokens/themes/*.css` 를 같이 쓴다. 내용이 같아도 동시 쓰기는 파일이 찢어질 수 있다.

pnpm 이 의존성 그래프대로 tokens → web → native → apps 순서로 돌리므로 `prebuild` 없이도
순서가 보장된다. 단독 `pnpm --filter @eeennsu/web build` 는 토큰을 다시 만들지 않는데,
산출물이 소스와 어긋나면 tokens 테스트가 잡는다.

### N-4. 웹 `ref` 는 엘리먼트를 그대로 넘긴다

plan §4.8 · C-17 의 계약 타입(`Ref<FocusHandle>`)은 그대로다. 구현이 `useImperativeHandle` 로
핸들을 만들지 않고 DOM 엘리먼트를 넘긴다 — `HTMLElement` 가 `FocusHandle` 을 구조적으로 만족한다.

이유는 실측이다. 구성한 핸들을 넘기면 Base UI Tooltip 이 DS Button 을 앵커로 쓸 때 floating-ui 가
앵커에서 `getBoundingClientRect` 를 찾지 못해 위치 계산이 예외로 끝난다(plan §4.3 은 "React 19 에서
ref 가 일반 prop 이라 주입할 수 있다"까지만 보고 주입된 값의 **형태**를 보지 않았다).

C-17 은 "핸들에서 DOM 노출로 넓히는 변경은 소비자 무영향(추가적)" 이라고 못박았으므로 방향은 맞다.
RN 은 `TextInput` · `Pressable` 인스턴스에 `focus`/`blur` 가 있으므로 같은 방식이 되는지 T-N3 에서 본다.

### N-5. Button `onClick` 을 감싼다

계약은 `onClick?: () => void` 다. DOM 핸들러로 그대로 넘기면 런타임에는 이벤트 객체가 들어가
`onClick={setOpen}` 같은 코드가 이벤트를 상태에 넣는다. 타입은 막아도 값은 새므로 인자 없이 감싼다.

### N-6. tokens 테스트 러너 구성

plan §5.5 는 러너 2개(Vitest · Playwright)를 말한다. 그대로다. 다만 Playwright 는 `packages/*` 가
아니라 검증 앱 안에 있고 `pnpm -r test` 가 둘 다 돌린다.

### N-7. `lightningcss` 고정을 `overrides` 가 아니라 직접 의존성으로 했다

plan §2.1 은 `apps/verify-expo/package.json` 에 `"overrides": { "lightningcss": "1.30.1" }` 를 넣으라고
했다. **pnpm workspace 는 멤버 패키지의 `overrides` 필드를 읽지 않는다** — 루트 `pnpm.overrides` 만
먹고, 루트에 넣으면 웹 쪽 Tailwind 가 쓰는 lightningcss 까지 같이 묶인다.

`lightningcss` 는 `react-native-css` 의 **peer** 라(`>=1.27.0`) 검증 앱의 정확 버전 devDependency 로
두면 같은 고정 효과가 나고 범위가 앱 안에 갇힌다. 그렇게 했다.

### N-8. 게이트 스텁이 `bg-brand` 한 줄이 아니다

plan v2 F-14 는 `packages/native/dist/_gate-stub.js` 를 `className="bg-brand"` 문자열 1줄로 적었다.
구현은 게이트가 쓰는 클래스 어휘 전체를 담는다 — (5) 의 `text-xl`, (6) 의 `bg-danger` 처럼
`bg-brand` 말고도 생성돼야 하는 클래스가 있기 때문이다.

(3) 의 격리 판정은 약해지지 않는다. **스텁에만 있고 앱 소스에는 없는 클래스**(`mt-6` · `text-fg-muted` ·
`bg-danger`)로 판정하고, 스텁에도 앱에도 없는 클래스(`bg-surface-hover` 등)가 생성되지 않는 것을
음성 대조로 함께 단언한다.

### N-9. 게이트 판정 (a) 에 `Appearance` 모킹이 필요했다

plan §2.1 은 판정 (a) 를 "jest-expo + RNTL 의 `toHaveStyle`" 로만 적었다. 실제로는 그 위에
**`NativeAppearance` 모킹**이 필요하다 — jest-expo 에는 그 TurboModule 이 없어
`Appearance.setColorScheme` 이 no-op 이고 `getColorScheme()` 이 항상 `null` 이다.

모킹 없이 돌리면 (2) 와 (4) 가 NativeWind 의 실제 동작과 무관하게 전부 실패로 보인다.
`apps/verify-expo/jest.setup.js` 와 `tests/color-scheme.ts` 가 그 장치이고 T-R1 도 같은 것을 쓴다.

### N-10. native 만 `moduleResolution: "bundler"` 다

tokens · web 은 `NodeNext` 인데 `packages/native/tsconfig.json` 만 `module: "ESNext"` +
`moduleResolution: "bundler"` 다. `react-native-css` 가 내는 `.d.ts` 가 확장자 없는 상대 import
(`export * from "./runtime"`)를 쓰는데 그 패키지의 `dist/typescript/module/package.json` 이
`"type": "module"` 이라 NodeNext 해석에서 풀리지 않는다 — `useCssElement` 가 "없는 export" 가 된다.

RN 소비자는 Metro 로 번들하므로 bundler 해석이 실제 런타임과도 맞다. 우리 소스는 상대 import 에
`.js` 를 그대로 붙여 두므로 산출물은 두 해석 어느 쪽에서도 유효하다.

### N-11. native 는 `react` · `react-native` 를 검증 앱과 **정확히 같은 버전**으로 고정한다

`packages/native` 의 devDependency 를 `react@19.2.3` · `react-native@0.86.3` · `react-native-css@3.0.7`
로 못 박았다. 범위(`^19.2.0`)로 두면 pnpm 이 19.2.8 을 깔고, 격리 레이아웃에서
`packages/native/node_modules/react` 와 `apps/verify-expo/node_modules/react` 의 realpath 가 갈린다.
그러면 검증 앱이 DS 컴포넌트를 렌더할 때 React 가 두 벌이라 "Invalid hook call" 로 죽는다.

버전을 맞추면 세 패키지가 같은 `.pnpm` 디렉터리를 가리켜 한 벌이 된다. C-19 고정 정책과도 방향이 같다
— 게이트가 고정한 조합으로 개발한다.

### N-12. RN Icon 은 색을 `className` → `color` prop 으로 옮긴다

웹 Icon 은 `currentColor` 로 글자색을 상속하지만 RN 에는 `currentColor` 도, View → Text 색 상속도 없다.
그래서 `react-native-css` 의 `useCssElement` 로 `{ className: { target: false, nativeStyleMapping:
{ color: "color" } } }` 매핑을 걸어 클래스의 색만 lucide `color` prop 으로 넘긴다.
호출부는 웹과 같은 `text-fg-on-brand` 를 쓴다(§9 S-17, AC-25).

같은 이유로 **Button 이 variant 를 표면(Pressable)과 전경(라벨 Text) 둘로 쪼갠다.** 웹은 버튼 하나에
`bg-brand text-fg-on-brand` 를 같이 얹지만 RN 은 라벨 Text 가 색을 따로 받아야 한다.
결과: 소비자가 Button `className` 에 글자색 클래스를 주면 웹은 라벨이 바뀌고 RN 은 안 바뀐다.

### N-13. RN Input 에는 `placeholder:` 변형이 없다

웹 Input 의 기본 클래스에는 `placeholder:text-fg-muted` 가 있지만 RN 쪽은 뺐다.
`react-native-css` 가 `placeholder:` 를 `placeholderTextColor` 로 옮기지 않는다.
v1 RN 은 플랫폼 기본 placeholder 색을 쓴다.

### N-14. 검증 앱 jest 설정 2건 — ESM 패키지와 `.mjs`

`lucide-react-native` 와 `@eeennsu/*` 는 ESM 단일 출력(plan D-22)이라 jest-expo 의
`transformIgnorePatterns` 허용 목록에 넣어야 한다. 그리고 lucide 는 `react-native` 조건에서
`.mjs` 를 내주는데 jest-expo 의 transform 은 `^.+\.[jt]sx?$` 라 `.mjs` 를 건드리지 않는다.
두 줄을 `apps/verify-expo/jest.config.js` 에 넣었다.

`workspace:*` 심링크로 쓸 때는 DS 패키지 경로가 `node_modules` 밖이라 첫 번째 문제가 안 보이고,
**타르볼 설치(verify:pack)에서만 드러난다.** RN 소비자가 jest 를 쓴다면 같은 한 줄이 필요하다.

### N-15. 게이트 CSS 와 앱 CSS 를 분리했다

T-R1 이 `apps/verify-expo/global.css` 에 AC-26 용 `:root` 재선언을 넣으면서, 같은 파일을 컴파일하던
게이트 테스트의 기준값이 흔들렸다. 게이트는 `tests/fixtures/gate-global.css`(래퍼 import 한 줄)를,
T-R1 은 실제 `global.css` 를 쓴다.

컴파일 기준점도 다르다 — 게이트는 존재하지 않는 base 로 자동 소스 탐지를 막아 `@source "../dist"` 만
남기고(그래서 (3) 이 격리 판정이 된다), T-R1 은 앱 루트를 base 로 줘서 Metro 빌드와 같은 조건으로 본다.

### N-16. v1 이후 RN 컴포넌트 4개를 더했다 — Textarea · Label · Badge · Box

계획은 RN 을 핵심 5개(AC-20)에서 멈추고 나머지를 v2 로 넘겼다. 첫 RN 소비 앱(spendback)의 입력 폼에
여러 줄 입력 · 가시 라벨 · 태그가 바로 필요해서, **웹에 계약이 이미 있고 누름 갈래가 없는 4개**만 먼저 옮겼다.
오버레이 · Form · ButtonGroup 은 그대로 v2 다.

계약(`Contracts<P>`)은 한 줄도 바꾸지 않았다. `nativeComponents` 목록만 9개로 늘렸고, 맵 테스트(C-17)가
네 컴포넌트의 prop 이 웹과 같은지 함께 본다. 구현하면서 정한 것:

- **Label ↔ 컨트롤 연결**: 스펙 C-13 의 "RN 은 `nativeID` / `accessibilityLabelledBy` 로 매핑" 을
  Label `nativeID = htmlFor + "-label"`, Input · Textarea `accessibilityLabelledBy = id + "-label"` 로 구현했다.
  컨트롤이 자기 `id` 를 이미 `nativeID` 로 쓰므로 Label 은 접미어를 붙인 다른 이름을 갖는다.
  `accessibilityLabelledBy` 는 **Android 전용**이고 iOS 는 컨트롤의 `accessibilityLabel`(필수 `label`)만 읽는다.
  기존 Input 도 `id` 를 주면 이 속성이 붙는다(추가적 변경)
- **RNTL 의 이름 계산이 바뀐다**: 연결이 있으면 RNTL 은 ARIA 처럼 연결된 Label 텍스트를 접근성 이름으로 삼고
  `accessibilityLabel` 은 무시한다. Label 텍스트와 `label` 이 다르면 `getByLabelText(label)` 이 못 찾는다
- **라벨을 눌러도 컨트롤에 포커스되지 않는다**: 웹 `<label for>` 의 기본 동작에 해당하는 것이 RN 에 없다
- **Textarea**: `size` → `numberOfLines` 3 / 5 / 8 (plan D-14). `numberOfLines` 는 RN 0.86 에서 iOS · Android
  네이티브 뷰 둘 다에 넘어간다. Android 가 여러 줄 입력의 글자를 세로 가운데에 두므로 `textAlignVertical="top"` 을 준다
- **Badge**: Button 과 같이 표면(View)과 전경(Text)으로 쪼갠다(N-12). RN 에 인라인이 없어 세로 방향 부모 안에서
  부모 폭으로 늘어난다(웹도 Stack 안에서는 같다). 줄이려면 소비자가 `className="self-start"` 를 준다 —
  기본값으로 넣으면 `align="center"` 인 가로 Stack 에서 세로 가운데 정렬이 깨진다
- **Box**: `View` + `className`. RN `View` 는 원래 세로 flex 라 웹 `div` 와 달리 자식이 가로 폭으로 늘어난다
- **게이트 (3) 음성 대조**: `rounded-full` 을 Badge 가 쓰게 되어 "생성되지 않아야 할 클래스" 목록에서
  양성 쪽으로 옮기고 `rounded-sm` 으로 바꿨다
- 검증 앱 화면을 웹과 같은 구성(Label + `id`, Box 색 견본)으로 바꿨다. 보이는 모양은 그대로다.
  **기기 화면 확인은 하지 않았다** — jest 가 스타일 값과 접근성 연결을 본다

### N-17. v1 이후 두 번째 — Chip · Icon 과 RN 보정 (0.3.0)

첫 RN 소비 앱 spendback 의 입력 폼과 디자인 검증에서 나온 것을 담았다. 스펙 R25, 대안 비교는
[decisions-r25.md](decisions-r25.md) 다. N-16 과 달리 계약이 늘었다 — `Contracts<P>` 에 `Chip` · `Icon`,
`IconName` 에 4개, 키 목록이 웹 16 · RN 11 개다. 맵 테스트(C-17)가 두 플랫폼의 대칭을 그대로 본다.

- **Chip**: 웹은 Base UI Button + `aria-pressed`, RN 은 Pressable + `accessibilityState.selected`.
  Button 처럼 표면과 전경을 쪼갠다(N-12). 크기는 하나(component 토큰 `chip`: px 4 · py 2 · text sm ·
  radius full, 높이 38). RN 라벨은 글자 크기 설정을 끝까지 따른다 — 처음에는 1.5배에서 잘랐는데 WCAG 1.4.4 에 못 미치고
  Button 과 어긋나 뺐다(DS 재검증 DS-002)
- **Icon**: 내부 아이콘을 `Glyph`(Button · Dialog · Drawer 안, 웹은 `currentColor` 상속과 `spin`)로 이름을
  바꾸고, 공개 `Icon` 을 따로 둔다. 공개 Icon 은 색을 상속하지 않고 `tone` 으로 갖는다 — RN 에 상속이 없어서다.
  RN 은 `Frame`(View 하나)이 svg 를 감싸고 `className` 을 View 에 붙인다 — 배치 · 변형 · 투명도는 View 에 한 번, 색만 lucide
  `color` 로 간다(`nativeStyleMapping`). 두 번 고쳤다. 처음에는 클래스를 안쪽 svg 에 붙여 배치가 웹과 갈렸고(DS 검증 DS-001),
  View 를 없애고 svg 에 붙이자 lucide 가 style 을 도형마다 펼쳐 `rotate-*` 가 렌더 중 던지고 `opacity-*` 가 세 번 곱해졌다
  (DS 재검증 DS-001, F-27). 접근성 속성도 View 에만 있다. 그림 크기는 `size` prop 이 정한다(알려진 동작 20).
  `label` 이 빈 문자열이면 꾸밈으로 본다
- **눌림 표시**: Button · Chip 에 `active:opacity-80`. RN 은 react-native-css 가 Pressable 의 onPressIn/Out 으로 푼다.
  처음에는 `active:bg-*-hover` 였는데 소비자가 `bg-danger` 를 준 버튼이 누를 때만 파래졌다(DS 검증 DS-003). 웹도 같은 클래스다
- **누름 영역**: RN Button sm `hitSlop` 위아래 9, md 3, lg 없음, Chip 5. 가로는 최소 폭 `min-w-12`(DS 검증 DS-004).
  모양(D-6 높이)은 그대로다
- **입력 포커스 · placeholder**: RN Input · Textarea 의 `controlBase` 에 `focus:border-border-focus`(plan D-9, 0.2.0 누락).
  `invalid` 는 `border-danger focus:border-danger` 라 포커스 중에도 danger 다. placeholder 는 DS 안의 `StyledTextInput` 이
  `placeholderClassName="text-fg-muted"` 를 `placeholderTextColor` 로 옮긴다(N-13 해소. 0.2.0 까지 플랫폼 기본 hint 색,
  AppCompat 라이트 흰 표면 위 약 2.7:1)
- **고정폭 숫자**: native 래퍼 끝(`@source` 앞)에 `.tabular-nums { -rn-font-variant: tabular-nums; }`(F-21)
- **번들 크기**: RN Icon 이 `lucide-react-native/icons/<이름>` 에서 하나씩 import 한다(F-22).
  dist 검사 테스트가 목록 파일 import 를 막는다
- **글자 대비**: base 다크 `fg.on-brand` · `fg.on-danger`, bakery 다크 `fg.on-danger` 를 gray-950 으로(F-23). bakery 라이트는
  `fg.on-brand` 를 gray-950, `bg.brand-hover` 를 amber-500 으로(흰 글자 3.2:1 이었다, DS 검증 DS-002). plan §3.3 표도 고쳤다 —
  값은 계약이 아니다(이름만 계약, C-5b). tokens `tests/contrast.test.ts` 가 브랜드 × 스킴의 글자 쌍 4.5:1, 포커스 표시와 고른 칩
  채움 3:1 을 본다
- 검증 앱: verify-expo 화면에 칩 3개와 아이콘 4개, 고정폭 숫자를 더했다. jest 에 11개(선택과 칩 패딩 · 눌림과 소비자 배경 ·
  Chip 누름과 비활성 · 누름 영역과 최소 폭 · 포커스 · placeholder · 고정폭 · 아이콘 변형 · 투명도 · 아이콘 색 덮기 · 아이콘 이름 ·
  다크 on-brand(Badge · 고른 칩 · danger 버튼))
- 검증: 작업 과정을 모르는 검증 에이전트가 보고 전용으로 봤다. high 2(DS-001 · DS-002)와 medium 3(DS-003 눌림 색 · DS-004 가로 누름
  영역 · DS-005 기록)을 반영했다. 반영하지 않은 polish 는 decisions-r25.md "열지 않은 것"과 알려진 동작 17~23 에 있다
- 재검증: 새 검증 에이전트(보고 전용)가 high 1(DS-001 RN Icon 변형 · 투명도)과 medium 3(DS-002 Chip 글자 상한 · DS-003 RN
  Input 누름 영역 기록 없음 · DS-004 CLAUDE.md 의 "보류 없음")을 냈고 모두 반영했다. polish 는 스펙 문구(DS-006) · 결정 표(DS-007) ·
  plan 포커스 목록(DS-008) · 웹 고른 칩 hover 테두리(DS-010)를 반영했고, 눌림 대비(DS-005) · RN 비선택 알림(DS-009) · RN 포커스
  굵기(DS-011) · 웹 닫기 버튼(DS-012) · `cursor-pointer` 는 decisions-r25.md 에 이유를 적었다. 재검증 뒤 다시 검증하지는 않았다
- **기기 화면 확인은 하지 않았다** — jest 가 스타일 값과 접근성 속성을 본다

### N-18. v1 이후 세 번째 — base 토스풍 (0.4.0)

spendback 실험(앱 브랜치 `exp/toss-look`, 커밋 `6d7d0d3`)에서 사용자가 채택한 인상을 base 로 옮겼다. 스펙 R26, 대안 비교는
[decisions-r26.md](decisions-r26.md) 다. 계약 타입 · 컴포넌트 API 는 그대로이고 semantic 변수 하나(`--fg-brand`)와 radius 키 하나(`xl`)가 늘었다.

- **토큰 값**: primitive 에 zinc 램프(Tailwind 4.3.3 `theme.css` 복사)와 반 단계 `gray-550` · `blue-550` · `blue-650`. semantic 은 plan §3.3 표.
  base 다크의 on-brand · on-danger 가 다시 흰색이다(진한 채움). `fg.danger` 는 별칭이 아니다 — 토큰 CSS 의 `var()` 는 `border.focus` 하나다
- **글자 스텝 · 모서리**: lg 18/26/600 · xl 22/30/700 · 2xl 28/36/700, radius 8/12/16 + xl 20. native 래퍼의 배수 line-height 는 빌드가 다시 낸다
  (xl 30/22 는 나누어떨어지지 않아 배수가 `1.3636…` 이고 RN 이 30 으로 그린다)
- **Card**: `bg-surface rounded-xl p-6`(테두리 · 그림자 제거, `card.shadow` 토큰 삭제). Dialog 는 `rounded-xl`
- **입력 칸 · 칩**: 웹 · RN `controlBase` 가 `bg-surface-muted border-transparent`, 고르지 않은 Chip 이 `border-transparent bg-surface-muted`.
  테두리 1px 은 남아 높이(D-6)를 맞춘다. 이때 F-28 이 드러났다
- **RN 글꼴**: native 래퍼가 `@theme { --font-sans: Pretendard; }` 를 더 낸다(값은 토큰 `$extensions["ds.native"]`).
  native Text · Button 라벨 · Chip 라벨 · Badge · Label · Input · Textarea 가 `font-sans` 를 갖는다. spendback 실험은 같은 내용을 pnpm patch 로 먼저 해 봤다
- **소비 앱의 RN 글꼴 등록**(C-7b, 폰트 파일 미동봉): 패밀리 이름 `Pretendard`, 무게 400 · 600 · 700(500 도 넣으면 소비자 `className` 에 안전하다).
  Pretendard 는 SIL OFL 1.1 이다(npm `pretendard` 의 `dist/public/static/*.otf`)
  - RN CLI Android: `android/app/src/main/res/font/` 에 `pretendard_regular.otf` 같은 소문자 이름으로 넣고, 같은 폴더의 `pretendard.xml` 에
    `<font-family xmlns:app="http://schemas.android.com/apk/res-auto">` + 무게별 `<font app:fontStyle="normal" app:fontWeight="400" app:font="@font/pretendard_regular" />`.
    `MainApplication.onCreate` 에서 `ReactFontManager.getInstance().addCustomFont(this, "Pretendard", R.font.pretendard)`
    (`com.facebook.react.common.assets.ReactFontManager`). RN 이 `fontWeight` 로 무게를 고른다. spendback 에서 에뮬레이터로 확인했다
  - Expo: `expo-font` 로 같은 이름을 등록한다. 무게별 등록 방법은 SDK 문서를 따른다 — **확인하지 않았다**. verify-expo 는 글꼴을 등록하지 않아
    기기에서는 시스템 글꼴로 떨어진다(jest 는 `fontFamily: "Pretendard"` 스타일 값만 본다)
- **검증**: tokens 69(대비 쌍 3개 · native 글꼴 줄 · twMerge 정적 색 추가), web 79, native 26, verify-expo 50, verify-next 18, verify-vite 5.
  verify-expo 게이트 테스트의 색 · 크기 값을 R26 으로 바꿨다(게이트의 메커니즘 판정은 그대로)
- 테스트는 Node 22 에서 돌린다. Node 20 으로 web 테스트를 돌리면 jsdom 30 이 쓰는 undici 가 `webidl.util.markAsUncloneable` 없이 죽어 79 개 중 18 개만 돈다
  (루트 `engines` 가 `>=22.12.0` 이다)
- 기기 화면: publish 전에 로컬 빌드를 spendback 에 넣어, publish 뒤에 npm 0.4.0 을 설치해 두 번 에뮬레이터(Android 16 · S24+ 해상도)로 봤다.
  앱이 색 · 글자 · 모서리를 하나도 덮지 않은 상태로 실험 화면과 같다(라이트 · 다크). 기록은 spendback `docs/DESIGN.md` 1.7

### N-19. v1 이후 다섯 번째 — 웹 Tabs · Table · CodeBlock · Prose · Collapsible (0.5.0)

첫 웹 소비 앱 amulator 학습 사이트가 챕터 화면에 쓸 범용 UI 다섯 개를 요청했다. 스펙 R27, 대안 비교는 [decisions-r27.md](decisions-r27.md) 다.
다섯 개 모두 웹 전용이라 RN 은 그대로다. 웹 컴포넌트가 16 → 21 개가 됐고, `nativeComponents` 는 11 개로 변함없다. 새 의존성과 새 semantic 토큰은 없다.
`TabItem` · `TableColumn` · `TableRow` 는 tokens `contracts.ts` 에 두고 `@eeennsu/web` 진입점이 타입으로 다시 내보낸다(pnpm 격리 레이아웃에서는 소비 앱이 tokens 를 직접 import 할 수 없다).

- **Table**: `columns` + `rows`(`{ cells }`) 데이터 방식. 루트 `div` 가 `overflow-x-auto` 와 `tabIndex=0` 을 갖고, `label` 이 있으면 `role="region"` · `aria-label` 과 `<caption>` 이 된다.
  `align="end"` 열은 `text-end tabular-nums` 다. 셀 recipe 는 component 토큰 `table`(px 3 · py 2 · text sm). 구현 중 한 번 고쳤다 — F-30
- **CodeBlock**: `figure` 가 `bg-surface-muted rounded-lg`, 안의 `pre` 가 `font-mono` 와 `p-4`(component 토큰 `codeBlock`). `children` 은 Text 처럼 그대로 렌더한다 — 배열은 줄바꿈 없이 이어 붙고(JSX 보간 `npm i {pkg}` 가 만드는 조각), 줄 배열은 소비자가 `lines.join("\n")` 으로 넘긴다.
  처음에는 `\n` 으로 join 했으나 최종 리뷰 뒤 뺐다(decisions-r27 11).
  `pre` 가 가로 스크롤 영역이라 `tabIndex=0`, `label` 이 있으면 `role="region"` 이다. 서버 컴포넌트다
- **Prose**: 원시 요소를 정적 클래스 문자열의 `[:where(&)_h2]:…` 변형으로 칠한다. 특이성이 0 이라 안에 놓인 DS 컴포넌트와 소비자 클래스가 이긴다.
  recipe 토큰은 두지 않고 `pre` · `th` · `td` 가 CodeBlock · Table 과 같은 값을 쓴다(recipe 일치 테스트가 본다). 서버 컴포넌트다.
  plan §4.9 와 갈린 곳이 하나다 — `th` · `td` 에 `text-sm` 을 더했다. Table 은 `table` 요소에 `text-sm` 이 있는데 Prose 에는 그 요소가 없어 표 글자가 본문(16)보다 작아지지 않기 때문이다(decisions-r27 14 "Table 과 같은 셀 글자").
  plan §4.9 의 `th` · `td` 행 문구를 이에 맞췄다. `whitespace-nowrap` 은 더하지 않는다 — 마크다운 표는 줄을 바꿔도 된다
- **Tabs**: Base UI `Tabs` 위에 `items` 데이터 방식. 값 3종(`value` / `defaultValue` / `onValueChange`)이고 비제어는 첫 항목이다. 활성 탭은 `border-brand` 2px 밑줄이며
  component 토큰 `tabs`(px 4 · py 2 · text md)와 아래 테두리 2px 가 합쳐 높이 42 다. `"use client"`
- **Collapsible**: Base UI `Collapsible` 위에 `label` 트리거 + 꺾쇠. 개폐 3종(`open` / `defaultOpen` / `onOpenChange`)이고 기본 닫힘이다. component 토큰 `collapsible`(px 3 · py 2 · text md · radius md)과
  투명 테두리 1px 로 높이 42 다. 닫힌 패널은 마운트하지 않는다. `"use client"`
- **계약**: `Contracts<P>` 에 다섯 키가 늘었고 C-17 맵 동등성 테스트(`contracts.test-d.tsx`)가 그대로 통과한다. 한 컴포넌트는 `FC<Props>` 하나다(파트를 정적 속성으로 붙이지 않았다).
  `ref` · `as` · `render` · `style` 은 없고, Tabs · Collapsible 만 `label` 이 필수다(C-13)
- **`font-mono`**: Tailwind 기본값으로 남는 것을 알려진 동작 28 로 옮기고 tokens probe 테스트가 `font-mono` · `font-serif` 생성을 본다. `packages/web/README.md` "어휘 위치"에도 한 줄 적었다
- **검증 화면**: verify-next 에 서버 컴포넌트 라우트 `/components` 를 새로 두고 다섯 개와, R25 뒤 화면에 없던 웹 Chip · Icon 을 올렸다(§4 "다음"의 웹 Chip · Icon 항목 해소). 페이지에 `"use client"` 가 없어 Next 빌드와 렌더가 C-4 확인이다.
  `/`(AC-23 스크린샷 화면)는 그대로다. Playwright 는 Tabs · Collapsible 키보드, Table 정렬 · 줄 안 바꿈 · 가로 스크롤, CodeBlock 글꼴 · 채움, Prose 원시 요소와 안의 DS 컴포넌트, Chip · Icon 의 computed style 을 본다
- **검증 결과**(2026-10-24, Node 22): `pnpm -r build` 통과. `pnpm -r test` — tokens 72(69 + 3: probe 의 `font-mono` · Prose `:where` 변형 · `-mb-px`), web 125→129(79 + 46, 최종 리뷰 +4: 컴포넌트 · recipe · 타입 · dist), native 26, verify-expo 50,
  verify-vite 5, verify-next 37 통과 + 2 건너뜀(기존 18 + `/components` 18 + 최종 리뷰 탭 nowrap 1. 건너뛴 2 는 구분선 스크린샷으로 `R27_DIVIDERS=1` 일 때만 돈다). `docs/assets` 는 되돌렸다(F-25).
  `pnpm verify:pack` 통과 — 세 패키지가 `0.5.0` 이고, 타르볼 설치 상태에서 verify-next 37 · verify-vite 5 · verify-expo 50 이 돈다(AC-18 · AC-16 · AC-17 재확인)
- **구분선 확인 — 받아들임(2026-10-24, 사용자 위임으로 권장안).** 아래는 판단 때의 기록이다. `border.default` 는 `surface-muted` 와 같은 값이라 Table · Tabs 의 구분선이 라이트 canvas 위에서 1.12:1 로 약하고 채움 위에서는 사라진다(decisions-r27 19, 알려진 동작 32).
  라이트 · 다크 스크린샷을 `out/r27-dividers/{light,dark}.png` 에 만들었다(`R27_DIVIDERS=1 pnpm --filter verify-next test`, `out/` 은 gitignored). **사용자는 아직 받아들일지 정하지 않았다.**
  받아들이면 decisions-r27 19 를 그대로 둔다. 받아들이지 않으면 `border.default` 값을 올리거나(Card 경계 · Tooltip 테두리도 바뀐다) 구분선 전용 semantic 토큰을 새로 두는 것(C-5b 표면이 는다)이고, 어느 쪽이든 토큰 결정 뒤 Table · Tabs 를 다시 확인한다.
  publish 전에 정한다
- 최종 리뷰에서 고친 것: CodeBlock 이 배열을 join 하지 않는다(decisions-r27 11), Table `label=""` 이 `aria-label` 속성을 내지 않는다, Tabs 가 `onValueChange` 에 문자열만 넘기고 탭 버튼에 `whitespace-nowrap` 을 준다(탭 목록이 넘쳐도 DS 는 스크롤하지 않는다, 알려진 동작 31). 단위 테스트는 web 129, Playwright 는 verify-next 37 이 됐다
- 리뷰에서 미룬 것(막지 않는 지적): Table `th` 의 recipe 일치, Prose 선택자 중 단위 테스트가 존재를 단언하는 것은 일부(나머지는 verify-next 가 본다),
  Prose 의 `rounded-lg` 가 안에 놓인 CodeBlock `pre` 에도 걸리는 것(포커스 윤곽 모서리뿐), 비제어 Tabs 에서 `items` 가 `[]` 에서 채워질 때의 Base UI 개발 경고,
  Tabs · Collapsible 높이 42 가 build-output 높이 테스트에 없는 것, Collapsible · Tabs `className` 병합 테스트가 겨루는 클래스 없이 존재만 보는 것, C-4 단언이 hydration 뒤 가시성만 보는 것
  (`javaScriptEnabled: false` 로 돌리면 서버 HTML 을 직접 증명한다)

### N-20. v1 이후 여섯 번째 — 재선언 통로 · 어휘 · Link · Callout · Stepper (0.6.0)

소비 앱 두 개(spendback · amulator)를 만든 뒤 사용자가 "색 말고는 인상이 구분되지 않는다"고 판단해 나온 요구를 base 에 올렸다. 스펙 R28, 대안 비교는 [decisions-r28.md](decisions-r28.md) 다. C-5c(컴포넌트 내부 형태를 앱 단위로 바꾸는 통로)가 열렸다 —
radius 변수 4개와 표면 관계(`--border-surface` · surface-muted 구분)를 소비 앱이 `:root` 한 블록으로 재선언한다. 웹 컴포넌트가 21 → 24, native 가 11 → 14 개가 됐다(Link · Callout · Stepper 양쪽).
Task 1 ~ 14 는 `main` 위에서 제자리로 진행했고 태스크마다 리뷰를 받았다.

- **토큰 · 어휘(Task 1 · 2)**: 굵기(`font-normal` · `font-semibold` · `font-bold`, `medium` 은 내지 않는다) · 간격 6개(32 ~ 96) · 글자 스텝 3xl · 4xl(36/44 · 48/56) · `font-mono`(JetBrains Mono, native `JetBrainsMono`)를 더했다.
  상태색(success · warning · info 의 fg · subtle 짝)과 `border.surface` 토큰을 더했고 `Tone` 이 7개가 됐다. base 라이트 `fg.success` 는 green-700 → green-800 이다(canvas 위 4.49 → 6.45, 4.5:1 미만이라 올렸다)
- **게이트(Task 3)**: native 가 새 어휘를 해석하는지 4항목을 verify-expo 게이트 테스트로 먼저 쟀다. **네 항목 모두 통과했고 래퍼 우회는 없다.** (1) `:root` 의 `--radius-md` 재선언이 `rounded-md` 에 닿는다(대조군은 12).
  (2) `font-normal` · `font-bold` 가 클래스 순서와 무관하게 400 · 700 이다 — **`fontWeight` 는 문자열이 아니라 숫자로 나온다**(F-35). (3) `font-mono` 가 `JetBrainsMono` 다. (4) `h-64 max-h-96` 이 256 · 384, `text-4xl` 이 48 · 56 이다.
  게이트 CSS 는 소스 감지가 없어 (2)(3)(4)의 클래스에 `@source inline(...)` 을 더했다. 계획의 `"400"` · `"700"` 문구는 숫자로 고쳤다(plan.md Task 3 Step 1)
- **표면 · 모서리(Task 4)**: Card · Input · Textarea · 고르지 않은 Chip 이 `border-border-surface` 를 쓴다. Card · Badge · Chip 모서리는 `rounded-xl` 이다.
  **Badge 는 `border-transparent` 로 남는다** — 스펙과 plan §4.10 이 표면 경계선을 Card · Input · Textarea · 고르지 않은 Chip 에만 준다. 계획 문구가 Badge 에도 준 것은 리뷰에서 되돌렸다
- **Collapsible · Prose · Table(Task 5 · 6)**: Collapsible 에 `disabled` 와 `variant`(`ghost` 기본, `secondary`)를 더했다. **disabled 스타일은 `data-disabled` 선택자가 아니라 prop 으로 준다**(Button 과 같은 방식).
  Base UI 는 disabled 트리거에 네이티브 `disabled` 를 쓰지 않고 `aria-disabled="true"` · `data-disabled` 만 둔다 — tabindex 가 0 이라 **포커스가 간다.** Button 의 네이티브 `disabled` 와 다르다.
  Prose 루트에 `break-keep wrap-break-word`(한국어는 어절 단위로, 줄보다 긴 URL 은 단어 안에서 꺾는다)를 더했고 `a` 에 포커스 윤곽을 줬다. Table 루트가 `overflow-x-auto` 에서 `overflow-auto` 가 돼 `className="max-h-96"` 이면 세로로도 스크롤한다
- **웹 Link · Callout · Stepper(Task 7 · 8)**: Link 는 `href` 가 필수인 `<a>`(쉬는 때 밑줄 없음, hover 때 밑줄). Callout 은 `role="note"` 에 tone 다섯과 `title` · `icon`. Stepper 는 `items` 데이터 방식이다. 제어하는 값은 `value` · `onValueChange` 이고 `reached` 는 표시 상태(C-12)다.
  **지난 단계는 `onValueChange` 가 없어도 항상 "완료"를 알린다** — 숨김 글 `, 완료`(sr-only)다. 스펙 321 · decisions-r28 279 가 버튼 여부와 무관하게 말하는데 브리프에 빠졌던 것을 리뷰가 잡았다
- **native Link · Callout · Stepper(Task 9 · 10)**: Link 는 `href` 대신 `onPress` 를 받는다(`role="link"`). 계획과 갈린 곳이 둘이다 — (1) Callout **제목에 글자 스텝(`steps.md`)을 줬다.**
  계획은 루트에 `text-md` 를 뒀는데 RN Text 는 부모 글자 크기를 상속하지 않아 제목이 RN 기본 크기가 되고 배수 line-height 도 빠진다(게이트 (5) 결함 재발 위험, F-9). 루트에서는 `text-md text-fg` 를 빼고 `flex` 대신 `flex-row` 를 쓴다.
  (2) Stepper 는 웹과 같은 완료 알림 규칙을 따른다 — 지난 단계 + `onValueChange` 면 `Pressable`(이름 "라벨, 완료"), 핸들러가 없으면 Text 에 같은 `accessibilityLabel`. 펼친 단계 라벨 Text 가 `accessibilityState={{ selected: true }}` 다(줄 View 는 `accessible` 이 아니라 스크린 리더에 닿지 않아 최종 리뷰에서 옮겼다).
  표시 막대는 `borderLeftWidth` 만 쓴다(F-36). 단계 상태 규칙은 `step-states.ts`(react-native import 없음)로 떼어 vitest 로 본다
- **검증 화면(Task 11)**: verify-next `/components` 에 R28 영역 일곱 개를 더하고 `/surface`(소비자 재선언 라우트: `--radius-md: 2px` · `--radius-xl: 4px` · canvas 흰색 · `--border-surface`)를 새로 뒀다. Playwright `r28.spec.ts` 10개다.
  **Stepper 데모는 5단계다** — 계획은 4단계에 `value="b"` · `reached="d"` 였는데, 그러면 d 가 마지막이라 "남은 단계에는 버튼이 없다"를 볼 단계가 없다. 데모 한 줄을 늘렸다.
  CodeBlock 글꼴 단언은 `JetBrains Mono` 로 바꿨다
- **Stepper 모양 확인(2026-11-16)**: 사용자가 라이트 · 다크 스크린샷(`out/r28-dev/{light,dark}-*.png`, gitignored)을 보고 **그대로 받아들였다.** 표시 막대 높이 24px 를 줄이지 않았다(decisions-r28 17 의 스케치와 맞는다)
- **bakery 위험색 — 사용자 결정(2026-11-16)**: Task 2 가 bakery `bg.danger-subtle` 을 white · black 으로 둬 램프 밖이고 라이트 surface 와 1.00:1 이 됐다. 사용자가 **C** 를 골랐다 —
  bakery `fg.danger` 를 base 값(light red-700, dark red-400)으로, `bg.danger-subtle` 을 원래 값(red-50 · red-950)으로. 대비는 5.88 · 5.58 이다. **decisions-r26 5 를 사용자가 다시 열었다.** plan §4.10 표를 맞췄다
- **README(Task 13)**: web · native README 에 앱이 바꿀 수 있는 것(색 다섯 · 표면 여섯 · 모서리 넷), 폰트 로딩 의무, 바꾸지 않는 것, `0.6.0` 달라진 점을 실었다. 리뷰가 웹 Pretendard 로딩 방법 · 이름, 글꼴 로딩 판정 방식(F-37), native Link(`onPress`) 안내를 더하게 했다
- **검증 결과**(2026-11-16, Node 22): `pnpm -r build` 통과. `pnpm -r test` — tokens 83(최종 리뷰 반영 뒤, `font` 키 단언 +1), web 181, native 34, verify-expo 75, verify-vite 5, verify-next 47 통과 + 2 건너뜀(R27 구분선 스크린샷). `docs/assets` 는 되돌렸다(F-25).
  `pnpm verify:pack` 통과 — 세 패키지가 `0.6.0` 이고 타르볼 설치 상태에서 verify-next 47 · verify-vite 5 · verify-expo 75 가 돈다. 첫 실행은 환경 문제 둘로 실패해 고쳤다(F-33)
- 리뷰에서 미룬 것(막지 않는 지적): `gate.test.tsx` 의 R28 게이트가 `toMatchObject`(기존은 `toEqual`)이고 `text-4xl` fontWeight 를 단언하지 않는 것, 웹 테스트 제목 "Card 와 Badge 가 표면 경계선…" 이 Badge 와 맞지 않는 것, Link 누락 타입 테스트가 AC-14 describe 밖이고 `className` 테스트가 `text-md` 생존을 안 보는 것,
  Callout `Icon` 에 `size="md"` 를 명시하지 않은 것, Stepper 중복 `value` 의 key 경고, 표시 막대 24px, native Link 에 `hitSlop` 이 없는 것,
  native Callout 의 `children` 글자색을 정하지 않는 것(소비자가 `Text` 를 쓴다), Stepper native 막대 색 · done/upcoming muted 단언이 자기 비교인 것, verify-expo tone hex 리터럴을 `DS_*` 상수로 바꾸는 것, verify-next 의 `rounded-full` 9999px 리터럴 · 구조 의존 선택자 · Callout 긴 URL 단언 없음,
  굵기 값이 build-outputs 에 리터럴인 것, `cssFontStack` 오류 라벨이 sans 고정인 것, tokens 대비 테스트의 `Scheme` 리터럴 타입 tsc 오류(R28 이전부터), bakery `brand-subtle` == `surface-muted`
- **기기 확인은 하지 않았다.** jest 가 스타일 값과 접근성 속성을 본다. native Stepper 의 `accessible` 없는 루트 View 에 단 `accessibilityLabel` 이 iOS VoiceOver 에 읽히는지는 기기에서 봐야 한다(§4)

### N-21. v1 이후 일곱 번째 — 웹 제거 · 밀도 통로 · 앱 색 · Divider · Icon (0.7.0)

2026-11-29 DS 비교 실험 결과로 웹을 레포에서 뺐고, spendback 이 이미 쓰던 밀도 · 앱 색 · 아이콘 패턴을 계약으로 올렸다. 스펙 R29, 근거는 [decisions-r29.md](decisions-r29.md) 다. 다시 연 닫힌 결정은 셋이다(웹 패키지, 간격 · 타이포 앱 단위 불변, 진한 상태 채움).
Task 16 ~ 25 는 브랜치 `eeennsu/r29` 에서 진행했고 태스크마다 커밋 하나와 리뷰 후속 수정이다.

- **웹 제거(Task 16)**: `packages/web` · `apps/verify-next` · `apps/verify-vite` 를 지웠다. 로컬 태그 `web-final-0.6.0` 이 f5d4438 에 있다(npm `0.6.0` 과 같은 소스, **push 하지 않았다** — Task 26 에서 사용자 확인 뒤).
  빌드는 웹 래퍼를 내지 않아 산출물이 7개다. `verify-pack` · `version-set` · CI 는 tokens + native 로 줄였고 Playwright 단계를 뺐다. `docs/assets` 의 웹 스크린샷은 스펙 · 게이트 기록이 가리켜 남겼다
- **tokens 정리(Task 17)**: `Platform = "native"` 하나로 줄이고 웹 계약(`webComponents` · `WebKey` · `TabItem` · `TableColumn` · `TableRow` · 웹 키 10개)과 웹 전용 컴포넌트 JSON 7개를 지웠다. native `dist` 는 0.6.0 과 주석만 다르다
- **간격 · 진한 채움(Task 18)**: `bg.success`(라이트 green.700, 다크 green.600) · `bg.warning`(orange.600) · `bg.info`(sky.600)를 base · bakery 에 더했다. 도형 채움 전용이고 surface · canvas 와 3:1 이상이다(가장 낮은 값은 base 라이트 warning / canvas 3.26). 간격 `9`(36px) · `10`(40px)을 더했다
- **게이트(Task 19)**: R29 RN 착수 게이트 4항목을 모두 통과했다([gate-c19.md](gate-c19.md) R29). 밀도 계약은 `@theme` 블록이다(jest 에서 `:root` 도 닿았다). **앱 색 계약은 decisions-r29 6절의 `@theme` 가 아니라 `@theme inline` 으로 바꿨다** — 비-inline 은 다크에서 라이트 값에 머문다(F-40).
  이름 순서로 Card 는 DS 색을 유지하고 primary Button 은 앱 색을 보인다. native 래퍼 우회는 없다. **기기 화면 확인은 하지 않았다**
- **Divider · Text(Task 20)**: native Divider(`border.default` 1px 가로선, props `className` 뿐)를 더했다. Text `numberOfLines` 를 C-14 의 예외로 열었다
- **Icon(Task 21)**: `variant="soft"`(원 지름 32 · 36 · 40)와 `name` 대신 아이콘 컴포넌트를 주는 `svg` prop 을 더했다. 계약 타입 `IconComponent` 는 tokens 에 있고 lucide 에 의존하지 않는다. `name` 과 `svg` 는 정확히 하나만 받는다(타입). verify-expo 가 `lucide-react-native` 1.41.0 을 dependency 로 가진다
- **verify-expo 화면(Task 22)**: R29 화면과 C-5d 밀도 테스트를 더했다
- **README · 스펙(Task 23 · 24)**: native README `## 소비 규칙` 에 밀도 · 앱 색 · 진한 채움 · Android 강조색을 실었고, 스펙 R29 개정 요약을 쓰고 웹 조항에 **(R29 폐기)** 를 붙였다
- **검증 결과**(2026-11-29, Node `v22.23.3`): `pnpm version:set 0.7.0` 로 tokens · native 가 `0.7.0`. `pnpm -r build` 통과(산출물 7개). `pnpm -r test` — tokens 84 · native 34 · verify-expo 105 통과. `pnpm verify:pack` 통과(타르볼 설치 상태에서 verify-expo 105). `ls packages` 는 `native` · `tokens` 뿐이다
- **마지막 전체 리뷰와 수정**(2026-11-29, f5d4438..3d1133d): Critical 0, Important 2, Minor 6이었다. Important 는 native README 에 `svg` 를 쓰는 앱이 `lucide-react-native` 를 직접 설치해야 한다는 말이 없던 것, 18키 · 7스텝 밖의 새 `@theme` 키를 금지하는 규칙이 사라졌던 것이다. 둘 다 `d22daf1` 에서 고쳤고 재리뷰가 7건 해소를 확인했다
- **실행 중 혼자 내린 판단 6건**(사용자가 뒤집을 수 있다. 각각 틀렸을 때의 비용을 함께 적는다):
  1. Task 18(토큰)을 19(게이트) 앞에 뒀다. 계획 순서 그대로다. 게이트 (4)가 새 키를 재므로 스펙 12절 순서로는 잴 대상이 없다. 틀리면 게이트 실패 때 토큰 커밋을 되돌린다
  2. Task 26 은 이번 실행에서 디스패치하지 않았다. 1번이 main 머지(브랜치 마무리 몫)이고 나머지는 publish · push · deprecate 같은 밖으로 나가는 일이다. 틀려도 비용이 없다
  3. 상태 표를 만들지 않았다. `docs/works` · `records/works` 표지 README 가 없고 레포 CLAUDE.md 가 작업 기록 위치를 정하지 않아, done-card 의 상태 표 갱신을 건너뛰었다. 남은 확인은 `docs/works/repo/r29/2026-11-29-r29-done.md` 의 열린 줄이 전부다. 비용이 적다. 2026-12-06 표지 README(`docs/works/README.md`)를 만들고 R29 기록을 옮겨 상태 표에 올렸다
  4. 앱 색 토큰 계약을 `@theme inline { --color-<이름>: var(--<이름>) }` 으로 바꿨다(F-40). DS 자신이 `@theme inline` 이고 decisions-r29 11절이 계약 문구를 실측에 맞추는 것을 허용한다. 틀리면 README · 스펙 문구 한 줄을 되돌린다. spendback 은 inline 을 더해도 동작한다
  5. 마지막 리뷰 수정에 Important 2건과 Minor 1 ~ 5 를 넣고, Minor 6(README 에서 "앱이 더하는 색 토큰" 절이 "바꾸지 않는 것" 제목 아래 있어 금지로 읽힐 수 있다)은 그대로 뒀다. 계획이 정한 구조다. 틀리면 `0.7.1` 에서 절 하나를 옮긴다
  6. 리뷰어가 "머지 뒤로 미뤄도 됨"이나 "고치지 않음"으로 분류한 미룬 지적은 이 브랜치에서 고치지 않았다. 소비자 행동을 바꾸지 않는 문구다. 틀리면 다음 문서 정리 때 고친다. SDD 진행 기록은 브랜치 마무리 때 지워지므로 목록을 여기 남긴다: README:161 "약 3.26:1" 이 base 라이트 값, border-warning 문구, 간격 불릿의 `bg-warning` 예, 스펙 C-5b 예시의 `@eeennsu/web` import · 이력 숫자 · C-13 Divider 불릿 · 알려진 동작 8 · C-10 의 웹 값 · :184 머리말, CLAUDE.md 게이트 줄 · Node 22 이유 · 문구 맞추기, `contracts.ts` StepItem `P` 설명 없음, 테스트 describe 이름 · Divider 테두리 색이 surface-muted 와 같음 · padding 정규식 끝 열림, `.next` · `playwright-report` 무시 패턴 잔재
- **리뷰가 읽지 못한 것**: `pnpm-lock.yaml` 의 변경(f5d4438..HEAD)은 권한 거부로 리뷰어도 메인도 읽지 못했다. Task 16 에서 `pnpm install --frozen-lockfile` 이 통과했고 그 뒤 의존성 변경은 verify-expo 의 `lucide-react-native` 1.41.0 하나라서 사용자가 그대로 머지하기로 했다
- Task 26(2026-11-29): main 에 fast-forward 로 합친 뒤 build · test · `verify:pack` 과 CI 가 통과했고, `web-final-0.6.0` 태그를 push 했다. 사용자가 자기 터미널에서 `pnpm -r publish --access public`(tokens · native `0.7.0`, 2026-11-29T10:17Z)과 `npm deprecate @eeennsu/web "더 이상 관리하지 않습니다. 0.6.0 이 마지막 버전입니다."` 를 돌렸다. 확인: `npm view` 가 두 패키지 `0.7.0` 과 deprecated 문구를 내고, 빈 폴더에서 `npm i @eeennsu/web@0.6.0` 이 `npm warn deprecated` 경고만 내고 설치된다. 레포 밖 design-flow 후속 세 건은 my-agent-setup 이슈 #7(2026-11-29)이 담고 있다
- publish 전에 작업 트리가 더러우면 `pnpm -r publish` 가 `ERR_PNPM_GIT_UNCLEAN` 으로 멈춘다. 추적 밖 파일도 센다 — 웹 앱을 지운 뒤 main 체크아웃에 남은 `apps/verify-next/` · `apps/verify-vite/` 빌드 잔재(`.next` · `dist` · `node_modules`)가 걸렸다

## 3. 구현 중 확인한 사실

### F-1. R23 요구 (a) — 비-inline `@theme` 변수도 소비자가 덮을 수 있다

`rounded-md` 는 `border-radius: var(--radius-md)` 로, `font-sans` 는 `font-family: var(--font-sans)` 로
컴파일된다. 토큰 CSS 뒤에 온 소비자 `:root` 재선언이 last-wins 로 이긴다.
**C-5c 를 열 때 필요한 것은 빌드 변경이 아니라 이름을 계약으로 승격하는 결정뿐이다.**
근거: `packages/tokens/tests/probe.test.ts`, plan §3.7 각주.

### F-2. `--spacing: initial` 은 4.3.3 에서 불필요하다

`--spacing-*: initial` 만으로도 `mt-5` 가 생성되지 않는다(plan v2 F-26 재확인). peer 하한 4.1 과
차이가 있을 수 있어 §3.11 대로 유지하고, 테스트가 현재 동작을 고정한다.

### F-3. Next 빌드는 `oklch` 를 `lab` 으로 바꿔 내보낸다

`next build` 의 CSS 최적화가 색 함수를 바꾼다. 그래서 Playwright 에서 computed style 문자열을
토큰 문자열과 직접 비교하면 같은 색인데도 실패한다. 양쪽을 캔버스에 칠해 8비트 sRGB 로 환산해
비교한다(`apps/verify-next/e2e/color.ts`, 채널당 오차 2 허용).

### F-4. lucide 1.41.0 의 정식 이름

`trash` → `Trash`(`Trash2` 는 이 버전에 없다), `alert-circle` → `CircleAlert`(`AlertCircle` 도 없다), `loader` → `Loader`.
plan §4.5 예시의 `Trash2` 는 옛 이름이다. 넷 다 `declare const X: react.ForwardRefExoticComponent` 로
선언된 정식 export 이고 별칭(`declare const X: typeof Y`)이 아니다. `Record<IconName, LucideIcon>` 이
누락을 잡고, `packages/web/tests/icon.test.tsx` 가 24개를 실제로 렌더해 별칭 소멸까지 잡는다.

### F-5. Base UI 1.8.0 에 `@base-ui/react/drawer` 가 있다

plan D-12 는 Dialog 파트로 Drawer 를 구현하기로 했고 그대로 했다 — Base UI Drawer 는 스와이프 등
v1 이 범위 밖으로 둔 동작을 함께 들여온다. 나중에 바꿀 때 재검토할 대상으로만 적어 둔다.

### F-6. 컨테이너 `children` 은 필수라 빈 컨테이너에 `{null}` 을 써야 한다

`Card` · `Box` · `Stack` 의 `children: ElementChildren` 이 필수라 `<Box className="…" />` 는 타입
에러다. `ElementChildren` 이 `undefined` 를 포함해도 JSX 는 prop 존재를 요구한다. 검증 앱의 색
견본이 `<Box className="bg-brand p-8">{null}</Box>` 인 이유다. 계약을 바꾸지 않았다.

### F-7. 웹 래퍼 중복 import 는 실무상 문제가 아니다

소비자가 `@import "tailwindcss"` 를 이미 갖고 있어도 preflight 주 리셋과 유틸리티는 중복되지 않고
`@supports … ::placeholder` 블록 한 쌍(+241 B)만 늘어난다. 상세는 [gate-c19.md](gate-c19.md).

### F-8. RN 은 루트 클래스 셀렉터를 아예 해석하지 않는다

게이트 (2)·(4) 의 실측이고 두 실패의 뿌리가 하나다. `.dark { … }` 는 어떤 노드에도 안 걸리고,
`@media (prefers-color-scheme: dark)` 는 동작하는데 `:root:not(.light)` 의 `:not(.light)` 이 매칭을
깨뜨린다. `:not` 을 뺀 `:root` 는 동작한다. 유틸리티 변형 `dark:` 는 정상이다.

그래서 웹의 다크 3블록을 RN 소비자 CSS 에 그대로 복사하면 다크에서 **라이트 값**이 나온다.
스펙 R24 와 알려진 동작 15 가 이 차이를 계약으로 적었다.

### F-9. RN line-height 는 `px` 를 배수로 읽는다

`--text-xl--line-height: 28px` 이 `fontSize 20 × 28 = 560` 이 된다. `1.75rem` 도 `490` 으로 틀린다.
단위 없는 `1.4` 는 `28` 로 맞는다. fontSize · fontWeight 는 정상이다.

`nativewind/theme` 이 `leading-*` 유틸리티만 단위 없는 값으로 덮는 것이 같은 문제를 아는 흔적인데,
`text-<step>` 이 내는 line-height 는 덮지 않는다.

처리 경로는 2026-09-06 사용자 확정으로 **(A) native 래퍼가 배수로 다시 낸다**(plan §2.3 D-31). T-N0 에서
다크 블록과 함께 처리하고 T-N2 의 Text 는 `text-<step>` 클래스를 그대로 쓴다.

### F-10. `@import "nativewind/theme"` 는 DS 토큰과 같이 못 쓴다

`The --spacing(…) function requires that the --spacing theme variable exists` 로 컴파일이 깨진다.
DS 가 `--spacing: initial` 로 리셋(C-6)하는데 `nativewind/theme` 이 끌어오는 `tailwindcss-safe-area` 가
`--spacing(…)` 함수를 쓴다. `--spacing` 을 되살리면 컴파일되지만 어휘 봉쇄가 깨진다(F-2 의 반대편).

v1 어휘는 그것 없이 전부 동작하므로 넣지 않는다. 못 쓰는 것은 `elevation-*` · `ripple-*` · `tint-*` 와
`ios:` · `android:` · `native:` 변형 — 전부 v1 범위 밖이다.

### F-11. jest 에서는 컴포넌트 출처가 className 해석을 가른다

`react-native-css/components` 의 `View` · `Text` 는 className 이 style 로 풀리고, `react-native` 에서
직접 import 한 `View` 는 안 풀린다(`style` 이 `undefined`, `className` 이 원시 prop 으로 남는다).
Metro 빌드는 `globalClassNamePolyfill` 이 둘 다 처리하지만 jest 에는 Metro 가 없다.

`@eeennsu/native` 컴포넌트가 어디서 import 하느냐가 T-R1 의 단언 가능 여부를 정한다(T-N1 확인 항목).

### F-12. Metro 경로도 같은 값을 낸다

`npx expo export --platform android` 산출 hbc 번들에 `#155dfc`(= `--bg-brand` 라이트 값)와 DS 클래스
이름이 들어 있다. jest 판정이 postcss + `registerCSS` 라는 우회로를 쓰기 때문에, 실제 Metro
파이프라인에서도 토큰이 같은 값으로 흐르는지 한 번 확인해 둔 것이다.

### F-13. Expo 기본 tsconfig 는 라이브러리 원본 `.ts` 를 끌어온다

`expo/tsconfig.base` 의 `customConditions: ["react-native"]` 때문에 tsc 가 `react-native-css/jest` 를
`.d.ts` 가 아니라 패키지 안의 원본 `src/jest/index.ts` 로 해석한다. `skipLibCheck` 는 `.d.ts` 만
덮으므로 그 패키지 내부 타입 오류 4건이 검증 앱의 typecheck 를 깨뜨렸다.

`customConditions: []` 로 비워 `.d.ts` 경로로 돌렸다. 런타임 해석은 Metro 가 하므로 영향이 없다.
대신 `useUnstableNativeVariable` 이 web 구현(`() => never`)으로 타이핑되므로 `App.tsx` 가 한 번
캐스팅한다 — T-N1 · T-N2 가 `nativewind` 타입을 쓸 때 같은 것을 만난다.

### F-16. RN 에는 `invalid` 를 알릴 접근성 채널이 없다

웹 Input 은 `invalid` 를 `aria-invalid` 로 낸다. RN 에는 대응물이 없다 —
`accessibilityState` 는 `disabled · selected · checked · busy · expanded` 뿐이고
`aria-invalid` 는 react-native 에 **존재하지 않는 prop** 이라 넘겨도 조용히 버려진다
(타입은 `react-native-css` 의 느슨한 prop 확장 때문에 통과한다).

그래서 RN `invalid` 는 테두리 색까지만 간다. 오류를 읽히려면 소비자가 `Text tone="danger"` 로
메시지를 놓는다 — 웹 Form 의 오류 표시(C-21)와 같은 방식이라 계약이 갈리지는 않는다.

### F-14. (5) 의 lineHeight 결함은 화면에서 레이아웃 붕괴로 나타난다

T-N0 전 기기 확인에서 `text-2xl` Text 하나가 화면 끝까지(768dp) 늘어나 나머지 자식이 전부 화면 밖으로
밀렸다. `--text-2xl--line-height: 32px` 를 배수로 읽어 `24 x 32 = 768` 이 된 것이다.
"글자 크기가 조금 틀리다" 가 아니라 "화면이 안 나온다" 라서, T-N0 을 Phase 5 첫 태스크로 둔 판단이 맞았다.

### F-15. 런타임과 jest 의 oklch 환산이 한 단계 다르다

같은 `--bg-brand` 다크 값을 `useUnstableNativeVariable` 은 `#3080ff` 로, jest 의 `react-native-css` 는
`#2b7fff` 로 준다. 둘 다 blue-500 이고 육안 차이는 없다. 자동 단언은 jest 값을 쓰고, 기기 확인은
probe 텍스트를 눈으로 본다.

### F-17. npm publish 는 2FA 가 필수고, 패키지마다 인증한다

2FA 가 꺼진 계정은 `E403 … Two-factor authentication or granular access token with bypass 2fa enabled
is required to publish packages` 로 막힌다. 2026-09-12 에 받은 로그인 토큰은 2026-09-24 에 `E401` 이었다 —
publish 직전에 `npm login` 한다.

패스키 2FA 에서 `pnpm -r publish` 는 **패키지마다** 브라우저 인증을 한 번씩 요구한다. lockstep 3패키지라
릴리스마다 3번이다. 인증을 기다리는 패키지는 아직 안 올라간 상태라, 도중에 끊기면 일부만 올라간다
(2026-09-24 에 tokens · native 가 먼저 올라가고 web 이 인증 대기로 남았다). 끊겼으면 남은 패키지만
`pnpm --filter @eeennsu/<이름> publish --access public` 으로 낸다. 2FA 우회 토큰은 CI 용이라 로컬에 두지 않는다.

2026-09-25(`0.3.0`)에는 세 패키지 모두 `PUT 202` 와 "Your package is being processed and may take a few minutes to
become available" 로 받아졌고, 레지스트리에 보이기까지 native · web 은 약 1분, tokens 는 약 2분 걸렸다. 그 사이에는
native · web 만 보여 `@eeennsu/tokens@0.3.0` 을 못 찾으므로 소비 앱 설치는 세 패키지가 다 보인 뒤에 한다. `npm view` 는
캐시된 메타데이터를 보여 줘 더 늦게 바뀐다 — `npm view @eeennsu/tokens versions --prefer-online` 으로 확인한다.

### F-18. 갓 publish 한 버전은 pnpm 12 가 `minimumReleaseAgeExclude` 에 올린다

레포 밖에서 corepack 이 고르는 pnpm 은 12.6.0 이다(이 레포는 `packageManager` 로 10.28.1). publish 직후
소비 프로젝트에서 `pnpm add @eeennsu/web` 을 하면 설치는 성공하고, `pnpm-workspace.yaml` 의
`minimumReleaseAgeExclude` 에 `@eeennsu/web@0.1.0` · `@eeennsu/tokens@0.1.0` 이 자동으로 추가된다.
pnpm 공급망 정책이라 DS 쪽 문제가 아니고, AC-16 이 금지하는 설정 편집(`tailwind.config` · PostCSS)과도 무관하다.

### F-19. Windows 에서 소비 프로젝트 경로가 깊으면 Turbopack 빌드가 깨진다

`Cannot depend on path (\\?\C:\…\node_modules\.pnpm\@eeennsu+web@0.1.0_…\dist\card.js.map) outside of
root directory` 로 `globals.css` 처리가 실패한다. 래퍼의 `@source "../dist"` 가 스캔하는 dist 파일 경로가
260자를 넘으면 `\\?\` 접두어가 붙어 넘어오고, Turbopack 이 이를 루트 밖으로 판정한다. 같은 프로젝트를
짧은 경로로 옮기면 그대로 빌드된다.

pnpm 가상 스토어 경로와 web `dist` 의 가장 긴 파일명이 루트 뒤에 132자를 붙이므로, **프로젝트 루트가
약 126자를 넘으면** 걸린다. 보통 경로(`C:\Users\<이름>\Documents\GitHub\<프로젝트>`)는 해당 없다.
T-P1 확인 때 Claude 임시 폴더(루트 157자)에서 걸렸다. 경로 길이는 소비 환경 문제라 DS 쪽 대응은 없다.

### F-20. pnpm 11+ 는 package.json 의 `pnpm` 필드를 읽지 않는다

레포 밖에서 corepack 이 고르는 pnpm(12.x, F-18)은 `The "pnpm" field in package.json is no longer read by pnpm`
경고를 내고 `pnpm.overrides` 를 버린다. `verify:pack` 은 앱 사본 package.json 의 `pnpm.overrides` 로
web · native 타르볼 안의 `@eeennsu/tokens@<버전>` 을 로컬 타르볼로 돌렸는데, 그게 무시되어 npm 에서 찾았다.

npm 에 같은 버전이 있으면 **조용히 통과한다** — `0.1.0` publish 뒤의 실행이 그랬다. 아직 올리지 않은
`0.2.0` 에서 `ERR_PNPM_NO_MATCHING_VERSION` 으로 드러났다. override 를 사본의 `pnpm-workspace.yaml` 로
옮기고, 설치 뒤 lockfile 에 npm 에서 받은 `@eeennsu` 패키지가 없는지 검사를 더했다.
검증 스크립트 문제라 소비 프로젝트의 DS 사용과는 무관하다.

### F-21. react-native-css 3.0.7 은 `font-variant-numeric` 을 옮기지 않는다

`tabular-nums` 는 Tailwind 가 `--tw-numeric-spacing` 변수와 `font-variant-numeric` 선언으로 내는데,
react-native-css 3.0.7 은 이 속성을 지원하지 않는다고 경고하고 버린다(`compiler/declarations` 는 font-variant 계열 중
`font-variant-caps` 만 처리한다). 그래서 RN 에서 `tabular-nums` 가 아무 일도 하지 않는다. `-rn-font-variant: tabular-nums` 는
`fontVariant: "tabular-nums"` 로 컴파일되고, RN 이 네이티브로 넘길 때 `processFontVariant` 가 배열로 나눈다.
spendback 의 디자인 검증 에이전트가 global.css 를 메모리에서 컴파일해 찾았다.

### F-22. Metro 는 lucide 목록 파일 import 로 아이콘 전체를 번들에 넣는다

Metro 는 tree shaking 을 하지 않는다. `import { Check } from "lucide-react-native"` 는 목록 파일을 통째로 번들에 넣는다
(아이콘 3,616개). spendback 릴리스 번들(`react-native bundle --dev false`)에서 node_modules 의 dist 를 잠시 고쳐 잰 값이
3,910,590 B → 2,196,347 B 다(−1.71MB, −44%). lucide-react-native 1.41.0 은 `./icons/*` 를 exports 로 공식 제공하고
각 파일이 기본 export 다. 웹은 번들러가 tree shaking 을 하므로 목록 import 를 그대로 둔다.

### F-23. base 다크의 brand · danger 위 흰 글자는 4.5:1 이 안 된다

blue-500 위 흰색 3.71:1(런타임 `#3080ff`, jest `#2b7fff` 는 3.76), red-500 위 흰색 3.81:1. 버튼 라벨(text-md 400)은
4.5:1 이 기준이다. bakery 다크는 on-brand 를 이미 gray-950 으로 두었다. 두 브랜드 모두 on-danger 까지 gray-950 으로 맞췄다
(5.42 · 5.29). spendback 은 이 값을 앱 C-5b 재선언으로 먼저 고쳤었다.

같은 종류가 bakery 라이트에도 있었다 — amber-600 위 흰 on-brand 3.20:1(0.1.0 부터). on-brand 를 gray-950(6.29)으로 바꾸고,
더 어두운 hover(amber-700, gray-950 과 4.00)를 밝은 amber-500(9.40)으로 뒤집었다. tokens 에 대비 테스트가 없어 세 번 모두
검사 없이 나갔다. `packages/tokens/tests/contrast.test.ts` 를 두었다.

### F-24. RN CLI(Expo 없는) 소비자는 react-native-css 의 Metro 변환기를 쓸 수 없다

react-native-css 3.0.7(3.1.0-rc.0 도 같다)의 `metro-transformer` 는 JS 와 CSS 를 `@expo/metro-config` 의 변환 워커에 맡긴다.
Expo 없는 RN CLI 앱에 `@expo/metro-config` 를 넣으면 `@expo/metro` 가 Metro 0.84 를 고정해 RN 0.87(Metro 0.87)과
변환 워커 버전이 갈린다. spendback 은 같은 일을 하는 변환기를 앱에 두었다 — JS 는 Metro 기본 워커, CSS 는
`@tailwindcss/postcss` → `react-native-css/compiler` 의 `compile()` → `StyleCollection.inject` 코드. pnpm 이 그 peer 를 자동
설치하지 않도록 `packageExtensions` 로 선택 peer 표시를 했고, CSS 변환 결과는 Metro 디스크 캐시에 쓰지 않는다(Tailwind 결과가
다른 소스 파일에 달려 있어서다. Expo 는 자기 FileStore 로 같은 일을 한다). 상세는 spendback `docs/DESIGN.md` 1.4.
DS 쪽 변경은 없다 — C-3 "import 한 줄" 은 Expo 소비자 기준이고, RN CLI 소비자의 Metro 설정은 그 앱의 몫이다.

### F-25. verify-next 의 스크린샷 테스트는 실행할 때마다 `docs/assets` 를 덮어쓴다

`apps/verify-next/e2e/screenshot.spec.ts` 가 `docs/assets/ac23-web-{light,dark}.png` 에 저장한다. 다른 기기(폰트 · 렌더러)에서
`pnpm -r test` 를 돌리면 커밋된 AC-23 비교 이미지가 바뀐다. 이번 작업은 매번 되돌렸다(`git checkout -- docs/assets`).

### F-26. react-native-svg 는 width · height prop 을 style 뒤에 둔다

lucide-react-native 는 `size` 를 svg 의 `width` · `height` prop 으로 넘기고, react-native-svg 는 그 값을 style 배열 맨 뒤에
붙인다(`[기본, 소비자 style, { width, height }]`). 그래서 소비자 `className` 의 `size-*` 가 style 로 들어가도 그림 크기는
`size` prop 이 정한다. `nativeStyleMapping` 으로 width 를 `size` prop 에 옮겨도 호출부가 넘긴 `size` 가 이긴다(jest 로 확인).

### F-27. lucide-react-native 는 style 을 자식 도형마다 펼친다

lucide-react-native 의 `Icon` 은 받은 props 의 나머지(`...rest`, style · 접근성 속성 포함)를 svg 루트와 **자식 도형마다** 넘긴다.
react-native-svg 도형은 style 을 props 에 합친 뒤 opacity · transform 을 다시 읽는다. 그래서 svg 에 준 `rotate-180` 은
`transformToMatrix` 에서 `TypeError`, `scale-75` 는 파서 오류로 렌더 중 던지고, `opacity-50` 은 루트 · G · Path 에 세 번 걸린다
(jest 로 재현). 아이콘에 스타일을 줄 때는 lucide 밖의 View 에 준다(N-17 Icon).

### F-28. tailwind-merge 는 `border-transparent` 를 DS 색 그룹으로 보지 않았다

`twMergeConfig.color` 를 `override` 로 DS semantic 키만 두면(plan §3.9) Tailwind 정적 색(`inherit` · `current` · `transparent`)이 색
그룹 밖이 된다. `cn("border-transparent", "border-danger")` 가 둘 다 남기고, Tailwind 가 같은 속성 유틸리티를 이름순으로 내어 `transparent` 가
이긴다. 0.3.0 까지는 Button 의 `border-transparent` 에 소비자가 테두리 색을 줄 일이 드물어 드러나지 않았다. R26 에서 입력 칸이
`border-transparent` 가 되자 `invalid` 의 `border-danger` 가 사라졌다(verify-expo jest 가 잡았다). 빌드가 색 키 끝에 정적 색 3개를 붙인다.
C-5b 의 "색 키와 1:1" 은 `semanticVariables` 맵(plan §3.1)이 실체라 계약은 그대로다.

### F-29. 에이전트 세션처럼 TTY 가 없으면 npm 이 브라우저 인증 대신 OTP 를 요구한다

`0.4.0` 을 낼 때 겪었다. TTY 없는 셸에서 `pnpm -r publish` 는 `EOTP`(OTP 코드 요구)로 끝나고 브라우저 인증 링크를 내지 않는다.
`script -q <로그> npm publish --auth-type=web --browser=false` 로 가상 터미널을 붙이면 `https://www.npmjs.com/auth/cli/…` 링크가
나오지만, 약 5분 안에 인증하지 않으면 `E404 … /-/v1/done?authId=…` 로 만료된다. pnpm 은 `--auth-type` 옵션을 받지 않는다.
세 패키지 모두 `workspace:` 의존성이 없어 패키지 폴더에서 `npm publish` 로 내도 같은 결과다. 결국 사람이 자기 터미널에서
`pnpm -r publish --access public` 을 돌리는 것이 가장 짧다.

같은 날 로그인 토큰이 약 30분 사이에 `E401` 이 됐고, 그 상태의 publish 는 `PUT … 404 '@eeennsu/tokens@0.4.0' is not in this registry` 로
보인다 — 쓰기 권한이 없을 때 npm 이 scoped 패키지에 404 를 준다. `npm whoami` 로 먼저 확인하고 `npm login` 부터 한다(F-17).

### F-30. 가로 스크롤 영역 안의 표 셀은 `whitespace-nowrap` 이 없으면 한국어가 음절마다 줄을 바꾼다

Table 처음 구현은 `table` 에 폭 제한이 없고 `th` · `td` 에 줄바꿈 규칙도 없었다. 393px 화면에서 한국어 셀이 스크롤 영역 폭에 맞춰 **한 음절씩 줄**을 바꿨다.
한국어는 기본 `word-break` 에서 음절 사이를 끊을 수 있어 좁은 열에서는 줄바꿈이 음절 단위로 나온다.
decisions-r27 10("넓은 표는 줄을 바꾸지 않고 가로로 스크롤한다")을 어긴 것이다. 단위 테스트와 jsdom 은 레이아웃을 계산하지 않아 못 잡았고,
T-V4 리뷰가 스크린샷으로 찾았다.

`th` · `td` 에 `whitespace-nowrap` 을 줘서 고쳤다(`table.tsx`). `table` 요소에 주지 않았다 — `<caption>` 까지 줄을 못 바꾼다.
Prose 의 원시 `th` · `td` 에도 주지 않았다. 마크다운 표는 가로 스크롤 감싸개가 없어 줄을 바꿔야 화면 밖으로 넘치지 않는다(알려진 동작 30).
verify-next 의 `글자 th · td 는 줄을 바꾸지 않는다` 가 computed `white-space: nowrap` 을 본다.

### F-31. jsdom 은 Enter 와 네이티브 button 의 Space 에서 click 을 만들지 않는다 — 단 Tabs 의 Space 는 증명된다

Base UI 1.8.0 `useButton`(`internals/use-button/useButton.js`)은 네이티브 `<button>` 의 키보드 활성화를 브라우저에 맡긴다. Enter 와 Space 의 `click` 은
브라우저가 합성하는 것이라 jsdom 에서 `keyDown` 을 보내도 `click` 이 나오지 않는다. 합성 `click` 을 직접 쏘면 키 처리가 아니라 `click` 핸들러를 시험하는 것이다.
탭이 속한 composite(Tabs)는 다르다 — Base UI 가 Space 의 `keydown` 에서 `click` 을 직접 디스패치한다. 그래서 jsdom 에서도 Tabs 의 Space 는 증명된다.

단위 테스트가 실제로 하는 일은 이렇다. Tabs 의 Enter 는 `keyDown` 뒤 `click` 을 직접 보낸다(Enter 의 click 합성은 브라우저 몫이다). Tabs 의 Space 는
포커스한 비활성 탭에 `fireEvent.keyDown(tab, { key: " " })` 만 보내 탭이 활성화되는 것까지 본다. Collapsible 의 Space 는 네이티브 버튼 경로라 jsdom 이 증명하지 못해
`keyDown` 이 기본 동작을 취소하지 않는 것까지만 본다. Enter 와 Collapsible Space 의 실제 활성화는 `apps/verify-next/e2e/components.spec.ts` 의 Playwright 가
실제 브라우저에서 증명한다(스펙 알려진 동작 31 이 Enter · Space 를 약속한다).

### F-32. JetBrains Mono 는 OFL 1.1 이고 웹 · Expo 배포처가 모두 있다 (R28, 2026-11-15 확인)

decisions-r28 8 의 "확인 필요" 항목을 1차 출처로 닫았다. 고정폭 글꼴은 JetBrains Mono 로 간다.

- 라이선스: SIL Open Font License 1.1. 출처 https://github.com/JetBrains/JetBrainsMono/blob/master/OFL.txt — 첫 줄 "Copyright 2020 The JetBrains Mono Project Authors (https://github.com/JetBrains/JetBrainsMono)", 이어서 "This Font Software is licensed under the SIL Open Font License, Version 1.1."
- 웹: `@fontsource/jetbrains-mono` 5.3.0(license `OFL-1.1`). 타르볼에 `400.css` · `600.css` · `700.css` 가 있다. 가변 글꼴 `@fontsource-variable/jetbrains-mono` 5.3.0(`OFL-1.1`)도 있다. 출처 https://www.npmjs.com/package/@fontsource/jetbrains-mono , https://www.npmjs.com/package/@fontsource-variable/jetbrains-mono (`npm view` 로 확인)
- Expo: `@expo-google-fonts/jetbrains-mono` 0.4.1(`MIT AND OFL-1.1` — 패키지 코드는 MIT, 글꼴은 OFL). 출처 https://www.npmjs.com/package/@expo-google-fonts/jetbrains-mono . export 이름은 `JetBrainsMono_400Regular` · `JetBrainsMono_600SemiBold` · `JetBrainsMono_700Bold` 이고 그 밖에 100Thin ~ 800ExtraBold 와 Italic 이 있다.

Expo 패키지의 export 이름은 native 래퍼가 내는 `--font-mono: JetBrainsMono` 와 다르다. 소비 앱은 `useFonts({ JetBrainsMono: JetBrainsMono_400Regular })` 처럼
키를 `JetBrainsMono` 로 바꿔 등록해야 이름이 맞는다. 무게별 등록은 Pretendard 소비 규칙(N-18 "소비 앱의 RN 글꼴 등록")과 같은 방식을 따른다.
DS 는 글꼴 파일을 동봉하지 않는다(C-7b, AC-6c). 버전은 확인일 기준이며 소비 앱을 만들 때 다시 조회한다.

### F-33. `pnpm verify:pack` 은 lockfile 없이 설치해 새 버전을 끌어온다 (2026-11-16, 0.6.0)

`verify:pack` 은 임시 폴더 사본에 타르볼을 설치하므로 레포 lockfile 이 닿지 않는다. 그래서 레포의 `pnpm -r test` 는 통과해도 의존성 최신 해석이 만드는 문제가 여기서만 드러난다. `0.6.0` 에서 둘을 겪었다.

- **Playwright 브라우저가 없다.** 새로 해석된 `@playwright/test 1.65.1` 이 크로미엄 빌드 1255 를 요구하는데 이 컴퓨터에는 1243 · 1248 만 있었다. verify-next 가 `browserType.launch: Executable doesn't exist` 로 49개 중 47개가 3ms 안에 실패했다.
  고침: `npx playwright@<버전> install chromium chromium-headless-shell`(버전은 로그의 `@playwright/test` 줄). 새로 깐 뒤 verify-next 47 · verify-vite 5 가 돈다
- **`magic-string` 1.4.5 는 ESM 전용이다.** `@tailwindcss/node 4.3.5` 가 끌어와 verify-expo 게이트 CSS 헬퍼(`tests/gate-css.ts`)에서 jest 가 `SyntaxError: Cannot use import statement outside a module` 로 두 스위트를 못 돌렸다.
  고침: `apps/verify-expo/jest.config.js` 의 `transformIgnorePatterns` 허용 목록에 `magic-string` 을 더했다(N-14 와 같은 방식, 커밋 `78bdc3d`). `.mjs` 변환은 이미 있다
- 같은 실행에서 pnpm 메타데이터 캐시가 낡아 `ERR_PNPM_NO_MATCHING_VERSION @react-native/codegen@0.88.1` 이 한 번 났다(레지스트리에는 2026-10-27 부터 있다). `pnpm view @react-native/codegen` 로 캐시를 새로 받고 다시 돌리면 지나간다

앞으로 `verify:pack` 이 레포 테스트가 통과하는데 혼자 실패하면 먼저 lockfile 없는 해석 차이를 의심한다. 첫 오류 줄이 브라우저 실행 파일이면 위 첫째, 파싱 오류면 위 둘째다.

### F-34. tailwind-merge v3 의 굵기 theme 키는 `font-weight` 이고, 굵기만 좁히면 미등록 `font-*` 가 `font-sans` 를 지운다

`twMergeConfig` 에 굵기 열거를 줄 때 키는 `fontWeight` 가 아니라 kebab `font-weight` 다. `fontWeight` 로 두면 `cn("font-normal", "font-bold")` 같은 기본 케이스는 tailwind-merge 기본값이 이미 덮어 통과해 틀린 키가 드러나지 않는다.
`cn("font-medium", "font-bold")` 가 둘 다 남는 것을 보는 테스트로 키를 확인했다.

**원인과 수정.** tailwind-merge 3.6.0 은 `font-family` 그룹의 값을 `theme.font`(검증자 `isAnyNonArbitrary`)에서 읽는다. `font-weight` 키를 DS 3종으로 덮으면 `font-medium` · `font-light` · `font-extrabold` 가 굵기가 아니라 이 `font` 그룹으로 떨어져
`cn("font-sans", "font-medium")` 이 `font-sans` 를 지웠다(0.5.0 은 굵기가 기본 열거라 없던 회귀다). `twMergeConfig` 에 `font: ["sans", "mono", "serif"]` 를 더해 막았다.
`tokens/tests/tw-merge.test.ts` 가 `cn("font-sans", "font-medium")` · `("font-sans", "font-light")` 이 둘 다 남고 `("font-sans", "font-mono")` 는 뒤가 이기는 것을 본다.

### F-35. react-native-css 는 `fontWeight` 를 숫자로 낸다

`<Text className="font-semibold">` 의 `fontWeight` 는 `"600"` 이 아니라 `600` 이다(게이트 R28 (2)와 ds.test 가 숫자로 단언한다). 계획과 브리프가 문자열로 적은 곳을 모두 숫자로 읽는다.

### F-36. react-native-css 는 `border-brand` 를 `borderColor`(네 변까지)로 푼다

native Stepper 의 현재 단계 막대는 웹의 `border-l-2 border-brand` 에 해당하지만 RN 에서 `border-brand` 는 `borderLeftColor` 가 아니라 `borderColor` 로 풀려 네 변 모두에 색이 간다.
그래서 막대는 `borderLeftWidth` 만 주고(나머지 변은 두께 0), 테스트는 `borderColor` 로 단언한다.

### F-37. `document.fonts.check` 는 없는 글꼴에도 `true` 를 돌려준다 (MDN, 2026-11-16 확인)

web README 의 폰트 로딩 설명을 처음에는 `document.fonts.check('1em Pretendard')` 로 썼다. MDN 은 맞는 글꼴 면이 없는 패밀리에도 `true` 를 준다고 설명한다. 로딩 확인에 쓸 수 없다.
`document.fonts.ready` 를 기다린 뒤 `FontFace` 의 `status` 를 보는 방식으로 고쳤다(Task 13 리뷰). 출처 https://developer.mozilla.org/en-US/docs/Web/API/FontFaceSet/check , 확인일 2026-11-16.

### F-38. Git Bash heredoc 은 테스트 정규식의 백슬래시를 접는다

구현자가 heredoc 으로 덧붙인 테스트 파일에서 `/(^|\s)bg-/` 가 `/(^|s)bg-/` 로 접힌 일이 Task 4 · 5 에 두 번 있었다(규칙: 백슬래시 · 백틱이 든 내용은 Write/Edit 로 쓴다). 정규식이 조용히 다른 뜻이 돼 통과하는 단언이 된다.
정규식을 쓴 뒤 파일 바이트를 Read/Grep 으로 다시 확인한다.

### F-39. npm E409 "Cannot publish over previously staged version" 은 이미 받아들여진 것이다 (2026-11-17, 0.6.0)

`0.6.0` 을 낼 때 tokens · native 는 바로 보였고, web 을 다시 내자 `409 Conflict - PUT …/@eeennsu%2fweb - Cannot publish over previously staged version "0.6.0"` 이 났다.
npm 은 받아들인 publish 를 잠시 staged 상태로 두고 검증하는데, 그동안 `npm view` 는 E404 이고 같은 버전을 다시 내면 E409 다.
web 은 다시 내지 않고 기다리자 약 1분 뒤(12:26 UTC) 레지스트리 JSON 에 보였다. 다른 프로젝트들은 이 창을 4~17분으로 보고한다.
E409 가 나면 다시 내지 말고 `https://registry.npmjs.org/@eeennsu%2f<pkg>` 의 `time["<버전>"]` 이 생길 때까지 기다린다.
npm 공식 문서는 찾지 못했다. 근거는 GitHub 이슈들이다(예: https://github.com/nexus-substrate/nexus-agents/issues/6500 , https://github.com/craftsamo/agent-tool-starter/issues/8 , 확인일 2026-11-17).

### F-40. 앱 색 토큰은 `@theme inline` 이어야 다크를 따른다 (R29 게이트 3, 2026-11-29)

`@theme { --color-chart-2: var(--chart-2); }`(decisions-r29 6절 원문)는 유틸리티가 `var(--color-chart-2)` 를 쓰고, 이 간접 참조가 다크 `@media { :root { --chart-2 } }` 를 따라가지 못한다. 라이트 `#eb6834`, 다크도 `#eb6834` 에 머문다.
`@theme inline` 은 유틸리티가 `var(--chart-2)` 를 직접 써서 다크 `#d95926` 이 나온다. 근거는 [gate-c19.md](gate-c19.md) R29 절과 `apps/verify-expo/tests/gate.test.tsx` 의 R29 게이트 (3)(비-inline 은 `APP_COLOR.replace("@theme inline", "@theme")` 로 대조)다.

### F-41. react-native-css 는 `border-b border-border` 에 `borderColor` 와 `borderBottomWidth` 를 내고 `my-4` 는 `marginBlock` 으로 낸다 (2026-11-29)

native Divider 단언이 이 값들이다. `border-b border-border` 의 스타일은 `borderBottomWidth: 1` 과 변마다 나뉘지 않은 `borderColor`(`#e5e7eb`)이고, `my-4` 는 `marginTop` · `marginBottom` 이 아니라 `marginBlock: 16` 이다.
근거는 `apps/verify-expo/tests/ds.test.tsx` 의 Divider 테스트(`borderBottomWidth` · `borderColor` · `marginBlock` 단언)다. 스타일을 `marginTop` 으로 읽는 단언은 실패한다.

### F-42. `--color-success` 같은 색 변수는 `text-*` · `border-*` 클래스도 만든다 (R29)

`bg.success` · `bg.warning` · `bg.info` 를 `--color-success` 등으로 내므로 `bg-success` 외에 `text-success` · `border-warning` 도 생성된다. 채움 전용이라는 것은 이름이 막지 않는 약속이다.
채움 warning 과 canvas 의 대비는 약 3.26:1 로 글자 기준 4.5 에 못 미친다. native README `## 소비 규칙` 이 글자 색은 `text-fg-*` 나 `tone` 을 쓰라고 적는다.

### F-43. `@eeennsu/web@0.6.0` 은 `@eeennsu/tokens` 를 `0.6.0` 으로 범위 없이 고정한다 (2026-11-29 확인)

출처 `npm view @eeennsu/web@0.6.0 dependencies`, 확인일 2026-11-29. 출력:

```
{
  'lucide-react': '1.41.0',
  '@base-ui/react': '1.8.0',
  'tailwind-merge': '^3.6.0',
  '@eeennsu/tokens': '0.6.0'
}
```

tokens 가 `0.7.0` 으로 가도 web `0.6.0` 을 쓰는 앱(amulator `site/`)은 tokens `0.6.0` 을 그대로 받는다. 그래서 web 을 unpublish 하지 않고 deprecate 만 한다(decisions-r29 2절).

## 4. 다음

- **v1 구현과 배포가 끝났다.** npm `0.1.0` (2026-09-24)
- 남은 수동 확인: AC-16 비밀번호 자동완성 제안 UI(1절 수동 확인 상태 1)
- npm 패키지 페이지가 비어 있다 — 세 패키지에 README 가 없고(루트 `README.md` 도 빈 파일) `package.json` 에
  `repository` 가 없다. publish 한 버전은 고칠 수 없으니 다음 버전에서 넣는다.
  **web · native README 에 소비 규칙을 실었고(2026-10-19) `0.4.1`(2026-10-21)로 publish 했다.** 남은 것은 tokens README 와 `repository` 다(둘 다 아직 없다)
- `0.2.0`(N-16 의 RN 4개)은 2026-09-24 publish 했다
- `0.3.0`(N-17)은 2026-09-25 publish 했다. pnpm 은 기본으로 main 브랜치에서만 publish 한다(`publish-branch`). 브랜치를 main 에 합친 뒤 낸다
- 0.3.0 은 base 다크 · bakery 라이트의 글자색을 바꾼다. 릴리스 노트에 적고, AC-23 다크 스크린샷(`docs/assets/ac23-*-dark.png`)은 흰 글자로 남아 있어 다음 기기 확인 때 다시 찍는다
- npm 패키지 페이지는 tokens README 와 `repository` 가 여전히 비어 있다. web · native README 의 소비 규칙은 `0.4.1`(2026-10-21)로 publish 했다
- 스펙 C-20(293행)은 "next-themes 는 해석된 테마를 `light` / `dark` 클래스로 루트에 쓴다"고만 적는다. next-themes 0.4.6 의 `attribute` 기본값은
  `data-theme` 라서 `attribute="class"` 를 줘야 한다(verify-next `theme/page.tsx` 가 준다). web README 에는 이 조건을 적었다. 스펙은 고치지 않는다
- ~~웹 Chip · Icon 은 verify-next 화면에 없다~~ — **해소(R27, N-19).** `/components` 에 올려 computed style(AC-11 웹 통합 계층)과 서버 컴포넌트 렌더(C-4)를 Playwright 가 본다(DS 재검증 테스트 공백 6)
- 2026-09-25 에뮬레이터 확인(N-17, spendback 화면 · Android 16 · S24+ 해상도 · base 브랜드에 앱 색 재선언): placeholder 색은
  라이트 · 다크 모두 읽힌다. 글자 크기 200% 에서 칩 줄이 넘어가며 버틴다. Chip · Button 의 `active:opacity-80` 이 보이고, 다크
  on-brand · on-danger 글자가 거의 검정이다. Input 포커스 테두리는 터치 · `focus()` 로 바뀐다. 기록은 spendback `docs/DESIGN.md` 1.6
- 에뮬레이터에서 새로 찾은 것(spendback DESIGN.md 5.2):
  - RN Label 과 Input 이 따로 읽혀 같은 이름이 두 번 들린다. `htmlFor` 로 연결된 입력 칸이 이름을 가지면 Label 을 스크린 리더에서 숨기는 안
  - Icon(Button 안 포함)이 글자 크기를 따르지 않아 200% 에서 라벨보다 한참 작다
  - RN Button · Chip 의 하드웨어 키보드 포커스 표시가 Android 기본 강조(옅은 사각형)뿐이다. RN TextInput 은 Tab 으로 포커스를 받지 않는다(RN 이
    입력 칸의 터치 모드 포커스를 막는다)
  - 떠 있는 버튼(FAB)에 `active:opacity-80` 을 쓰면 아래 내용이 비친다. 알려진 동작 21 에 "떠 있는 버튼은 소비자가 `active:opacity-100` 과 표면색으로
    덮는다"를 더할 후보
- 기기에서 남은 것(N-17): RN Icon 이름 한 번 읽기 · 꾸밈 건너뛰기, `rotate-180` · `ml-auto` 배치(spendback 은 단독 Icon 을 아직 안 쓴다),
  hitSlop 48 과 칩 줄 간격 10 미만의 겹침, `tabular-nums`(에뮬레이터 Roboto 는 숫자가 원래 고정폭이라 판별 불가), bakery 라이트 포커스 · 고른 칩
  채움 약 3.1:1, AC-23 다크 재촬영
- `0.4.0`(N-18, R26)은 2026-09-26 publish 했다(F-29). 0.4.0 은 base 모양 전체를
  바꾸고 RN 소비 앱에 글꼴 등록을 요구한다 — 릴리스 노트에 적는다. AC-23 스크린샷 네 장은 옛 모양이다(웹을 새로 찍으면 RN 과 짝이 안 맞아 되돌렸다, F-25).
  RN 을 기기에서 찍을 때 웹과 함께 다시 찍는다. 검증 앱의 앱 색(초록)은 다크에서 흰 on-brand 와 대비가 낮다 — 검증 앱은 C-5b 짝 대비를 따르지 않는다
- `0.5.0`(N-19, R27)은 2026-10-25 publish 했다. `feat/r27-web-components` 를 main 에 fast-forward 로 합친 뒤 사용자가 자기 터미널에서 `pnpm -r publish --access public` 을 돌렸다(F-17 · F-29).
  tokens · native 는 바로 보였고 web 은 약 30초 늦게 레지스트리에 보였다 — 그 사이 다시 낸 `pnpm --filter @eeennsu/web publish` 는 "There are no new packages that should be published" 였다(이미 올라간 것). 늦게 보이면 `--prefer-online` 이나 레지스트리 JSON 으로 다시 본다.
  0.5.0 은 웹 컴포넌트 5개를 더하는 것이라 RN 소비 앱에는 영향이 없다(native 는 코드 변경 없이 lockstep 으로 올렸다)
- `0.6.0`(N-20, R28)은 2026-11-16 준비를 마치고(버전 올림 · build · test · `verify:pack` 통과, F-33) 2026-11-17 사용자가 자기 터미널에서 publish 했다(F-17 · F-29 · F-39). 남은 것:
  - **design-flow 알림**: my-agent-setup 의 design-flow 시안 축이 "brand 색 네 변수"로 적혀 있다 → 다섯으로(decisions-r28 25). my-agent-setup 은 이 레포 밖이라 그 세션에 알린다(2026-11-17 사용자에게 전달)
  - **native Stepper iOS 확인**: 목록 루트 View 의 `accessibilityLabel` 이 `accessible` 이 아니라 VoiceOver 에 읽히는지 기기에서 본다(Android 도 TalkBack 으로 한 번). 펼친 단계의 `selected` 는 최종 리뷰에서 라벨 Text 로 옮겼다. jest 는 속성만 본다
  - **기기 확인 필요**: 목록 `accessibilityLabel`(루트 View)은 그대로 뒀다. 읽히지 않으면 루트를 `accessible` 로 바꾸지 말고(자식 버튼이 묻힌다) 라벨을 다른 곳으로 옮긴다
  - **AC-23 스크린샷 네 장은 옛 모양이다** — Card 테두리 1px(decisions-r28 2)와 R26 이후 모양이 반영되지 않았다. RN 을 기기에서 찍을 때 웹과 함께 다시 찍는다(F-25)
  - RN 소비 앱은 `0.6.0` 으로 올린 뒤 `font-mono` 를 쓰면 `JetBrainsMono` 글꼴을 등록한다(F-32). 새 `Tone` · `TypographyStep` 으로 전수 맵을 가진 소비자 코드는 컴파일 에러가 난다(알려진 동작 34)
- `0.7.0`(N-21, R29)은 2026-11-29 준비를 마치고 같은 날 사용자가 자기 터미널에서 publish 했고 `@eeennsu/web` 을 deprecate 했다(N-21 Task 26 줄). **기기 확인은 하지 않았다** — 밀도 · 앱 색 · Icon `soft` 모양은 jest 값만 봤다
- 다음 릴리스: `pnpm version:set <v>` → `pnpm -r build` · `pnpm -r test` · `pnpm verify:pack` →
  `npm login` → `pnpm -r publish --access public` (패키지마다 브라우저 인증, F-17)
