# @eeennsu/native

React Native(Expo + NativeWind v5) 앱 공통 디자인 시스템이다. 웹 패키지 `@eeennsu/web` 은 0.6.0 이 마지막이다(R29). 오버레이(Dialog · Drawer · Tooltip)와 Form 은 v2 라서 아직 없다.

## 설치

```sh
pnpm add @eeennsu/native
```

peer 의존성(`nativewind` · `react-native-css` · `react-native-svg` · `tailwindcss` 등)의 범위는 설치된 `package.json` 의 `peerDependencies` 가 정한다. `nativewind` 와 `react-native-css` 는 `^` 없이 고정된 정확한 버전이다(C-19). 소비 프로젝트는 NativeWind v5 를 갖춰야 한다.

전역 CSS 에 한 줄을 넣는다.

```css
@import "@eeennsu/native/themes/base.css";
```

이 한 줄은 Expo 소비자 기준이다. Expo 없는 RN CLI 앱의 Metro 설정은 그 앱의 몫이다.

브랜드는 앱당 하나이고 import 하는 `themes/<brand>.css` 로 고른다. 기본은 `base` 다. 앱 색은 아래 C-5b 재선언으로 정하고, `themes/` 폴더의 `bakery` 는 DS 가 브랜드 교체(AC-6a)를 검증하는 프리셋이다.

## 소비 규칙

이 패키지로 화면을 만들 때 지키는 규칙이다. 괄호의 `C-n` 은 DS 레포 스펙의 조항 번호다.

### 앱이 바꿀 수 있는 것

앱마다 갈리는 축은 색(메인 색 · 표면 관계 · 앱이 더하는 색), 모서리, 밀도(간격·글자 크기), 간격 리듬, 화면 구조 다섯이다.

전역 CSS 에서 DS import **다음 줄**, `@layer` **밖**에 변수를 재선언한다(C-5b · C-5c · C-5d). 재선언할 수 있는 변수는 네 묶음이다. 이 목록은 계약이고 design-flow 가 읽는 자리라 어휘 목록을 옮겨 적지 않는다는 원칙의 예외로 적는다.

- 메인 색 다섯: `--bg-brand` · `--bg-brand-hover` · `--fg-on-brand` · `--fg-brand` · `--bg-brand-subtle`
- 표면 관계 여섯: `--bg-canvas` · `--bg-surface` · `--bg-surface-muted` · `--bg-surface-hover` · `--border-default` · `--border-surface`
- 모서리 넷: `--radius-sm` · `--radius-md` · `--radius-lg` · `--radius-xl`
- 밀도: 간격 18키(`--spacing-1` ~ `--spacing-96`, `0` 제외)와 글자 7스텝 크기(`--text-sm` ~ `--text-4xl`)

나머지 semantic 색도 재선언 대상이다(C-5b).

**메인 색.** 다섯을 짝으로 덮는다.

- `--bg-brand`, `--bg-brand-hover`: 채움 색
- `--fg-on-brand`: 채움 위 글자
- `--fg-brand`: 표면 위에 쓰는 브랜드 색 글자
- `--bg-brand-subtle`: 옅은 브랜드 바탕

RN 은 웹과 블록 구성이 다르다. 색은 **2개** 블록을 쓴다: `:root` 와 `@media (prefers-color-scheme: dark) { :root }`.

```css
@import "@eeennsu/native/themes/base.css";

:root {
  --bg-brand: oklch(…);
  --bg-brand-hover: oklch(…);
  --fg-on-brand: oklch(…);
  --fg-brand: oklch(…);
  --bg-brand-subtle: oklch(…);
}

@media (prefers-color-scheme: dark) {
  :root {
    /* 같은 다섯 변수, 다크 값 */
  }
}
```

