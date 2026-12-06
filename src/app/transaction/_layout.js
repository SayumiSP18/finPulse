// src/app/transaction/_layout.js
import { Stack } from "expo-router";
import { colors } from "../../constants/theme";

export default function TransactionLayout() {
  return (
    <Stack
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
