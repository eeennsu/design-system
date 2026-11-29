/**
 * C-19 착수 게이트 (plan.md §2.2) 판정 (a) — jest-expo + RNTL 14.
 *
 * 이 파일은 게이트 결과를 고정하는 특성화 테스트다. 통과/실패 판정은
 * docs/gate-c19.md 에 있고, 여기서는 **관측된 동작**을 그대로 단언한다.
 * 실패로 기록된 항목(2)(4)(5)도 단언이 있다 — 나중에 NativeWind 가 고쳐지면
 * 이 테스트가 깨져서 알려주는 것이 목적이다.
 *
 * 색 값은 토큰 CSS 의 oklch 를 react-native-css 가 sRGB 로 환산한 결과다.
 */
import { Button, Card, cn } from "@eeennsu/native";
import { colors } from "@eeennsu/tokens/brands/base";
import { cleanup, render, screen } from "@testing-library/react-native";
import { View as ReactNativeView } from "react-native";
import type { ReactElement } from "react";
import { registerCSS } from "react-native-css/jest";
import { Text, View } from "react-native-css/components";

import { setColorScheme } from "./color-scheme";
import { compileGlobalCss, hasClass } from "./gate-css";

/** :root 의 --bg-brand = blue-550 oklch(56.8% 0.201 259.681) (R26) */
const BRAND_LIGHT = "#206fea";
/** @media 다크의 --bg-brand. R26 부터 라이트와 같은 blue-550 이다 */
const BRAND_DARK = "#206fea";
/** @media 다크의 --bg-danger = red-600 oklch(57.7% 0.245 27.325) (R26) */
const DANGER_DARK = "#e7000b";

async function styleOf(
  className: string,
  { extraCss = "", scheme = null as "light" | "dark" | null } = {},
) {
  // 앞 렌더가 남아 있으면 스킴 전환이 그 트리를 act 밖에서 갱신한다.
  await cleanup();
  registerCSS(await compileGlobalCss(extraCss));
  setColorScheme(scheme);
  await render(<View testID="probe" className={className} />);
  return screen.getByTestId("probe").props.style;
}

describe("(1) @theme inline — 통과", () => {
  test("bg-brand 이 :root 의 --bg-brand 해석값으로 칠해진다", async () => {
    expect(await styleOf("bg-brand")).toEqual({ backgroundColor: BRAND_LIGHT });
  });

  test("간격 · radius 도 토큰 값 그대로 들어온다", async () => {
    // Card recipe 의 클래스라 DS dist 에 있다(아래 (3) 참조). R26: p-4 rounded-lg → p-6 rounded-xl
    expect(await styleOf("p-6 rounded-xl")).toEqual({
      padding: 24,
      borderRadius: 20,
    });
  });
});

describe("(2) .dark 루트 셀렉터 — 실패(무시)", () => {
  test("소비자가 쓴 .dark 블록은 무시된다 — 값은 래퍼 다크 블록이 정한다", async () => {
    const style = await styleOf("bg-brand", {
      extraCss: `.dark { --bg-brand: rgb(10 11 12); }`,
      scheme: "dark",
    });
    expect(style).toEqual({ backgroundColor: BRAND_DARK });
  });

  test("대신 dark: 유틸리티 변형은 동작한다", async () => {
    const extraCss = `@source inline("dark:bg-danger");`;
    expect(await styleOf("bg-brand dark:bg-danger", { extraCss, scheme: "dark" })).toEqual({
      backgroundColor: DANGER_DARK,
    });
    expect(await styleOf("bg-brand dark:bg-danger", { extraCss, scheme: "light" })).toEqual({
      backgroundColor: BRAND_LIGHT,
    });
  });
});

