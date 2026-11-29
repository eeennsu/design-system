/**
 * T-T5 twMergeConfig 검증 (C-15 · 알려진 동작 1 · 4).
 *
 * 웹·RN 의 `cn()` 이 이 설정으로 만들어진다. 여기서 확인하는 것은
 * "미등록 클래스가 DS 기본값을 밀어내지 않는다"는 병합 규칙 하나다.
 */
import { extendTailwindMerge } from "tailwind-merge";
import { describe, expect, it } from "vitest";
import { twMergeConfig } from "../src/generated/values.js";

const cn = extendTailwindMerge({ override: { theme: twMergeConfig } });

/** 비교군: `extend` 로 붙였을 때의 동작(= 기본 검증자가 남는다). */
const cnExtend = extendTailwindMerge({ extend: { theme: twMergeConfig } });

describe("설정이 빌드 산출물에서 나온다", () => {
  it("색 키가 semantic 29개 + 정적 색 3개다 (R29)", () => {
    expect(twMergeConfig.color).toEqual([
      "canvas",
      "surface",
      "surface-muted",
      "surface-hover",
      "brand",
      "brand-hover",
      "danger",
      "danger-hover",
      "overlay",
      "brand-subtle",
      "success-subtle",
      "warning-subtle",
      "info-subtle",
      "danger-subtle",
      "success",
      "warning",
      "info",
      "fg",
      "fg-muted",
      "fg-brand",
      "fg-danger",
      "fg-success",
      "fg-warning",
      "fg-info",
      "fg-on-brand",
      "fg-on-danger",
      "border",
      "border-focus",
      "border-surface",
      "inherit",
      "current",
      "transparent",
    ]);
  });

  it("색 키와 text 크기 키가 겹치지 않는다 (C-6)", () => {
    const overlap = twMergeConfig.color.filter((key) => twMergeConfig.text.includes(key));
    expect(overlap).toEqual([]);
  });
});

describe("병합 규칙", () => {
  it("R29 간격 9 · 10 은 같은 그룹이다", () => {
    expect(cn("size-9", "size-10")).toBe("size-10");
    expect(cn("p-4", "p-9")).toBe("p-9");
    expect(cn("bg-warning", "bg-surface")).toBe("bg-surface");
  });

  it("미등록 spacing 키는 DS 기본값을 밀어내지 않는다", () => {
    expect(cn("mt-4", "mt-5")).toBe("mt-4 mt-5");
  });

  it("override 가 아니면 위 규칙이 깨진다 (plan v2 F-4)", () => {
    // extend 는 기본 isNumber 검증자에 concat 이라 mt-5 가 같은 그룹으로 인식돼 mt-4 를 지운다.
    expect(cnExtend("mt-4", "mt-5")).toBe("mt-5");
  });

  it("R28 굵기 · 큰 간격 · 큰 제목은 같은 그룹에서 뒤가 이긴다", () => {
    expect(cn("font-normal", "font-bold")).toBe("font-bold");
    expect(cn("h-64", "h-96")).toBe("h-96");
    expect(cn("mt-4", "mt-5")).toBe("mt-4 mt-5");
    expect(cn("text-md", "text-4xl")).toBe("text-4xl");
  });

  it("굵기 키는 theme 이름 font-weight 로 낸다 — 미등록 medium 은 밀어내지 않는다 (R28)", () => {
    expect(twMergeConfig["font-weight"]).toEqual(["normal", "semibold", "bold"]);
    expect(cn("font-medium", "font-bold")).toBe("font-medium font-bold");
  });

  it("font-family 와 굵기는 다른 그룹이다 — 미등록 font-* 가 font-sans · font-mono 를 지우지 않는다 (R28 최종 리뷰)", () => {
    expect(twMergeConfig.font).toEqual(["sans", "mono", "serif"]);
    expect(cn("font-sans", "font-medium")).toBe("font-sans font-medium");
    expect(cn("font-sans", "font-light")).toBe("font-sans font-light");
    expect(cn("font-sans", "font-mono")).toBe("font-mono");
  });

  it("같은 그룹의 등록된 색은 뒤가 이긴다 (소비자 className 승리)", () => {
    expect(cn("bg-brand", "bg-danger")).toBe("bg-danger");
  });

  it("text 의 크기와 색은 다른 그룹이다", () => {
    expect(cn("text-md", "text-fg")).toBe("text-md text-fg");
  });

  it("변형(hover:)이 붙으면 다른 그룹이다", () => {
    expect(cn("hover:bg-brand-hover", "bg-danger")).toBe("hover:bg-brand-hover bg-danger");
  });

  it("정적 색 transparent 도 같은 그룹이라 뒤가 이긴다 (R26 입력 칸 · 칩의 투명 테두리)", () => {
    expect(cn("border border-transparent", "border-danger")).toBe("border border-danger");
    expect(cn("border-transparent", "border-border")).toBe("border-border");
    expect(cn("bg-transparent", "bg-brand")).toBe("bg-brand");
  });

  it("미등록 radius 키도 DS 기본값을 밀어내지 않는다", () => {
    expect(cn("rounded-md", "rounded-2xl")).toBe("rounded-md rounded-2xl");
    // xl 은 R26 에서 DS 키가 됐다 — 같은 그룹이라 뒤가 이긴다
    expect(cn("rounded-md", "rounded-xl")).toBe("rounded-xl");
  });

  it("알려진 동작: text-base 는 tailwind-merge 에 하드코딩돼 DS 크기를 밀어낸다 (§9 S-18)", () => {
    // text-base 는 리셋으로 CSS 가 없으므로 결과적으로 글자 크기가 사라진다.
    // 소비자가 text-base 를 쓰지 않는 것이 규칙이다.
    expect(cn("text-md", "text-base")).toBe("text-base");
  });
});
