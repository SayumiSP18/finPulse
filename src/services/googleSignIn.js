// src/services/googleSignIn.js
// "Continue with Google" on Android / iOS (the installed app / APK).
// The phone shows Google's account picker, we get an ID token,
// and Firebase uses that token to log the user in.
// (The web version of this file is googleSignIn.web.js — Expo picks the right one.)

import Constants from "expo-constants";
import { loginWithGoogleToken } from "./authService";

// Expo Go does not include the Google sign-in native code (only real builds do)
const isExpoGo = Constants.executionEnvironment === "storeClient";

let googleModule = null;

// Load the library only when it is needed, so Expo Go does not crash on start
function getGoogle() {
  if (isExpoGo) {
    throw new Error(
      "Google sign-in works in the installed app (APK), not in Expo Go.",
    );
  }
  if (!googleModule) {
    googleModule = require("@react-native-google-signin/google-signin");
    googleModule.GoogleSignin.configure({
      // The "Web client" ID from Firebase (not the Android one)
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    });
  }
  return googleModule;
}

// Returns the user, or null if the user closed the account picker
export async function signInWithGoogle() {
  const { GoogleSignin, isErrorWithCode, isSuccessResponse, statusCodes } =
    getGoogle();

  try {
    await GoogleSignin.hasPlayServices();
    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) return null; // cancelled

    const idToken = response.data.idToken;
    if (!idToken) throw new Error("Google did not return an ID token.");
    return await loginWithGoogleToken(idToken);
  } catch (error) {
    if (
      isErrorWithCode(error) &&
      error.code === statusCodes.SIGN_IN_CANCELLED
    ) {
      return null;
    }
    throw error;
  }
}

// Also sign out of Google, so the account picker appears next time
export async function signOutOfGoogle() {
  try {
    if (googleModule) await googleModule.GoogleSignin.signOut();
  } catch (e) {
    // not signed in with Google — nothing to do
  }
}
