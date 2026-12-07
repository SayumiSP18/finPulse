// src/app/budget/_layout.js
import { Stack } from "expo-router";
import { colors } from "../../constants/theme";

export default function BudgetLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Stack.Screen name="set" options={{ title: "Set Budget" }} />
    </Stack>
  );
}