describe("T-N0 native 래퍼 다크 블록 — (2)·(4) 실패의 우회", () => {
  test("래퍼의 @media (prefers-color-scheme: dark) { :root } 가 다크에서 적용된다", async () => {
    expect(await styleOf("bg-brand", { scheme: "dark" })).toEqual({
      backgroundColor: BRAND_DARK,
    });
    expect(await styleOf("bg-brand", { scheme: "light" })).toEqual({
      backgroundColor: BRAND_LIGHT,
    });
  });

  test("surface · fg 도 함께 다크 값이 된다", async () => {
    expect(await styleOf("bg-surface text-fg", { scheme: "dark" })).toEqual({
      backgroundColor: "#18181b", // zinc-900 (R26)
      color: "#f4f4f5", // zinc-100
    });
  });
});

describe("(3) @source — 통과", () => {
  test("래퍼의 @source \"../dist\" 만으로 클래스가 생성된다", async () => {
    // 이 컴파일은 global.css 한 줄에서만 출발한다(gate-css.ts 가 base 를 앱 밖으로 둔다).
    // 따라서 나오는 클래스는 전부 @eeennsu/native 의 dist 에서 스캔된 것이다.
    const css = await compileGlobalCss();
    expect(hasClass(css, "text-fg-muted")).toBe(true); // Text tone="muted"
    expect(hasClass(css, "bg-danger")).toBe(true); // Button variant="danger"
    expect(hasClass(css, "rounded-xl")).toBe(true); // Card (R26, 이전 rounded-lg)
    expect(hasClass(css, "border-border-surface")).toBe(true); // Card · Input (R28)
    expect(hasClass(css, "rounded-full")).toBe(true); // Icon soft (R29)
  });

  test("DS 가 쓰지 않는 클래스는 생성되지 않는다", async () => {
    const css = await compileGlobalCss();
    // rounded-full 은 R28 에서 한 번 빠졌다가 R29 Icon soft 가 다시 쓴다(위 양성 목록).
    for (const className of ["p-24", "shadow-lg", "bg-overlay", "rounded-sm"]) {
      expect(hasClass(css, className)).toBe(false);
    }
  });
});

describe("(4) @media (prefers-color-scheme: dark) — :not(.light) 만 실패", () => {
  test(":root:not(.light) 는 다크에서도 적용되지 않는다 — 래퍼 다크 값이 남는다", async () => {
    const style = await styleOf("bg-brand", {
      extraCss: `@media (prefers-color-scheme: dark) { :root:not(.light) { --bg-brand: rgb(7 8 9); } }`,
      scheme: "dark",
    });
    expect(style).toEqual({ backgroundColor: BRAND_DARK });
  });

  test(":not(.light) 을 뺀 :root 는 다크에서 적용된다", async () => {
    const extraCss = `@media (prefers-color-scheme: dark) { :root { --bg-brand: rgb(4 5 6); } }`;
    expect(await styleOf("bg-brand", { extraCss, scheme: "dark" })).toEqual({
      backgroundColor: "#040506",
    });
    expect(await styleOf("bg-brand", { extraCss, scheme: "light" })).toEqual({
      backgroundColor: BRAND_LIGHT,
    });
  });
});

describe("(5) 복합 폰트 변수 — T-N0 배수 처리 후 통과", () => {
  test("text-xl 이 fontSize · lineHeight · fontWeight 세 값을 다 적용한다", async () => {
    registerCSS(await compileGlobalCss());
    await render(
      <Text testID="probe" className="text-xl">
        x
      </Text>,
    );
    // T-N0 이 native 래퍼에서 배수(30 / 22)로 다시 내므로 22 * 1.36… = 30 이 된다(plan D-31, R26 값).
    expect(screen.getByTestId("probe").props.style).toEqual({
      fontSize: 22,
      lineHeight: 30,
      fontWeight: 700,
    });
  });

  test("line-height 를 단위 없는 배수로 내면 맞는다", async () => {
    registerCSS(await compileGlobalCss(`@theme { --text-xl--line-height: 1.4; }`));
    await render(
      <Text testID="probe" className="text-xl">
        x
      </Text>,
    );
    // 1.4 배수를 직접 주면 22 * 1.4 = 30.8 이다 — 단위 없는 배수가 fontSize 에 곱해진다
    expect(screen.getByTestId("probe").props.style).toEqual({
      fontSize: 22,
      lineHeight: 30.8,
      fontWeight: 700,
    });
  });
});

