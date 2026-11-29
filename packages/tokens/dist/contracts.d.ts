import type { ComponentType, ReactElement, Ref } from "react";
/** 구현 플랫폼. R29 에 웹을 뺐다. 매개변수는 호출부(`Contracts<"native">`)를 지키려고 남긴다. */
export type Platform = "native";
/** 전역 축 1 — 의도 4개 고정(C-8). 컴포넌트별 부분집합은 Extract 로 좁힌다. */
export type Variant = "primary" | "secondary" | "ghost" | "danger";
/** 전역 축 2 — t-shirt 7단(C-7a, R28). 간격 어휘(숫자 키)와 의도적으로 분리한다. */
export type Size = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl";
/**
 * 글자 크기 · 행간 · 무게를 함께 바꾸는 타이포 스텝. `Size` 7단(R28) 전부를 쓰며
 * Text 전용 의미다(C-7b). 유틸리티 하나(`text-lg`)가 세 속성을 적용한다.
 */
export type TypographyStep = Size;
/** 컨트롤(Button · Input · Textarea)이 쓰는 `Size` 부분집합(C-7a). */
export type ControlSize = Extract<Size, "sm" | "md" | "lg">;
/** Badge 가 쓰는 `Size` 부분집합. lg 이상은 Badge 용도 밖(plan D-15). */
export type BadgeSize = Extract<Size, "sm" | "md">;
/**
 * 전역 축 3 — 글자색 의도(C-8). danger 는 variant 의 danger 와 같은 semantic 색이다.
 * brand · success · warning · info 는 fg semantic 과 1:1 이다(R28).
 */
export type Tone = "default" | "muted" | "danger" | "brand" | "success" | "warning" | "info";
/** Input 의 입력 종류. type · inputMode · autoComplete 매핑의 단일 입력이다(C-11). */
export type InputKind = "text" | "password" | "email" | "number";
/** ref 로 노출하는 명령형 핸들. DOM 노드·RN 인스턴스를 그대로 열지 않는다(C-17). */
export type FocusHandle = {
    focus(): void;
    blur(): void;
};
/**
 * 컨테이너 children — 문자열을 제외한 엘리먼트 노드(C-17).
 * 컨테이너에 raw 문자열을 넣으면 RN 에서 Text 밖 문자열이 되어 깨진다.
 */
export type ElementChildren = ReactElement | boolean | null | undefined | ElementChildren[];
/** 누름 이벤트는 `onPress` 다(C-12 · C-13). RN 에 `onClick` 이 생기지 않는 것을 AC-13 이 타입으로 검사한다. */
type Press = {
    onPress?: () => void;
};
/** 앱이 Icon 에 직접 주는 아이콘 컴포넌트(R29). tokens 는 lucide 에 의존하지 않는다. */
export type IconComponent = ComponentType<{
    size?: number;
    color?: string;
}>;
/**
 * 아이콘 이름 — tokens 가 소유한 큐레이션 유니온 28개(plan D-8). v1 24개에 탭 바 · 날짜용 4개
 * (home · list · chart-pie · calendar)를 더했다(구현 노트 N-17).
 * lucide 전체 이름에서 파생하지 않는다: 계약이 tokens 에 있어 lucide 에 의존할 수 없고,
 * lucide 버전이 어긋나면 이름이 갈린다. 이름 추가는 tokens + native 맵 2곳이며
 * 한쪽만 고치면 `Record<IconName, LucideIcon>` 이 컴파일 에러를 낸다.
 */
export type IconName = "check" | "x" | "plus" | "minus" | "trash" | "pencil" | "search" | "chevron-down" | "chevron-up" | "chevron-left" | "chevron-right" | "arrow-left" | "arrow-right" | "menu" | "settings" | "user" | "mail" | "lock" | "eye" | "eye-off" | "info" | "alert-circle" | "loader" | "external-link" | "home" | "list" | "chart-pie" | "calendar";
/** Stepper 단계(R28). 지난 · 남은 단계는 `label` 만, 펼친 단계는 `content` 도 보인다. */
export type StepItem<P extends Platform> = {
    value: string;
    label: string;
    content?: ElementChildren;
};
/**
 * 컴포넌트 prop 계약. native 구현이 이 맵을 그대로 만족해야 한다(AC-21). 웹 · native 동등성(C-17)은 R29 에 폐기했다.
 * 닫힌 type 리터럴로 두는 이유: AC-11a · AC-15 의 mapped type 테스트가
 * "선언된 키 전부"를 순회할 수 있어야 한다.
 */