- `.dark` 블록과 `:root:not(.light)` 블록은 RN 에서 죽으므로 쓰지 않는다. 웹의 3블록 CSS 를 그대로 붙여 넣으면 다크에서 앱의 **라이트** 값이 나온다. 에러가 아니라 무효다(알려진 동작 15).
- 값은 빌드 시점 캐스케이드로 굳고 런타임 CSS 변수로 남지 않는다. NativeWind 의 런타임 오버라이드(`VariableContextProvider`, `vars()`)는 DS 채널이 아니며, 런타임 브랜드 전환은 범위 밖이다(C-5a · C-5b).
- 재선언은 `@eeennsu/tokens` 의 JS 토큰 객체에 닿지 않는다. 앱 코드(Reanimated 등)가 JS 객체에서 색을 읽으면 재선언 전의 값이 나온다(알려진 동작 11). Android 가 그리는 것은 아래 "Android 강조색"을 본다.
- 공개 계약은 semantic 변수 **이름**이다. 이름 변경·삭제는 파괴적 변경(major)이다.
- 짝 대비: `--bg-brand` 를 덮으면 그 위 글자 `--fg-on-brand` 도 함께 본다(`--bg-danger` 와 `--fg-on-danger` 도 같다). DS 는 자기 브랜드의 짝만 4.5:1 을 보장하므로, 앱 색의 짝 대비는 앱이 맞춘다. base 의 on-brand 는 라이트·다크 모두 흰색이다. 채움을 밝게 바꿔 흰 글자가 4.5:1 에 못 미치면 on-brand 를 어두운 값으로 다시 정한다(C-5b R26).
- 채움과 글자 색은 별개 값이다. `--bg-danger` 만 덮으면 글자 빨강(`tone="danger"`)은 따라가지 않는다(`--fg-danger`, C-5b R26).
- 브랜드 색 **글자**에는 `text-fg-brand` 를 쓴다. `text-brand` 는 채움 색이라 다크 surface 위에서 대비가 모자란다(알려진 동작 27).

**표면 관계.** 여섯 변수는 색이라 메인 색과 같은 2블록 규칙을 따른다. 바꿀 때는 짝을 맞춘다.

- `--bg-canvas` 와 `--bg-surface` 를 같은 값으로 두면 Card 경계가 사라지므로 `--border-surface` 에 값을 준다(`className="border border-border"` 로도 막을 수 있다).
- `--bg-surface-muted` 는 canvas · surface 와 구분되게 둔다. 같게 두면 입력 칸 채움이 보이지 않는다(알려진 동작 24 · 25).

**모서리.** `--radius-sm` · `md` · `lg` · `xl` 네 개를 `:root` 한 블록에 쓴다. 스킴과 무관하므로 다크 블록에는 쓰지 않는다. 값은 색과 같이 빌드 시점에 굳는다. Badge · Chip 은 `rounded-xl` 이라 `--radius-xl` 을 줄이면 Card 와 함께 각이 진다. `--radius-full` 은 계약 밖이다.

```css
:root {
  --radius-md: 2px; /* 예시 값 */
}
```

**밀도.** 간격 18키와 글자 7스텝의 크기를 `@theme` 블록에서 다시 선언한다(C-5d). 클래스 이름은 그대로라 화면 코드는 바뀌지 않는다.

```css
@import "@eeennsu/native/themes/base.css";

@theme {
  --spacing-3: 11px; /* 예시 값 */
  --spacing-4: 14px;
  --text-md: 15px;
}
```

- `@theme` 블록은 DS import **뒤에** 쓴다. import 앞에 쓰면 DS 값이 이겨서 에러 없이 조용히 무효가 된다.
- 간격은 18키(`--spacing-1` ~ `--spacing-96`)를 모두 덮을 수 있고 `--spacing-0` 은 대상이 아니다. 글자는 `--text-sm` ~ `--text-4xl` 의 크기만 덮는다.
- 줄 높이는 native 래퍼가 배수로 내므로 글자 크기를 따라 같이 준다. `--text-*--line-height` 와 `--text-*--font-weight` 는 계약 밖이다.
- 컨트롤 높이는 고정값이 아니라 `py + 줄 높이 + 테두리` 라서, 간격이나 글자를 줄이면 Button · Input · Chip 도 같이 준다.
- Icon 의 그림 크기는 JS 숫자라 밀도를 따라 줄지 않는다. `variant="soft"` 의 원(`size-*`)은 간격 변수를 따라간다.
- 바닥은 DS 가 강제하지 않는다. 누름 영역이 44px 아래로 내려가면 앱 책임이다. 간격 `1` · `2` 와 `12` 이상은 그대로 두기를 권한다.

**간격 리듬.** 앱이 정하는 것은 어떤 단계를 쓰는가다(C-7a, 알려진 동작 14). 단계 값 자체는 위 "밀도"(C-5d)로 앱이 덮을 수 있다. 간격은 `className`(`p-4`, `gap-6`, `mt-2` 등)으로만 주고, `padding={16}` 같은 prop 은 없다(C-14). 허용 키는 설치된 토큰 CSS 의 `--spacing-*` 가 정한다. 그 밖의 키(`mt-5`, `mt-17`)는 에러가 아니라 클래스가 생성되지 않는 무효다(알려진 동작 1). 간격 18키 · 글자 7스텝 밖의 새 키(`--spacing-5` 등)를 `@theme` 에 더하지 않는다. 더하면 클래스는 생성되지만 병합(`cn`)이 그 키를 몰라 `px-4 px-5` 처럼 둘이 함께 남는다.

