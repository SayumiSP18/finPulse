// src/app/_layout.js
// The root layout. It also acts as a security guard:
//  - logged-out users are sent to the login screen
//  - logged-in users are kept out of the login/register screens

import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { colors } from "../constants/theme";
import { listenToAuthChanges } from "../services/authService";
import "../services/firebase"; // start Firebase first

export default function RootLayout() {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true); // true until Firebase tells us who is logged in
  const segments = useSegments(); // which part of the app we are in, e.g. ['(auth)', 'login']
  const router = useRouter();

  // 1. Ask Firebase: is someone logged in? (also runs when the app reopens)
  useEffect(() => {
    const unsubscribe = listenToAuthChanges((firebaseUser) => {
      setUser(firebaseUser);
      setInitializing(false);
    });
    return unsubscribe; // stop listening when the layout is removed
  }, []);

  // 2. Redirect when login state or location changes
  useEffect(() => {
    if (initializing) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (!user && !inAuthGroup) {
      router.replace("/(auth)/login"); // not logged in, so go to login
    } else if (user && inAuthGroup) {
      router.replace("/"); // already logged in, so go to the app
    }
  }, [user, initializing, segments]);

  // While Firebase is still checking, show a spinner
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
