// src/app/transaction/_layout.js
import { Stack } from "expo-router";
import { useTheme } from "../../context/ThemeContext";

export default function TransactionLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      id="transaction-stack"
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Stack.Screen name="add" options={{ title: "Add Transaction" }} />
      <Stack.Screen name="[id]" options={{ title: "Edit Transaction" }} />
    </Stack>
  );
}
