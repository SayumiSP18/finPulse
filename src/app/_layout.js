// src/app/_layout.js
// Root layout: provides global state to every screen AND guards the routes.

import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { colors } from "../constants/theme";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { BudgetProvider } from "../context/BudgetContext";
import { TransactionProvider } from "../context/TransactionContext";
import "../services/firebase"; // start Firebase first

// Must be INSIDE <AuthProvider> so it can call useAuth()
function RootNavigator() {
  const { user, initializing } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (initializing) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (!user && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (user && inAuthGroup) {
      router.replace("/");
    }
  }, [user, initializing, segments]);

  if (initializing) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <TransactionProvider>
        <BudgetProvider>
          <RootNavigator />
        </BudgetProvider>
      </TransactionProvider>
    </AuthProvider>
  );
}
