/**
 * T-R1 RN 검증 (AC-11 RN절 · AC-19 (c) · AC-22 · AC-25 · AC-26 RN절).
 *
 * 게이트 (9) 가 `react-native-css/components` 출처면 jest 에서 className 이 style 로
 * 풀린다는 것을 확인했으므로, 격하(className prop 스냅샷) 없이 style 로 본다.
 * `@eeennsu/native` 컴포넌트는 그 출처를 쓴다(T-N1).
 *
 * DS 컴포넌트에는 `testID` prop 이 없다(AC-11a: 스프레드 없음). 그래서 조회는
 * 접근성 이름·텍스트·렌더 트리로 한다 — 소비자가 실제로 쓸 수 있는 것과 같은 경로다.
 */
import {
  Badge,
  Box,
  Button,
  Callout,
  Card,
  Chip,
  Divider,
  Icon,
  Input,
  Label,
  Link,
  Stack,
  Stepper,
  Text,
  Textarea,
} from "@eeennsu/native";
import { cleanup, fireEvent, render, screen } from "@testing-library/react-native";
import Utensils from "lucide-react-native/icons/utensils";
import type { ReactElement } from "react";
import { registerCSS } from "react-native-css/jest";

import App from "../App";
import { setColorScheme } from "./color-scheme";
import { compileAppCss } from "./gate-css";

// App 이 import 하는 global.css 는 Metro 용이다. jest 는 compileAppCss 로 따로 등록한다.
jest.mock("../global.css", () => ({}));

/** 앱 `global.css` 가 재선언한 값. `apps/verify-next`(R29 에 삭제, 태그 `web-final-0.6.0`)와 같은 초록이다(C-5b). */
const APP_BRAND_LIGHT = "#11a22f";
const APP_BRAND_DARK = "#5bbe62";

/** 재선언하지 않은 값 — DS 기본을 그대로 따라야 한다(AC-26 격리). */
const DS_DANGER_LIGHT = "#e7000b";
const DS_FG_LIGHT = "#101828";
const DS_WARNING_LIGHT = "#973c00"; // amber-800 (R28, 아래 실행으로 확정)
const DS_SURFACE_LIGHT = "#fff";
const DS_SURFACE_DARK = "#18181b"; // zinc-900 (R26)
const DS_SURFACE_MUTED_LIGHT = "#e5e7eb"; // gray-200 (R26 채움 톤)
const DS_ON_BRAND = "#fff";
/** base 다크의 on-brand · on-danger 는 R26 부터 다시 흰색이다 — 다크 brand · danger 가 진한 채움이다. */
const DS_ON_BRAND_DARK = "#fff";
const DS_FG_MUTED_LIGHT = "#5a6374"; // gray-550 (R26)
const DS_FG_MUTED_DARK = "#9f9fa9"; // zinc-400 (R26)

async function mount(
  ui: ReactElement,
  scheme: "light" | "dark" = "light",
  extraCss = "",
): Promise<void> {
  await cleanup();
  registerCSS(await compileAppCss(extraCss));
  setColorScheme(scheme);
  await render(ui);
}

/** 렌더 트리 루트의 style. 단일 컴포넌트를 마운트했을 때만 쓴다. */
function rootStyle(): Record<string, unknown> {
  const tree = screen.toJSON();
  if (!tree || Array.isArray(tree)) throw new Error("루트가 하나가 아니다");
  return (tree.props as { style?: Record<string, unknown> }).style ?? {};
}

