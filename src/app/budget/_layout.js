// src/app/budget/_layout.js
import { Stack } from "expo-router";
import { useTheme } from "../../context/ThemeContext";

export default function BudgetLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      id="budget-stack"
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