**화면 구조.** 어떤 컴포넌트를 어떤 순서와 배치로 놓는지는 앱이 정한다. 배치의 1순위 수단은 `Stack` · `Box` 이지만 강제는 아니고 `className` 의 레이아웃 유틸리티도 쓴다(C-15). `Stack` 의 배치 prop 은 `direction` · `align` · `justify` · `wrap` 뿐이고, `Box` 는 `children` 과 `className` 만 받는다. 둘 다 `gap` · `padding` prop 은 없다. 컨테이너(Card · Stack · Box)의 자식으로 문자열을 직접 넣을 수 없다. RN `View` 안의 원시 문자열은 크래시하므로 타입이 막는다. 글자는 `Text` 로 감싼다(C-17).

### 바꾸지 않는 것

- **컴포넌트 소스와 내부 형태.** 소비 프로젝트는 컴포넌트 소스를 고치지 않는다(C-2). Button 높이·패딩 같은 컴포넌트 내부 형태를 앱 단위로 바꾸는 통로는 없다. 바꿀 수 있는 것은 위 "표면 관계"와 "모서리"의 변수, 그리고 "밀도"로 함께 바뀌는 것(간격과 글자 크기에서 나오는 패딩·높이)뿐이다. 앱 전체를 바꾸려면 호출 지점마다 `className` 임의값을 반복해야 하고 빠뜨린 곳을 잡는 테스트도 없다(알려진 동작 14).
- **컴포넌트 치수.** 위 "밀도"로 같이 주는 것 말고는 Button 높이·패딩 같은 치수도 앱 단위로 바꾸지 않는다.
- **폰트 패밀리.** 앱 단위로 바꾸지 않는다. 패밀리 이름(`Pretendard` · `JetBrainsMono`)과 줄 높이·무게 스케일은 DS 가 갖는다. 글자 크기는 "밀도"(C-5d)로 앱이 덮을 수 있다. 폰트 파일은 동봉하지 않으며 등록은 앱의 의무다(아래 "RN 에서만 지켜야 하는 것").
- **`--radius-full`.** 원(스피너, 아이콘 바탕)의 기하라서 덮으면 원이 네모가 된다. 덮으면 동작하지만 계약 밖이다.
- **앱이 더하는 색 토큰.** 앱이 자기 색 클래스를 더할 수 있다. `:root` 와 다크 블록에 짝으로 값을 쓰고 `@theme inline` 으로 클래스를 만든다.

  ```css
  :root { --chart-2: #eb6834; }
  @media (prefers-color-scheme: dark) { :root { --chart-2: #d95926; } }
  @theme inline { --color-chart-2: var(--chart-2); }
  ```

  - `inline` 이 아닌 `@theme` 은 다크 블록을 따라가지 못하고 라이트 값에 머문다. 그래서 `@theme inline` 으로 고정한다.
  - 조건은 둘이다. 이름이 DS semantic 이름(`canvas` · `surface` · `brand` · `fg-*` 등)과 겹치지 않는다. 스킴마다 값이 다르면 `:root` 와 다크 블록 두 곳에 짝으로 쓴다.
  - 앱 색은 앱 자신의 요소(`View` 등)에 쓴다. DS 컴포넌트의 `className` 에 준 앱 색은 클래스 이름의 알파벳 순서에서 뒤 이름이 이긴다. `className` 에 적는 순서를 바꿔도 결과는 같다. 그래서 앱 색이 이기기도 지기도 한다(Card 에서는 지고 primary Button 에서는 이긴다). 보장하지 않는다. 병합 키 목록에 앱 색이 없어 DS 기본 색과 충돌이 정리되지 않기 때문이다.
- **shadow 변수와 primitive 변수.** shadow 변수는 재선언 대상이 아니다. primitive 변수(`--ds-*`)는 덮으면 동작하지만 계약 밖이라 이름 안정성이 없다(알려진 동작 13).
- **스케일 밖 임의값.** `bg-[#333]`, `mt-[13px]` 은 타입도 구조도 막지 못하는 **의도된 탈출구**일 뿐 기본 수단이 아니다(C-14 · C-15, 알려진 동작 3). 간격 키는 `96`(384px)이 상한이라 그보다 큰 고정 폭·높이(`w-100` 등)는 없으므로 `w-full`, `max-w-*`, 임의값을 쓴다(알려진 동작 2).