describe("AC-22 label 이 RN 접근성 이름이 된다", () => {
  test("Button 은 가시 텍스트이자 accessibilityLabel 이다", async () => {
    await mount(<Button label="로그인" />);
    expect(screen.getByRole("button", { name: "로그인" })).toBeTruthy();
    // C-13: label 은 아이콘이 있든 없든 항상 렌더된다(알려진 동작 9).
    expect(screen.getByText("로그인")).toBeTruthy();
  });

  test("Input 은 accessibilityLabel 로만 간다 — 가시 라벨이 아니다", async () => {
    await mount(<Input label="이메일" placeholder="you@example.com" />);
    expect(screen.getByLabelText("이메일")).toBeTruthy();
    expect(screen.queryByText("이메일")).toBeNull();
  });

  test("invalid 는 테두리 색까지만 간다 — RN 에 aria-invalid 가 없다", async () => {
    await mount(<Input label="이메일" invalid />);
    expect(screen.getByLabelText("이메일").props.style).toMatchObject({
      borderColor: DS_DANGER_LIGHT,
    });
    // 오류를 읽히는 건 소비자가 놓는 Text tone="danger" 다(C-21 과 같은 방식).
    expect(screen.getByLabelText("이메일").props["aria-invalid"]).toBeUndefined();
  });

  test("kind 가 RN 속성으로 파생된다(C-11)", async () => {
    await mount(
      <Stack>
        <Input label="비밀번호" kind="password" />
        <Input label="이메일" kind="email" />
      </Stack>,
    );
    const password = screen.getByLabelText("비밀번호");
    expect(password.props.secureTextEntry).toBe(true);
    expect(password.props.textContentType).toBe("password");

    const email = screen.getByLabelText("이메일");
    expect(email.props.keyboardType).toBe("email-address");
    expect(email.props.autoCapitalize).toBe("none");
  });
});

describe("AC-26 RN절 소비자 :root 재선언", () => {
  test("재선언한 --bg-brand 가 라이트에서 적용된다", async () => {
    await mount(<Stack className="bg-brand">{null}</Stack>, "light");
    expect(rootStyle()).toMatchObject({ backgroundColor: APP_BRAND_LIGHT });
  });

  test("@media 블록이 다크에서 적용된다 — RN 은 2블록이다", async () => {
    await mount(<Stack className="bg-brand">{null}</Stack>, "dark");
    expect(rootStyle()).toMatchObject({ backgroundColor: APP_BRAND_DARK });
  });

  test("재선언하지 않은 변수는 DS 기본값 그대로다(격리)", async () => {
    await mount(<Stack className="bg-danger">{null}</Stack>, "light");
    expect(rootStyle()).toMatchObject({ backgroundColor: DS_DANGER_LIGHT });
  });
});

describe("AC-19 (c) 색 구성표", () => {
  test("코드 0줄로 OS 다크를 따른다", async () => {
    await mount(<Card>{null}</Card>, "light");
    expect(rootStyle()).toMatchObject({ backgroundColor: DS_SURFACE_LIGHT });

    await mount(<Card>{null}</Card>, "dark");
    expect(rootStyle()).toMatchObject({ backgroundColor: DS_SURFACE_DARK });
  });

  test("R28 Card 는 1px 경계선을 투명 border.surface 로 그린다", async () => {
    await mount(<Card>{null}</Card>, "light");
    expect(rootStyle()).toMatchObject({ borderWidth: 1 });
    expect(rootStyle().borderColor).toBe("#0000"); // jest-converted transparent
  });
});

describe("AC-11 RN절 · AC-25 className 병합", () => {
  test("소비자 className 이 DS 기본 배경을 이긴다", async () => {
    await mount(
      <Stack direction="row">
        <Button label="기본" variant="primary" />
        <Button label="변경" variant="primary" className="bg-danger mt-6" />
      </Stack>,
    );
    expect(screen.getByRole("button", { name: "기본" }).props.style).toMatchObject({
      backgroundColor: APP_BRAND_LIGHT,
    });
    expect(screen.getByRole("button", { name: "변경" }).props.style).toMatchObject({
      backgroundColor: DS_DANGER_LIGHT,
      marginTop: 24,
    });
  });

  test("Text 스텝이 세 값을 함께 적용한다(T-N0 배수 line-height)", async () => {
    await mount(
      <Text size="xl" tone="default">
        제목
      </Text>,
    );
    expect(rootStyle()).toMatchObject({
      fontFamily: "Pretendard", // native 래퍼의 --font-sans (C-7b R26)
      fontSize: 22,
      lineHeight: 30,
      fontWeight: 700,
      color: DS_FG_LIGHT,
    });
  });

  test("Text tone=warning 이 fg.warning 색이다(R28)", async () => {
    await mount(<Text tone="warning">주의</Text>);
    expect(rootStyle()).toMatchObject({ color: DS_WARNING_LIGHT });
  });
});

