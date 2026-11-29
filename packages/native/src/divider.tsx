import type { Contracts } from "@eeennsu/tokens";
import type { FC } from "react";
import { View } from "react-native-css/components";
import { cn } from "./cn.js";

/**
 * 가로 구분선(R29). 1px `border.default` 선이고 꾸밈이라 보조 기술에서 숨긴다.
 * `self-stretch` 는 `items-center` 세로 부모에서 폭이 0이 되지 않게 한다.
 */
export const Divider: FC<Contracts<"native">["Divider"]> = ({ className }) => (
  <View
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
    className={cn("self-stretch border-b border-border", className)}
  />
);