describe("(6) 소비자 :root 재선언 last-wins — 통과(블록 형태 제한)", () => {
  const CONSUMER_LIGHT = "#010203";
  const CONSUMER_DARK = "#070809";

  test(":root 재선언이 토큰 값을 이긴다", async () => {
    const style = await styleOf("bg-brand", {
      extraCss: `:root { --bg-brand: rgb(1 2 3); }`,
      scheme: "light",
    });
    expect(style).toEqual({ backgroundColor: CONSUMER_LIGHT });
  });

  test("웹과 같은 3블록을 쓰면 다크가 라이트 값에 머문다", async () => {
    const extraCss = `
      :root { --bg-brand: rgb(1 2 3); }
      .dark { --bg-brand: rgb(4 5 6); }
      @media (prefers-color-scheme: dark) { :root:not(.light) { --bg-brand: rgb(7 8 9); } }
    `;
    expect(await styleOf("bg-brand", { extraCss, scheme: "dark" })).toEqual({
      backgroundColor: CONSUMER_LIGHT,
    });
  });

  test("RN 용 2블록(:root + @media :root)은 라이트 · 다크 모두 이긴다", async () => {
    const extraCss = `
      :root { --bg-brand: rgb(1 2 3); }
      @media (prefers-color-scheme: dark) { :root { --bg-brand: rgb(7 8 9); } }
    `;
    expect(await styleOf("bg-brand", { extraCss, scheme: "light" })).toEqual({
      backgroundColor: CONSUMER_LIGHT,
    });
    expect(await styleOf("bg-brand", { extraCss, scheme: "dark" })).toEqual({
      backgroundColor: CONSUMER_DARK,
    });
  });
});