describe("N-16 추가 4개 — Textarea · Label · Badge · Box", () => {
  test("Label 이 같은 id 의 Input · Textarea 를 accessibilityLabelledBy 로 가리킨다", async () => {
    await mount(
      <Stack>
        <Label htmlFor="email">이메일 주소</Label>
        <Input id="email" label="이메일" />
        <Label htmlFor="memo">메모 입력</Label>
        <Textarea id="memo" label="메모" />
      </Stack>,
    );
    // label 과 다른 가시 텍스트로 찾는다 — accessibilityLabel 이 아니라 연결로 찾았다는 뜻이다.
    // 연결이 있으면 RNTL 은 ARIA 처럼 연결된 텍스트를 이름으로 삼는다(labelledby > label).
    expect(screen.getByLabelText("이메일 주소").props.accessibilityLabel).toBe("이메일");
    expect(screen.getByLabelText("메모 입력").props.accessibilityLabel).toBe("메모");
  });

  test("htmlFor 가 없으면 연결 없이 가시 텍스트만 남는다", async () => {
    await mount(
      <Stack>
        <Label>메모</Label>
        <Textarea label="메모 칸" />
      </Stack>,
    );
    expect(screen.getByText("메모").props.nativeID).toBeUndefined();
    expect(screen.getByLabelText("메모 칸").props.accessibilityLabelledBy).toBeUndefined();
  });

  test("Label 은 웹과 같은 text-sm · text-fg 다", async () => {
    await mount(<Label>이메일</Label>);
    expect(rootStyle()).toMatchObject({ fontSize: 14, lineHeight: 20, color: DS_FG_LIGHT });
  });

  test("Textarea size 가 행수로 간다 — 3 / 5 / 8 (plan D-14)", async () => {
    await mount(
      <Stack>
        <Textarea label="작게" size="sm" />
        <Textarea label="기본" />
        <Textarea label="크게" size="lg" />
      </Stack>,
    );
    expect(screen.getByLabelText("작게").props.numberOfLines).toBe(3);
    expect(screen.getByLabelText("기본").props.numberOfLines).toBe(5);
    expect(screen.getByLabelText("크게").props.numberOfLines).toBe(8);

    const textarea = screen.getByLabelText("기본");
    expect(textarea.props.multiline).toBe(true);
    expect(textarea.props.textAlignVertical).toBe("top");
  });

  test("Textarea 글자 크기는 size 와 무관하게 Input md 다", async () => {
    await mount(<Textarea label="크게" size="lg" invalid />);
    expect(screen.getByLabelText("크게").props.style).toMatchObject({
      fontSize: 16,
      borderColor: DS_DANGER_LIGHT,
    });
  });

  test("Badge 는 표면과 글자에 variant 색을 나눠 건다", async () => {
    await mount(<Badge variant="primary">신규</Badge>);
    expect(rootStyle()).toMatchObject({ backgroundColor: APP_BRAND_LIGHT });
    expect(screen.getByText("신규").props.style).toMatchObject({ color: DS_ON_BRAND, fontSize: 14 });
  });

  test("R28 Badge 모서리는 xl(20)이다", async () => {
    await mount(<Badge variant="primary">신규</Badge>);
    expect(rootStyle()).toMatchObject({ borderRadius: 20 });
  });

  test("Badge 기본은 secondary · sm 이다", async () => {
    await mount(<Badge>기본</Badge>);
    expect(rootStyle()).toMatchObject({
      backgroundColor: DS_SURFACE_MUTED_LIGHT,
      // react-native-css 는 px · py 를 논리 속성으로 낸다.
      paddingInline: 8,
      paddingBlock: 0,
    });
    expect(screen.getByText("기본").props.style).toMatchObject({ color: DS_FG_LIGHT });
  });

  test("Box 는 className 만 받는다", async () => {
    await mount(<Box className="bg-danger p-8">{null}</Box>);
    expect(rootStyle()).toMatchObject({ backgroundColor: DS_DANGER_LIGHT, padding: 32 });
  });
});