컴포넌트 하나만 다르게 하려면 `className` 을 쓴다. `className` 이 유일한 커스텀 채널이고 `style` 은 열려 있지 않다. DS 기본 스타일과 병합되며 충돌하면 앱이 이긴다. 단 같은 유틸리티 그룹, 같은 변형만 덮는다(C-15, 알려진 동작 4). 앱이 더한 색 클래스(`bg-chart-2` 등)는 병합 키 목록에 없어 이 규칙의 예외다(위 "앱이 더하는 색 토큰"). 색 의도를 받는 prop(`variant` · `tone`)은 열거값만 받는다(C-14).

### 다크 방식

RN 은 hybrid 가 아니라 **OS 단독**이다(C-20 R24). 루트 `.dark` · `.light` 클래스로 OS 설정을 덮는 경로가 없다. 다크 색은 `@media (prefers-color-scheme: dark) { :root { … } }` 한 셀렉터로 나가고, 이 블록은 native 래퍼가 낸다. 토큰 파일의 `.dark` 블록은 RN 에서 무해하게 죽는다. 앱이 색 구성표를 바꾸려면 RN 의 `Appearance.setColorScheme` 을 쓰고, 그러면 `@media` 블록이 따라간다. NativeWind v5 에는 자체 `colorScheme.set` API 가 없다. 유틸리티 변형 `dark:` 는 동작하므로 앱의 `className` 에서 쓸 수 있다. DS 컴포넌트는 semantic 변수로 색을 내므로 `dark:` 를 쓰지 않는다.

### RN 에서만 지켜야 하는 것

**Pretendard 글꼴 등록.** RN 에는 글꼴 상속이 없어서 DS 텍스트 컴포넌트(Text · Button 라벨 · Chip 라벨 · Badge · Label · Input · Textarea · Link · Callout · Stepper)가 각자 `font-sans` 로 `Pretendard` 패밀리를 요청한다(C-7b R26). 폰트 파일은 동봉하지 않으므로 앱이 `Pretendard` 라는 이름으로 등록해야 한다.

- 등록할 무게는 글자 스텝이 쓰는 400 · 600 · 700 이다. 500 도 넣으면 앱의 `className` 에 안전하다.
- 등록하지 않으면 Android 는 기본 글꼴로 조용히 떨어진다. iOS 는 "Unrecognized font family" 메시지를 낸다고 알려져 있으나 기기에서 확인하지 못했다. 등록한 글꼴에 없는 무게는 가까운 무게로 그려진다(알려진 동작 26).
- Expo: `expo-font` 로 같은 이름을 등록한다. 무게별 등록 방법은 SDK 문서를 따른다. DS 는 이 경로를 확인하지 못했다.
- RN CLI Android: `android/app/src/main/res/font/` 에 `pretendard_regular.otf` 처럼 소문자 이름으로 넣고, 같은 폴더의 `pretendard.xml` 에 무게별 `<font>` 를 가진 `<font-family>` 를 둔다. `MainApplication.onCreate` 에서 `ReactFontManager.getInstance().addCustomFont(this, "Pretendard", R.font.pretendard)` 를 부른다. RN 이 `fontWeight` 로 무게를 고른다. 에뮬레이터에서 확인했다.
- Pretendard 는 SIL OFL 1.1 이다.

**JetBrains Mono 글꼴 등록.** `font-mono` 를 쓰면 native 래퍼의 `--font-mono: JetBrainsMono` 가 이 이름의 패밀리를 요청한다. 쓰지 않으면 등록하지 않아도 된다. 라이선스는 SIL OFL 1.1 이다.

- 등록 이름은 `JetBrainsMono` 이고 무게는 400 · 600 · 700 이다.
- Expo 의 `@expo-google-fonts/jetbrains-mono` 는 `JetBrainsMono_400Regular` · `JetBrainsMono_600SemiBold` · `JetBrainsMono_700Bold` 를 내보내는데, 이 export 이름은 등록 이름과 다르다. 키를 `JetBrainsMono` 로 바꿔 등록한다. 예: `useFonts({ JetBrainsMono: JetBrainsMono_400Regular })`. 이 예는 400 하나만 등록한다. 600 · 700 을 무게별로 등록하는 방법은 Pretendard 와 같이 SDK 문서를 따르고, DS 는 이 경로를 확인하지 못했다. 자세한 내용은 구현 노트 F-32 에 있다.
- 무게 유틸리티는 `font-normal` 400 · `font-semibold` 600 · `font-bold` 700 이다. `font-medium` 은 없다.

