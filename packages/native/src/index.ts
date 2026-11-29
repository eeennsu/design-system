import { Badge } from "./badge.js";
import { Box } from "./box.js";
import { Button } from "./button.js";
import { Callout } from "./callout.js";
import { Card } from "./card.js";
import { Chip } from "./chip.js";
import { Divider } from "./divider.js";
import { Icon } from "./icon.js";
import { Input } from "./input.js";
import { Label } from "./label.js";
import { Link } from "./link.js";
import { Stack } from "./stack.js";
import { Stepper } from "./stepper.js";
import { Text } from "./text.js";
import { Textarea } from "./textarea.js";

export { Badge, Box, Button, Callout, Card, Chip, Divider, Icon, Input, Label, Link, Stack, Stepper, Text, Textarea };
export type { IconComponent, StepItem } from "@eeennsu/tokens";
export { cn } from "./cn.js";

/**
 * 계약 맵 테스트(C-17)가 보는 객체. 키 집합이 `nativeComponents` 와 같고
 * 값 타입이 `FC<Contracts<"native">[K]>` 와 같아야 한다(AC-21).
 */
export const components = {
  Button,
  Input,
  Textarea,
  Label,
  Card,
  Badge,
  Chip,
  Icon,
  Text,
  Stack,
  Box,
  Link,
  Callout,
  Stepper,
  Divider,
};