describe("N-17 Chip · Icon · 눌림 · 누름 영역 · 포커스 · 고정폭 숫자", () => {
  test("Chip 은 고른 상태를 selected 로 알리고 brand 로 채운다", async () => {
    await mount(
      <Stack direction="row" className="gap-3">
        <Chip label="식비" selected />
        <Chip label="배달" />
      </Stack>,
    );
    const food = screen.getByRole("button", { name: "식비" });
    expect(food.props.accessibilityState).toMatchObject({ selected: true });
    // component 토큰 chip: px 4 · py 2 · radius xl (높이 38 = 8 + 줄 높이 20 + 8 + 테두리 2)
    expect(food.props.style).toMatchObject({ backgroundColor: APP_BRAND_LIGHT, borderRadius: 20 });
    expect(JSON.stringify(food.props.style)).toMatch(/"padding(Horizontal|Inline|Left)":16/);
    expect(JSON.stringify(food.props.style)).toMatch(/"padding(Vertical|Block|Top)":8/);
    expect(screen.getByText("식비").props.style).toMatchObject({ color: DS_ON_BRAND, fontSize: 14 });
    expect(screen.getByRole("button", { name: "배달" }).props.accessibilityState).toMatchObject({
      selected: false,
    });
  });

  test("누르는 동안 투명도가 내려가고, 소비자가 바꾼 배경은 그대로다(알려진 동작 4)", async () => {
    await mount(<Chip label="식비" selected />);
    await fireEvent(screen.getByRole("button", { name: "식비" }), "pressIn");
    expect(screen.getByRole("button", { name: "식비" }).props.style).toMatchObject({
      backgroundColor: APP_BRAND_LIGHT,
      opacity: 0.8,
    });

    await mount(<Button label="삭제" className="bg-danger" />);
    await fireEvent(screen.getByRole("button", { name: "삭제" }), "pressIn");
    expect(screen.getByRole("button", { name: "삭제" }).props.style).toMatchObject({
      backgroundColor: DS_DANGER_LIGHT,
      opacity: 0.8,
    });
  });

  test("Chip onPress 는 인자 없이 불리고, disabled 면 막힌다", async () => {
    const onPress = jest.fn();
    await mount(
      <Stack>
        <Chip label="식비" onPress={onPress} />
        <Chip label="배달" disabled onPress={onPress} />
      </Stack>,
    );
    await fireEvent.press(screen.getByRole("button", { name: "식비" }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledWith();

    await fireEvent.press(screen.getByRole("button", { name: "배달" }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "배달" }).props.accessibilityState).toMatchObject({
      disabled: true,
    });
  });

  test("누름 영역이 48 이 되도록 세로 hitSlop 을 준다 — Button 30 · 42 · 54, Chip 38", async () => {
    await mount(
      <Stack>
        <Button label="작게" size="sm" />
        <Button label="기본" />
        <Button label="크게" size="lg" />
        <Chip label="칩" />
      </Stack>,
    );
    expect(screen.getByRole("button", { name: "작게" }).props.hitSlop).toEqual({ top: 9, bottom: 9 });
    expect(screen.getByRole("button", { name: "기본" }).props.hitSlop).toEqual({ top: 3, bottom: 3 });
    expect(screen.getByRole("button", { name: "크게" }).props.hitSlop).toBeUndefined();
    expect(screen.getByRole("button", { name: "칩" }).props.hitSlop).toEqual({ top: 5, bottom: 5 });
    // 가로는 최소 폭 48 이다 — 짧은 라벨("예")에서도 모자라지 않다
    for (const name of ["작게", "기본", "칩"]) {
      expect(screen.getByRole("button", { name }).props.style).toMatchObject({ minWidth: 48 });
    }
  });

  test("Input 은 포커스되면 테두리가 border-focus(= brand)다. invalid 는 danger 를 지킨다", async () => {
    await mount(<Input label="금액" />);
    await fireEvent(screen.getByLabelText("금액"), "focus");
    expect(screen.getByLabelText("금액").props.style).toMatchObject({ borderColor: APP_BRAND_LIGHT });
    await fireEvent(screen.getByLabelText("금액"), "blur");
    expect(screen.getByLabelText("금액").props.style).not.toMatchObject({
      borderColor: APP_BRAND_LIGHT,
    });

    await mount(<Textarea label="메모" />);
    await fireEvent(screen.getByLabelText("메모"), "focus");
    expect(screen.getByLabelText("메모").props.style).toMatchObject({ borderColor: APP_BRAND_LIGHT });

    await mount(<Input label="금액" invalid />);
    await fireEvent(screen.getByLabelText("금액"), "focus");
    expect(screen.getByLabelText("금액").props.style).toMatchObject({ borderColor: DS_DANGER_LIGHT });
  });

  test("placeholder 는 fg-muted 색이다 — 플랫폼 기본 hint 색(흰 표면 위 약 2.7:1)을 쓰지 않는다", async () => {
    await mount(
      <Stack>
        <Input label="금액" placeholder="0" />
        <Textarea label="메모" placeholder="무엇에 썼나요" />
      </Stack>,
    );
    expect(screen.getByLabelText("금액").props.placeholderTextColor).toBe(DS_FG_MUTED_LIGHT);
    expect(screen.getByLabelText("메모").props.placeholderTextColor).toBe(DS_FG_MUTED_LIGHT);

    await mount(<Input label="금액" placeholder="0" />, "dark");
    expect(screen.getByLabelText("금액").props.placeholderTextColor).toBe(DS_FG_MUTED_DARK);
  });

  test("tabular-nums 가 fontVariant 로 풀린다 — native 래퍼의 RN 선언(F-21)", async () => {
    await mount(<Text className="tabular-nums">411,600원</Text>);
    expect(rootStyle()).toMatchObject({ fontVariant: "tabular-nums" });
  });

  test("Icon 의 배치 · 변형 · 투명도 클래스는 루트 View 에 한 번만 걸린다", async () => {
    // svg 에 직접 주면 lucide 가 style 을 도형마다 펼쳐 rotate 는 던지고 opacity 는 곱해진다(N-17)
    await mount(<Icon name="chevron-down" tone="muted" className="ml-6 rotate-180 opacity-50" />);
    const tree = screen.toJSON();
    if (!tree || Array.isArray(tree)) throw new Error("루트가 하나가 아니다");
    expect(tree.type).toBe("View");
    expect(tree.props.style).toMatchObject({ marginLeft: 24, opacity: 0.5 });
    expect(JSON.stringify(tree.props.style)).toContain("180deg");
    // label 이 없으면 꾸밈이라 숨는다
    expect(tree.props).toMatchObject({ accessible: false, importantForAccessibility: "no-hide-descendants" });

    const svg = tree.children?.[0];
    if (!svg || typeof svg === "string") throw new Error("svg 가 없다");
    expect(svg.type).toBe("RNSVGSvgView");
    expect(svg.props.stroke).toBe(DS_FG_MUTED_LIGHT);
    // 도형까지 내려가는 style 이 없다
    expect(JSON.stringify(svg)).not.toMatch(/"opacity":0\.5|180deg/);
  });

  test("Icon 색은 소비자 className 이 tone 을 이긴다(C-15)", async () => {
    await mount(<Icon name="home" tone="muted" className="text-brand" />);
    const tree = screen.toJSON();
    if (!tree || Array.isArray(tree)) throw new Error("루트가 하나가 아니다");
    const svg = tree.children?.[0];
    if (!svg || typeof svg === "string") throw new Error("svg 가 없다");
    expect(svg.props.stroke).toBe(APP_BRAND_LIGHT);
  });

  test("Icon label 이 있으면 이름 있는 그림, 빈 문자열이면 꾸밈이다", async () => {
    await mount(<Icon name="calendar" label="날짜" />);
    expect(screen.getByRole("image", { name: "날짜" })).toBeTruthy();

    await mount(<Icon name="calendar" label="" />);
    expect(screen.queryByRole("image")).toBeNull();
  });

  test("base 다크의 on-brand · on-danger 글자는 흰색이다 (R26 진한 채움)", async () => {
    await mount(<Badge variant="primary">신규</Badge>, "dark");
    expect(screen.getByText("신규").props.style).toMatchObject({ color: DS_ON_BRAND_DARK });

    await mount(<Chip label="식비" selected />, "dark");
    expect(screen.getByText("식비").props.style).toMatchObject({ color: DS_ON_BRAND_DARK });
    expect(screen.getByText("식비").props.maxFontSizeMultiplier).toBeUndefined();

    await mount(<Button label="삭제" variant="danger" />, "dark");
    expect(screen.getByText("삭제").props.style).toMatchObject({ color: DS_ON_BRAND_DARK });
  });
});

describe("R28 native Link · Callout", () => {
  test("Link 는 link 역할이고 누르면 onPress 가 한 번 불린다", async () => {
    const onPress = jest.fn();
    await mount(<Link label="더 보기" onPress={onPress} />);
    await fireEvent.press(screen.getByRole("link", { name: "더 보기" }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test("Link 글자는 fg.brand · Pretendard 다", async () => {
    await mount(<Text tone="brand">기준</Text>);
    const brandColor = rootStyle().color;
    expect(brandColor).toBeTruthy();
    await mount(<Link label="더 보기" onPress={() => {}} />);
    expect(screen.getByText("더 보기").props.style).toMatchObject({ color: brandColor, fontFamily: "Pretendard" });
  });

  test("Callout 은 tone 채움 · 테두리 없음 · 제목 색과 굵기", async () => {
    await mount(<Box className="bg-info-subtle">{null}</Box>);
    const infoFill = rootStyle().backgroundColor;
    expect(infoFill).toBeTruthy();
    await mount(<Text tone="danger">기준</Text>);
    const dangerFg = rootStyle().color;
    await mount(<Text size="md">기준</Text>);
    const { fontSize, lineHeight } = rootStyle();
    expect(fontSize).toBeTruthy();
    expect(lineHeight).toBeTruthy();

    await mount(
      <Callout title="알림">
        <Text>내용</Text>
      </Callout>,
    );
    expect(rootStyle()).toMatchObject({ backgroundColor: infoFill });
    expect(rootStyle().borderWidth ?? 0).toBe(0);

    await mount(
      <Callout tone="danger" title="오류">
        <Text>내용</Text>
      </Callout>,
    );
    expect(screen.getByText("오류").props.style).toMatchObject({
      color: dangerFg,
      fontWeight: 600,
      fontSize,
      lineHeight,
    });
  });
});

describe("R28 native Stepper", () => {
  const items = [
    { value: "a", label: "계정", content: <Text>계정 내용</Text> },
    { value: "b", label: "프로필", content: <Text>프로필 내용</Text> },
    { value: "c", label: "확인", content: <Text>확인 내용</Text> },
  ];

  type Json = { props?: Record<string, any>; children?: (Json | string)[] | null };
  /** 렌더 트리에서 조건에 맞는 첫 노드. */
  function findNode(node: Json | string | null | undefined, test: (n: Json) => boolean): Json | undefined {
    if (!node || typeof node === "string") return undefined;
    if (test(node)) return node;
    for (const child of node.children ?? []) {
      const found = findNode(child, test);
      if (found) return found;
    }
    return undefined;
  }

  test("펼친 단계만 content 가 렌더된다", async () => {
    await mount(<Stepper label="가입 단계" items={items} value="b" />);
    expect(screen.getByText("프로필 내용")).toBeTruthy();
    expect(screen.queryByText("계정 내용")).toBeNull();
    expect(screen.queryByText("확인 내용")).toBeNull();
  });

  test("onValueChange 가 있으면 지난 단계만 완료 버튼이고 누르면 값 하나로 불린다", async () => {
    const onValueChange = jest.fn();
    await mount(<Stepper label="단계" items={items} value="b" onValueChange={onValueChange} />);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    await fireEvent.press(screen.getByRole("button", { name: /완료/ }));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith("a");
  });

  test("onValueChange 가 없으면 버튼이 없지만 지난 단계는 완료로 읽힌다", async () => {
    await mount(<Stepper label="단계" items={items} value="c" />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(screen.getByLabelText("계정, 완료")).toBeTruthy();
    expect(screen.getByLabelText("프로필, 완료")).toBeTruthy();
    expect(screen.queryByLabelText("확인, 완료")).toBeNull();
  });

  test("목록 이름이 label 이고 펼친 단계 줄만 selected 다", async () => {
    await mount(<Stepper label="가입 단계" items={items} value="b" />);
    expect(screen.getByLabelText("가입 단계")).toBeTruthy();
    const tree = screen.toJSON() as Json;
    const selected = findNode(tree, (n) => n.props?.accessibilityState?.selected === true);
    expect(selected).toBeTruthy();
    expect(JSON.stringify(selected)).toContain("프로필");
    expect(JSON.stringify(selected)).not.toContain("계정");
    expect(JSON.stringify(selected)).not.toContain("확인");
    // 상태는 줄 View 가 아니라 라벨 Text 에 있어야 스크린 리더에 닿는다
    expect(screen.getByText("프로필").props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.getByText("계정").props.accessibilityState?.selected).toBeUndefined();
  });

  test("펼친 단계 표시는 borderLeftWidth 2 · brand 색이고 남은 단계는 버튼이 아니다", async () => {
    await mount(<Box className="border-l-2 border-brand">{null}</Box>);
    const brandBorder = rootStyle().borderColor; // RN 은 border-brand 를 borderColor 로 푼다
    expect(brandBorder).toBeTruthy();
    await mount(<Stepper label="단계" items={items} value="b" onValueChange={() => {}} />);
    const mark = findNode(screen.toJSON() as Json, (n) => n.props?.style?.borderLeftWidth === 2);
    expect(mark?.props?.style).toMatchObject({ borderLeftWidth: 2, borderColor: brandBorder });
    expect(screen.queryByRole("button", { name: /확인/ })).toBeNull();
    expect(screen.getByText("프로필").props.style).toMatchObject({ fontWeight: 600 });
  });
});

describe("R28 Text tone · 스텝 · 화면", () => {
  test.each([
    ["brand", "#1b64da"],
    ["success", "#016630"],
    ["info", "#0069a8"],
  ] as const)("Text tone=%s 색", async (tone, color) => {
    await mount(<Text tone={tone}>글</Text>);
    expect(rootStyle()).toMatchObject({ color });
  });
  test("size 4xl 과 font-semibold", async () => {
    await mount(<Text size="4xl">큰 글자</Text>);
    expect(rootStyle()).toMatchObject({ fontSize: 48 });
    await mount(<Text className="font-semibold">굵게</Text>);
    expect(rootStyle()).toMatchObject({ fontWeight: 600 });
  });
  test("App 이 새 조각과 함께 렌더된다", async () => {
    await mount(<App />);
    expect(screen.getByRole("link", { name: "더 보기" })).toBeTruthy();
    expect(screen.getByText("알림")).toBeTruthy();
    expect(screen.getByText("프로필 내용")).toBeTruthy();
    await fireEvent.press(screen.getByRole("button", { name: /완료/ }));
    expect(screen.getByText("계정 내용")).toBeTruthy();
    // R29 화면 — 사용자가 soft 모양을 판단하는 근거라 빠지면 깨진다
    expect(screen.getByText(/^가맹점 이름이 아주 길어서/).props.numberOfLines).toBe(1);
    expect(screen.getByRole("image", { name: "식비" })).toBeTruthy();
  });
});

describe("R29 C-5d 밀도 재선언", () => {
  const D = "@theme { --spacing-4: 14px; --spacing-2: 6px; --text-md: 15px; }";
  const mountWith = (ui: ReactElement) => mount(ui, "light", D);
  const flat = () => JSON.stringify(rootStyle());

  test("재선언하면 Button md 여백과 라벨 글자가 따라간다", async () => {
    await mountWith(<Button label="저장" />);
    expect(flat()).toMatch(/"padding(Horizontal|Inline|Left)":14/);
    expect(flat()).toMatch(/"padding(Vertical|Block|Top)":6/);
    expect(screen.getByText("저장").props.style).toMatchObject({ fontSize: 15, lineHeight: 22.5 });
  });

  test("Input lg 가로 여백도 따라간다", async () => {
    await mountWith(<Input label="금액" size="lg" />);
    expect(JSON.stringify(screen.getByLabelText("금액").props.style)).toMatch(
      /"padding(Horizontal|Inline|Left)":14/,
    );
  });

  test("대조군 — 재선언이 없으면 16 · 8 · 16/24 · Card 24 · p-4 16", async () => {
    await mount(<Button label="저장" />);
    expect(flat()).toMatch(/"padding(Horizontal|Inline|Left)":16/);
    expect(flat()).toMatch(/"padding(Vertical|Block|Top)":8/);
    expect(screen.getByText("저장").props.style).toMatchObject({ fontSize: 16, lineHeight: 24 });

    await mount(<Card>{null}</Card>);
    expect(rootStyle()).toMatchObject({ padding: 24 });
    await mount(<Box className="p-4">{null}</Box>);
    expect(rootStyle()).toMatchObject({ padding: 16 });
  });
});

describe("R29 Divider · numberOfLines", () => {
  test("Divider 는 1px 선이고 보조 기술에서 숨는다", async () => {
    await mount(<Divider />);
    expect(rootStyle()).toMatchObject({ borderBottomWidth: 1, borderColor: "#e5e7eb", alignSelf: "stretch" });
    const tree = screen.toJSON();
    expect((tree as { props: Record<string, unknown> }).props).toMatchObject({
      accessibilityElementsHidden: true,
      importantForAccessibility: "no-hide-descendants",
    });
  });
  test("Divider className 병합", async () => {
    await mount(<Divider className="my-4" />);
    expect(rootStyle()).toMatchObject({ marginBlock: 16 });
  });
  test("Text numberOfLines 는 RN Text 로 간다", async () => {
    await mount(<Text numberOfLines={1}>긴 가맹점 이름</Text>);
    expect(screen.getByText("긴 가맹점 이름").props.numberOfLines).toBe(1);
    await mount(<Text>줄 수 없음</Text>);
    expect(screen.getByText("줄 수 없음").props.numberOfLines).toBeUndefined();
  });
});

describe("R29 Icon soft · svg", () => {
  type Node = { type: string; props: Record<string, any>; children?: (Node | string)[] | null };
  function iconTree(): { root: Node; svg: Node } {
    const tree = screen.toJSON();
    if (!tree || Array.isArray(tree)) throw new Error("루트가 하나가 아니다");
    const svg = tree.children?.[0];
    if (!svg || typeof svg === "string") throw new Error("svg 가 없다");
    return { root: tree as Node, svg };
  }
  async function baseline(className: string): Promise<unknown> {
    await mount(<Box className={className}>{null}</Box>);
    return rootStyle().backgroundColor;
  }

  test("soft 는 지름 36 원 · brand-subtle 채움 · fg.brand 선이다", async () => {
    const fill = await baseline("bg-brand-subtle");
    expect(fill).toBeTruthy();
    await mount(<Text tone="brand">기준</Text>);
    const brandFg = rootStyle().color;
    expect(brandFg).toBeTruthy();

    await mount(<Icon name="home" variant="soft" tone="brand" />);
    expect(rootStyle()).toMatchObject({ width: 36, height: 36, borderRadius: 9999, backgroundColor: fill });
    expect(iconTree().svg.props.stroke).toBe(brandFg);
  });

  test.each([
    ["sm", 32],
    ["md", 36],
    ["lg", 40],
  ] as const)("soft size=%s 지름은 %i 다", async (size, diameter) => {
    await mount(<Icon name="home" variant="soft" size={size} />);
    expect(rootStyle()).toMatchObject({ width: diameter, height: diameter });
  });

  test.each([
    ["default", "bg-surface-muted"],
    ["muted", "bg-surface-muted"],
    ["danger", "bg-danger-subtle"],
    ["brand", "bg-brand-subtle"],
    ["success", "bg-success-subtle"],
    ["warning", "bg-warning-subtle"],
    ["info", "bg-info-subtle"],
  ] as const)("soft tone=%s 채움은 %s 다", async (tone, expected) => {
    const fill = await baseline(expected);
    expect(fill).toBeTruthy();
    await mount(<Icon name="home" variant="soft" tone={tone} />);
    expect(rootStyle().backgroundColor).toBe(fill);
  });

  test("세로 부모 안에서도 soft 원의 width 는 숫자 36 이다", async () => {
    await mount(
      <Box>
        <Icon name="home" variant="soft" />
      </Box>,
    );
    // iconTree 의 `svg` 는 루트의 첫 자식이다 — 여기서는 Box 안의 Icon 루트다.
    expect(iconTree().svg.props.style.width).toBe(36);
  });

  test("plain(기본)은 바탕 · 지름이 없다", async () => {
    await mount(<Icon name="home" />);
    const style = rootStyle();
    expect(style.backgroundColor).toBeUndefined();
    expect(style.width).toBeUndefined();
  });

  test("svg 로 준 아이콘이 그려지고 size · label 이 따른다", async () => {
    await mount(<Icon svg={Utensils} tone="muted" />);
    const { svg } = iconTree();
    expect(svg.type).toBe("RNSVGSvgView");
    expect(svg.props.stroke).toBe(DS_FG_MUTED_LIGHT);
    expect(svg.props.width).toBe(20);

    await mount(<Icon svg={Utensils} size="lg" />);
    expect(iconTree().svg.props.width).toBe(24);

    await mount(<Icon svg={Utensils} label="식비" />);
    expect(screen.getByRole("image", { name: "식비" })).toBeTruthy();
  });
});
