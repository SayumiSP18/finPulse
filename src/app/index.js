// src/app/index.js
// For now, the app always starts at the login screen.
// (In Phases 8 and 10 we make it smarter: logged-in users skip login.)

import { Redirect } from "expo-router";

export default function Index() {
  return <Redirect href="/login" />;
}
