// src/services/googleSignIn.web.js
// "Continue with Google" in the browser (web preview): Firebase opens Google's popup.

import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { afterGoogleLogin } from "./authService";
import { auth } from "./firebase";

export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, new GoogleAuthProvider());
  return afterGoogleLogin(result.user);
}

export async function signOutOfGoogle() {
  // Firebase's own sign-out is enough on web
}