**Android 강조색.** 메인 색 재선언은 Android 가 그리는 것(스위치 · 커서 · AlertDialog · 날짜 대화상자)과 첫 프레임 창 배경에 닿지 않는다.

- 앱이 `colors.xml` 에 같은 값을 옮겨 적는다.
- 다크에서는 채움 brand 가 어두운 대화상자 위에서 흐려 보일 수 있다. 그때는 `fg-brand` 값을 따로 골라 적는다.

**0.7.0 에서 달라진 것.**

- 밀도 재선언(C-5d)과 앱 색 토큰(`@theme inline`)이 계약이 됐다. 위 "밀도"와 "앱이 더하는 색 토큰"을 본다.
- `bg-success` · `bg-warning` · `bg-info` 가 늘었다. 막대 · 점 · 게이지 같은 도형의 채움 전용이고 위에 글자를 올리지 않는다. 이 변수가 `--color-success` 같은 이름이라 `text-success` · `border-warning` 도 생기지만 글자용이 아니다. 채움 warning 과 canvas 의 대비는 약 3.26:1 로 4.5 에 못 미친다. 글자 색은 그대로 `text-fg-*` 나 `tone` 을 쓴다.
- 간격 `9`(36px) · `10`(40px)이 늘었다. 0.6.0 에서는 없는 클래스라 조용히 무효였던 `size-9` · `p-10` · `bg-warning` 같은 것이 이제 적용된다. 이미 붙여 둔 곳은 화면이 바뀐다.
- `Divider` 가 새로 생겼다. prop 은 `className?` 뿐이고 1px `border.default` 가로선이며 보조 기술에서는 숨긴다.
- `Icon` 에 `variant="plain" | "soft"` 가 생겼다. `soft` 는 원 안에 아이콘을 그리고 지름은 `size` 가 정한다(sm 32 · md 36 · lg 40, `size-8` · `size-9` · `size-10`). 원 채움은 tone 에 따라 brand · success · warning · info · danger 는 `bg-<tone>-subtle`, default · muted 는 `bg-surface-muted` 다. 그림 크기는 JS 숫자라 밀도를 따르지 않지만 원은 따른다.
- `Icon` 의 `svg` prop 은 아이콘 컴포넌트를 직접 받는다. `name` 과 `svg` 중 정확히 하나만 준다. 앱 아이콘은 `lucide-react-native/icons/<이름>` 경로로 import 한다. 앱이 `lucide-react-native` 를 직접 의존성으로 설치하고 DS 와 같은 버전(`1.41.0`)을 쓴다. DS 의 `dependencies` 라서 pnpm 격리 레이아웃에서는 앱이 import 로 찾지 못한다. 목록 파일에서 import 하면 아이콘 전부가 번들에 든다(구현 노트 F-22).
- `Text` 에 `numberOfLines?: number` 가 생겼다. RN Text 로 그대로 넘어간다.
- `@eeennsu/tokens` 에서 웹 계약 export 와 `component` 의 웹 전용 키 일곱(`dialog` · `drawer` · `tooltip` · `table` · `codeBlock` · `tabs` · `collapsible`)이 빠졌다.

**0.6.0 에서 달라진 것.**

- tone 이 일곱이 됐다: brand · success · warning · info 가 늘었다. 글자 스텝에 `3xl` · `4xl`, 간격 키에 32 · 40 · 48 · 64 · 80 · 96 이 늘었다. `Record<Tone, …>` 나 `Record<TypographyStep, …>` 처럼 전수 맵을 가진 앱은 새 키를 더해야 타입이 맞는다.
- Card 에 1px 테두리(`border-surface`)가 생겼다. 안쪽 폭이 2px 줄어든다.
- 0.5.0 에서는 없는 클래스라 조용히 무효였던 `font-bold` · `w-64` · `text-3xl` 같은 것이 이제 적용된다. 그 클래스를 이미 붙여 둔 곳은 화면이 바뀐다.
- Callout 의 뜻은 글로 전한다. 색만으로 구분하지 않는다.
- Link · Callout · Stepper 는 native 에도 있다. 웹 Link 는 문서 이동(`href`)이고 문단 속 링크는 Prose `a` 인 반면, native Link 는 `onPress` 로 화면을 옮긴다. Collapsible 과 Prose 는 웹 전용이라 native 에 없다.

