// src/app/_layout.js
// The root layout: wraps every screen in the app.

import { Stack } from "expo-router";
import "../services/firebase"; // makes sure Firebase starts first

export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