export type Contracts<P extends Platform> = {
    Button: {
        label: string;
        variant?: Variant;
        size?: ControlSize;
        icon?: IconName;
        loading?: boolean;
        disabled?: boolean;
        className?: string;
        ref?: Ref<FocusHandle>;
    } & Press;
    Input: {
        label: string;
        kind?: InputKind;
        size?: ControlSize;
        id?: string;
        placeholder?: string;
        disabled?: boolean;
        invalid?: boolean;
        value?: string;
        defaultValue?: string;
        onValueChange?: (value: string) => void;
        className?: string;
        ref?: Ref<FocusHandle>;
    };
    Textarea: {
        label: string;
        size?: ControlSize;
        id?: string;
        placeholder?: string;
        disabled?: boolean;
        invalid?: boolean;
        value?: string;
        defaultValue?: string;
        onValueChange?: (value: string) => void;
        className?: string;
        ref?: Ref<FocusHandle>;
    };
    Label: {
        children: string | string[];
        htmlFor?: string;
        className?: string;
    };
    Card: {
        children: ElementChildren;
        className?: string;
    };
    Badge: {
        children: string | string[];
        variant?: Extract<Variant, "primary" | "secondary" | "danger">;
        size?: BadgeSize;
        className?: string;
    };
    /**
     * 고르는 칩(N-17). `label` 이 가시 텍스트이자 접근성 이름이고(C-13), `selected` 는
     * `disabled` 와 같은 상태 불리언이다(C-11 예외). 고른 상태를 바꾸는 것은 소비자의 누름 이벤트다 —
     * 오버레이의 `open` 을 Button 누름으로 토글하는 것과 같은 방식이다(C-12).
     */
    Chip: {
        label: string;
        selected?: boolean;
        disabled?: boolean;
        className?: string;
        ref?: Ref<FocusHandle>;
    } & Press;
    /**
     * 단독 아이콘(N-17). `name`(이름 문자열) 또는 `svg` 중 하나를 받고 플랫폼 분기는 DS 안에 둔다(C-7c). 색은 Text 와 같은
     * `tone` 이다. `label` 이 있으면 의미 있는 그림으로 읽히고, 없으면 꾸밈이라 보조 기술에서 숨긴다.
     * `svg` 는 앱이 준 아이콘 컴포넌트다(`name` 과 함께 줄 수 없다). `variant="soft"` 는 tone 채움 원이다(R29).
     * 두 갈래가 `name` · `svg` 를 모두 선언해야 한다 — `keyof` 는 유니온의 공통 키만 보므로 한 갈래에만
     * 키를 더하면 AC-11a · AC-15 순회에서 빠진다.
     */
    Icon: {
        size?: ControlSize;
        tone?: Tone;
        variant?: "plain" | "soft";
        label?: string;
        className?: string;
    } & ({
        name: IconName;
        svg?: never;
    } | {
        svg: IconComponent;
        name?: never;
    });
    Text: {
        children: string | string[];
        tone?: Tone;
        size?: TypographyStep;
        heading?: "1" | "2" | "3";
        /** 줄 수라는 배치 지시라 C-14 의 예외다(R29). 데이터 값 number prop(Progress 등, R25 보류)은 이 예외가 아니다. */
        numberOfLines?: number;
        className?: string;
    };
    Stack: {
        children: ElementChildren;
        direction?: "row" | "column";
        align?: "start" | "center" | "end" | "stretch";
        justify?: "start" | "center" | "end" | "between";
        wrap?: boolean;
        className?: string;
    };
    Box: {
        children: ElementChildren;
        className?: string;
    };
    /** 글 속 링크(R28). `onPress` 로 누른다. 이름은 `label` 이다(C-13). */
    Link: {
        label: string;
        tone?: Tone;
        size?: TypographyStep;
        className?: string;
    } & {
        onPress: () => void;
    };
    /** 안내 상자(R28). 테두리 없이 `bg-<tone>-subtle` 로 채운다. 아이콘은 꾸밈이다. */
    Callout: {
        children: ElementChildren;
        tone?: Extract<Tone, "info" | "success" | "warning" | "danger" | "brand">;
        title?: string;
        icon?: IconName;
        className?: string;
    };
    /** 단계 표시(R28). 제어 전용이다. `value` 가 펼친 단계, `reached` 가 가장 멀리 간 단계다. */
    Stepper: {
        label: string;
        items: StepItem<P>[];
        value: string;
        reached?: string;
        onValueChange?: (value: string) => void;
        className?: string;
    };
    /** 가로 구분선(R29). 1px `border.default` 선이고 꾸밈이라 보조 기술에서 숨긴다. */
    Divider: {
        className?: string;
    };
};
/**
 * RN 구현 15개. v1 핵심 5개(AC-20)에 Textarea · Label · Badge · Box(구현 노트 N-16)와
 * Chip · Icon(N-17), Link · Callout · Stepper(R28), Divider(R29)를 더했다. 오버레이 · Form · ButtonGroup 은 v2.
 */
export declare const nativeComponents: readonly ["Button", "Input", "Textarea", "Label", "Card", "Badge", "Chip", "Icon", "Text", "Stack", "Box", "Link", "Callout", "Stepper", "Divider"];
export type NativeKey = (typeof nativeComponents)[number];
export {};
//# sourceMappingURL=contracts.d.ts.map