describe("(8) 래퍼 구성", () => {
  test("소비자가 tailwindcss 를 또 import 하면 preflight 만 중복된다", async () => {
    const single = await compileGlobalCss();
    const duplicated = await compileGlobalCss(`@import "tailwindcss";`);
    const preflight = (css: string) => (css.match(/box-sizing: border-box/g) ?? []).length;
    const utility = (css: string) => (css.match(/\.bg-brand \{/g) ?? []).length;

    expect(preflight(single)).toBe(1);
    expect(preflight(duplicated)).toBe(2);
    expect(utility(single)).toBe(1);
    expect(utility(duplicated)).toBe(1);
  });

  test("nativewind/theme 는 --spacing 리셋과 함께 쓸 수 없다", async () => {
    await expect(compileGlobalCss(`@import "nativewind/theme";`)).rejects.toThrow(
      /--spacing\(…\) function requires/,
    );
  });

  test("--spacing 을 되살리면 nativewind/theme 가 컴파일된다", async () => {
    const style = await styleOf("bg-brand", {
      extraCss: `@import "nativewind/theme";\n@theme { --spacing: 4px; }`,
    });
    expect(style).toEqual({ backgroundColor: BRAND_LIGHT });
  });
});

describe("(9) 테스트 환경 className 해석 — 통과(컴포넌트 출처 제한)", () => {
  test("react-native-css/components 의 View 는 className 을 style 로 푼다", async () => {
    expect(await styleOf("bg-brand")).toEqual({ backgroundColor: BRAND_LIGHT });
  });

  test("순수 react-native 의 View 는 jest 에서 className 을 풀지 못한다", async () => {
    registerCSS(await compileGlobalCss());
    await render(<ReactNativeView testID="probe" className="bg-brand" />);
    const props = screen.getByTestId("probe").props;
    expect(props.style).toBeUndefined();
    expect(props.className).toBe("bg-brand");
  });
});

async function textStyleOf(className: string, extraCss = "") {
  await cleanup();
  // 탐지 대상 소스가 없어 probe 클래스를 직접 생성시킨다(소비자 소스가 쓴 것과 같다).
  registerCSS(await compileGlobalCss(`@source inline("${className}");` + "\n" + extraCss));
  setColorScheme(null);
  await render(<Text testID="probe" className={className} />);
  return screen.getByTestId("probe").props.style;
}

describe("R28 게이트 (1) :root 의 --radius-md 재선언 — C-5c RN", () => {
  test("재선언하면 rounded-md 가 따라간다", async () => {
    expect(await styleOf("rounded-md", { extraCss: ":root { --radius-md: 2px; }" })).toMatchObject({
      borderRadius: 2,
    });
  });

  test("대조군: 재선언 없으면 12", async () => {
    expect(await styleOf("rounded-md")).toMatchObject({ borderRadius: 12 });
  });
});

describe("R28 게이트 (2) text-* 와 font-* 굵기 합성", () => {
  // react-native-css 는 fontWeight 를 숫자로 낸다("400" 문자열이 아니다).
  test.each([
    ["text-lg font-normal", 400],
    ["font-normal text-lg", 400],
    ["text-md font-bold", 700],
    ["font-bold text-md", 700],
  ])("%s -> fontWeight %s", async (className, weight) => {
    expect(await textStyleOf(className)).toMatchObject({ fontWeight: weight });
  });
});

describe("R28 게이트 (3) font-mono", () => {
  test("fontFamily 가 JetBrainsMono", async () => {
    expect(await textStyleOf("font-mono")).toMatchObject({ fontFamily: "JetBrainsMono" });
  });
});

describe("R28 게이트 (4) 큰 간격 · text-4xl", () => {
  test("h-64 max-h-96", async () => {
    expect(await styleOf("h-64 max-h-96", { extraCss: `@source inline("h-64 max-h-96");` })).toMatchObject({ height: 256, maxHeight: 384 });
  });

  test("text-4xl 은 48 / 56", async () => {
    expect(await textStyleOf("text-4xl")).toMatchObject({ fontSize: 48, lineHeight: 56 });
  });
});

// R29 게이트. 밀도(C-5d)는 @theme 로 재선언한다 — dist 에 없는 값이라 probe 클래스는 @source inline 으로 생성시킨다.
const DENSITY = "@theme { --spacing-4: 14px; --text-md: 15px; }";
const DENSITY_ROOT = ":root { --spacing-4: 14px; --text-md: 15px; }";

/** DS 컴포넌트 위 앱 색 검증용 — decisions-r29 6절 방식을 `@theme inline` 으로 맞췄다(R29 게이트 3). */
const APP_COLOR = `
:root { --chart-2: #eb6834; }
@media (prefers-color-scheme: dark) { :root { --chart-2: #d95926; } }
@theme inline { --color-chart-2: var(--chart-2); }
@source inline("bg-chart-2 text-chart-2");
`;

/** DS 컴포넌트를 렌더한 뒤 루트 style 을 읽는다. */
async function rootStyleOf(ui: ReactElement, extraCss = "") {
  await cleanup();
  registerCSS(await compileGlobalCss(extraCss));
  setColorScheme(null);
  await render(ui);
  return (screen.toJSON() as { props: Record<string, unknown> }).props.style;
}

describe("R29 게이트 (1) 밀도 재선언 — C-5d RN", () => {
  test("@theme 재선언이 p-4 · text-md 에 닿는다", async () => {
    expect(
      await styleOf("p-4", { extraCss: DENSITY + '\n@source inline("p-4");' }),
    ).toMatchObject({ padding: 14 });
    expect(await textStyleOf("text-md", DENSITY)).toMatchObject({ fontSize: 15 });
  });

  test("@theme 재선언이 Button md 의 가로 패딩과 라벨 글자에 닿는다", async () => {
    const style = await rootStyleOf(<Button label="확인" />, DENSITY);
    expect(JSON.stringify(style)).toMatch(/"padding(Horizontal|Inline|Left)":14/);
    expect(screen.getByText("확인").props.style).toMatchObject({ fontSize: 15 });
  });

  test(":root 재선언은 p-4 · text-md 에 닿는다", async () => {
    // 관측값: :root 블록은 밀도에 닿는다
    expect(
      await styleOf("p-4", { extraCss: DENSITY_ROOT + '\n@source inline("p-4");' }),
    ).toMatchObject({ padding: 14 });
    expect(await textStyleOf("text-md", DENSITY_ROOT)).toMatchObject({ fontSize: 15 });
  });

  test("대조군: 재선언 없으면 p-4 16, text-md 16", async () => {
    expect(await styleOf("p-4", { extraCss: '@source inline("p-4");' })).toMatchObject({
      padding: 16,
    });
    expect(await textStyleOf("text-md")).toMatchObject({ fontSize: 16 });
  });
});

describe("R29 게이트 (2) 밀도와 줄 높이", () => {
  test("text-md 의 lineHeight 는 재선언한 fontSize 의 1.5배다", async () => {
    expect(await textStyleOf("text-md", DENSITY)).toMatchObject({ fontSize: 15, lineHeight: 22.5 });
  });
});

describe("R29 게이트 (3) 앱 색 토큰", () => {
  test("bg-chart-2 · text-chart-2 가 생성되고 스킴을 따른다", async () => {
    expect(await styleOf("bg-chart-2", { extraCss: APP_COLOR })).toEqual({
      backgroundColor: "#eb6834",
    });
    expect(await styleOf("bg-chart-2", { extraCss: APP_COLOR, scheme: "dark" })).toEqual({
      backgroundColor: "#d95926",
    });
    expect(await textStyleOf("text-chart-2", APP_COLOR)).toEqual({ color: "#eb6834" });
  });

  test("비-inline @theme 은 다크 블록을 따르지 않는다", async () => {
    const themeOnly = APP_COLOR.replace("@theme inline", "@theme");
    expect(await styleOf("bg-chart-2", { extraCss: themeOnly })).toEqual({
      backgroundColor: "#eb6834",
    });
    // 관측값: 비-inline @theme 은 var 를 테마 변수에 묶어 다크 블록을 따르지 않는다 — 계약은 @theme inline (R29 게이트 3)
    expect(await styleOf("bg-chart-2", { extraCss: themeOnly, scheme: "dark" })).toEqual({
      backgroundColor: "#eb6834",
    });
  });

  test("DS 컴포넌트 위 앱 색 — Card · Button", async () => {
    // 관측값: 승패는 클래스 이름 순서에 달렸다 — 계약 밖(decisions-r29 11)
    const card = await rootStyleOf(<Card className="bg-chart-2">{null}</Card>, APP_COLOR);
    expect(card).toMatchObject({ backgroundColor: "#fff" });
    const button = await rootStyleOf(<Button label="확인" className="bg-chart-2" />, APP_COLOR);
    expect(button).toMatchObject({ backgroundColor: "#eb6834" });
    expect(cn("bg-surface", "bg-chart-2")).toBe("bg-surface bg-chart-2");
  });
});

describe("R29 게이트 (4) 새 키", () => {
  test("size-9 p-10 · size-10", async () => {
    expect(
      await styleOf("size-9 p-10", { extraCss: '@source inline("size-9 p-10");' }),
    ).toMatchObject({ width: 36, height: 36, padding: 40 });
    expect(await styleOf("size-10", { extraCss: '@source inline("size-10");' })).toMatchObject({
      width: 40,
      height: 40,
    });
  });

  test("bg-warning 이 생성되고 orange-600 이다", async () => {
    expect(colors.light.bg.warning).toBe("oklch(64.6% 0.222 41.116)"); // primitive.color.orange.600
    const style = await styleOf("bg-warning", { extraCss: '@source inline("bg-warning");' });
    expect(style.backgroundColor).toBeDefined();
    expect(style).toEqual({ backgroundColor: "#f54900" }); // orange-600 의 jest 환산값
  });
});
