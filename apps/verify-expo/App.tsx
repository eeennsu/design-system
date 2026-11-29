import {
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
} from "@eeennsu/native";
import Utensils from "lucide-react-native/icons/utensils";
import { useUnstableNativeVariable } from "nativewind";
import { useState } from "react";
import { Appearance, Pressable, Text as RNText, ScrollView } from "react-native";

import "./global.css";

// tsc 는 react-native-css 의 web 구현(`() => never`)으로 해석한다. Metro 는 native 구현을 쓴다.
const useNativeVariable = useUnstableNativeVariable as unknown as (
  name: string,
) => string | undefined;

/** 게이트 판정 (b) 화면에서 쓰던 변수 probe. 기기 확인을 다시 할 수 있게 남긴다. */
function Probe({ name }: { name: string }) {
  const value = useNativeVariable(name);
  return (
    <Text size="sm" tone="muted">
      {name} = {String(value)}
    </Text>
  );
}

/**
 * T-R1 검증 화면 (AC-11 RN절 · AC-19 (c) · AC-22 · AC-23 · AC-25 · AC-26 RN절).
 *
 * `apps/verify-next`(R29 에 삭제, 태그 `web-final-0.6.0`) 의 로그인 화면과 같은 구성이었다 — 두 스크린샷을 나란히 놓고
 * 색·간격이 같은지 보는 것이 AC-23 의 수동 확인이다. 다크모드 코드는 없다(OS 를 따른다).
 */
export default function App() {
  const [category, setCategory] = useState("식비");
  const [step, setStep] = useState("b");

  return (
    <ScrollView className="bg-canvas" contentContainerClassName="p-4 pt-24">
      <Card className="w-full">
        <Stack className="gap-4">
          <Text heading="1" size="xl">
            로그인
          </Text>

          <Stack className="gap-1">
            <Label htmlFor="email">이메일</Label>
            <Input id="email" label="이메일" kind="email" placeholder="you@example.com" />
          </Stack>

          <Stack className="gap-1">
            <Label htmlFor="password">비밀번호</Label>
            <Input id="password" label="비밀번호" kind="password" />
          </Stack>

          <Text tone="danger" size="sm">
            이메일 또는 비밀번호가 올바르지 않습니다
          </Text>

          <Button label="로그인" variant="primary" />

          {/* AC-25: 같은 variant 인데 하나만 className 으로 바꾼다. */}
          <Stack direction="row" className="gap-2">
            <Button label="기본" variant="primary" />
            <Button label="변경" variant="primary" className="bg-danger mt-6" />
          </Stack>

          {/* N-17: 고르는 칩과 단독 아이콘. 칩을 누르는 동안 표면이 진해진다(active:). */}
          <Stack direction="row" wrap className="gap-3">
            {["식비", "배달", "교통"].map((name) => (
              <Chip
                key={name}
                label={name}
                selected={name === category}
                onPress={() => setCategory(name)}
              />
            ))}
          </Stack>
          <Stack direction="row" align="center" className="gap-4">
            <Icon name="home" />
            <Icon name="list" tone="muted" />
            <Icon name="chart-pie" className="text-brand" />
            <Icon name="calendar" label="날짜" size="lg" />
            <Text size="sm" tone="muted" className="tabular-nums">
              1,234,567원
            </Text>
          </Stack>

          {/* R28: Link · Callout · Stepper · Text 스텝 · tone. */}
          <Link label="더 보기" onPress={() => {}} />
          <Callout title="알림">
            <Text>변경 사항이 저장됐다</Text>
          </Callout>
          <Callout tone="danger" title="오류">
            <Text>다시 시도해 달라</Text>
          </Callout>
          <Stepper
            label="가입 단계"
            value={step}
            onValueChange={setStep}
            items={[
              { value: "a", label: "계정", content: <Text>계정 내용</Text> },
              { value: "b", label: "프로필", content: <Text>프로필 내용</Text> },
              { value: "c", label: "확인", content: <Text>확인 내용</Text> },
            ]}
          />
          <Text size="4xl">48</Text>
          <Text className="font-semibold">굵은 글자</Text>
          <Stack direction="row" wrap className="gap-3">
            <Text tone="brand">brand</Text>
            <Text tone="success">success</Text>
            <Text tone="warning">warning</Text>
            <Text tone="info">info</Text>
          </Stack>

          {/* AC-26: 재선언한 변수는 따라가고, 재선언하지 않은 변수는 그대로여야 한다. */}
          <Box className="bg-brand p-8">{null}</Box>
          <Box className="bg-danger p-8">{null}</Box>

          {/* R29: Divider · Icon soft · svg 통로 · 상태 채움 막대 · numberOfLines. 사용자가 soft 모양을 판단하는 화면이다. */}
          <Card>
            <Stack className="gap-3">
              <Text heading="2" size="lg">
                R29
              </Text>
              <Divider />
              <Stack direction="row" align="center" className="gap-3">
                <Icon name="home" variant="soft" />
                <Icon name="list" variant="soft" tone="muted" />
                <Icon name="chart-pie" variant="soft" tone="brand" />
                <Icon name="calendar" variant="soft" tone="success" />
                <Icon name="home" variant="soft" tone="warning" />
                <Icon name="list" variant="soft" tone="info" />
                <Icon name="chart-pie" variant="soft" tone="danger" />
              </Stack>
              <Stack direction="row" align="center" className="gap-3">
                <Icon name="home" variant="soft" size="sm" />
                <Icon name="home" variant="soft" size="md" />
                <Icon name="home" variant="soft" size="lg" />
                <Icon svg={Utensils} variant="soft" label="식비" />
              </Stack>
              <Divider />
              <Box className="bg-warning h-2 w-24 rounded-full">{null}</Box>
              <Box className="bg-success h-2 w-24 rounded-full">{null}</Box>
              <Box className="bg-info h-2 w-24 rounded-full">{null}</Box>
              <Text numberOfLines={1}>가맹점 이름이 아주 길어서 한 줄에 다 들어가지 않는 경우의 말줄임 확인용 문장</Text>
            </Stack>
          </Card>

          <Probe name="--bg-brand" />
          <Probe name="--fg-default" />

          {/* AC-19 (c): 수동 전환. OS 다크는 이 버튼 없이도 따라간다. */}
          <Pressable
            className="bg-surface-muted rounded-md p-4"
            onPress={() =>
              Appearance.setColorScheme(
                Appearance.getColorScheme() === "dark" ? "light" : "dark",
              )
            }
          >
            <RNText className="text-md text-fg">toggle color scheme</RNText>
          </Pressable>
        </Stack>
      </Card>
    </ScrollView>
  );
}
