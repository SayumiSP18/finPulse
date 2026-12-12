// src/app/_layout.js
// Root layout: provides global state to every screen AND guards the routes.

import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { BudgetProvider } from "../context/BudgetContext";
import { ThemeProvider, useTheme } from "../context/ThemeContext";
import { TransactionProvider } from "../context/TransactionContext";
import "../services/firebase"; // start Firebase first

function RootNavigator() {
  const { user, initializing } = useAuth();
  const { colors, dark } = useTheme();
  const segments = useSegments();
  const router = useRouter();
  const lastRedirectRef = useRef(null);

  useEffect(() => {
    if (initializing) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (!user && !inAuthGroup) {
      if (lastRedirectRef.current !== "/(auth)/login") {
        lastRedirectRef.current = "/(auth)/login";
        router.replace("/(auth)/login");
      }
    } else if (user && inAuthGroup) {
      if (lastRedirectRef.current !== "/") {
        lastRedirectRef.current = "/";
        router.replace("/");
      }
    } else {
      lastRedirectRef.current = null;
    }
  }, [user, initializing, segments, router]);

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
        <StatusBar style={dark ? "light" : "dark"} />
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={dark ? "light" : "dark"} />
      <Stack id="root-stack" screenOptions={{ headerShown: false }} />
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <TransactionProvider>
          <BudgetProvider>
            <RootNavigator />
          </BudgetProvider>
        </TransactionProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