**배수 line-height.** react-native-css 는 line-height 를 단위 없는 배수로 읽는다. `px` 값을 그대로 두면 `fontSize 20 × 28 = 560` 이 되어 화면이 무너지고, `rem` 도 같은 방식으로 틀린다. 그래서 native 래퍼가 `--text-<step>--line-height` 를 배수로 다시 낸다(알려진 동작 16). 줄 높이는 `text-<step>` 클래스로 정하고, 앱 CSS 에서 `px`·`rem` 으로 직접 선언하지 않는다. 앱의 `className="text-lg"` 도 크기·줄 높이·무게 세 값이 모두 적용된다. className 의 line-height 임의값(`leading-[22px]` 등)은 탈출구로도 쓰지 않는다. react-native-css 가 이 값의 단위를 어떻게 읽는지는 DS 가 확인하지 못했다.

**웹과 다르게 동작하는 것.** 웹 패키지(0.6.0)와 비교한 기록이다.

- Button · Chip · Link 의 `className` 은 표면(Pressable)에 붙는다. 글자 클래스(`text-*`, `tabular-nums`)는 라벨에 닿지 않는다(알려진 동작 22).
- `Icon` 의 그림 크기는 `size` prop 만 정한다. `className` 의 `size-*` · `w-*` · `h-*` 는 바꾸지 못한다. 배치·변형·투명도 클래스(`ml-*`, `absolute`, `self-*`, `rotate-*`, `opacity-*`)는 svg 를 감싼 루트 View 에 걸리고, 색 클래스(`text-*`)만 svg 색으로 간다(알려진 동작 20).
- `font-variant-numeric` 유틸리티 중 `tabular-nums` 만 동작한다(알려진 동작 17).
- Link 는 `self-start` 라서 `align="center"` 인 가로 Stack 에서는 위로 붙는다. 가운데에 맞추려면 `className="self-center"` 를 준다. 누름 영역은 글자 줄 높이(24dp)이고 `hitSlop` 이 없어 알려진 동작 18 의 48dp 에 못 미친다.
- Button(sm · md)과 Chip 은 세로 `hitSlop` 으로 누름 영역 48dp 를 채운다. 세로로 쌓을 때 sm 은 18, md 는 6, Chip 줄은 10 이상 띄운다. 겹치면 뒤 형제가 누름을 가져간다. Input · Textarea 에는 `hitSlop` 이 없어 sm · md 는 48dp 에 못 미치므로 터치 폼은 `lg` 를 권한다(알려진 동작 18).

### 어휘 위치

어휘 목록은 이 문서에 옮겨 적지 않는다. 옮겨 적은 목록은 버전이 오르면 어긋나므로 설치된 버전의 파일이 기준이다.

- 색·간격·글자 스텝·radius·shadow: `themes/<brand>.css` 가 import 하는 `@eeennsu/tokens/themes/<brand>.css`. `@theme` 블록이 스케일을, `@theme inline` 블록이 semantic 색 매핑을 갖고, `:root` 에 semantic 변수가 있다. 이 패키지의 `themes/<brand>.css` 는 거기에 RN 다크 블록, 배수 line-height, `--font-sans`, `--font-mono`, `tabular-nums` 선언을 더한다.
- 컴포넌트와 prop 타입: `dist/index.d.ts` 가 내보내는 것이 공개 컴포넌트이고, 컴포넌트별 타입은 `dist/<컴포넌트>.d.ts` 에 있다. 공용 prop 계약과 `IconName` 은 `@eeennsu/tokens` 의 `dist/contracts.d.ts` 에 있다.

`@eeennsu/tokens` 는 이 패키지의 `dependencies` 라서 앱의 직접 의존성이 아니다. `node-linker=hoisted` 설치에서는 최상위 `node_modules/@eeennsu/tokens/` 에 있다. pnpm 격리 레이아웃(기본값)에서는 최상위 `node_modules/@eeennsu/` 에 `native` 만 보이고, `tokens` 는 이 패키지 실경로(`node_modules/.pnpm/@eeennsu+native@…/node_modules/@eeennsu/native`) 옆의 `../tokens` 에 있다. pnpm 의 기본 hoist 설정이면 `node_modules/.pnpm/node_modules/@eeennsu/tokens/` 에도 있다.
