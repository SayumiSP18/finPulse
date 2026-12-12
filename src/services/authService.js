// src/services/authService.js
// Everything about user accounts (Firebase Authentication).

import {
  EmailAuthProvider,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile,
  verifyBeforeUpdateEmail,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

// Saves/updates the user's profile document (document id = user's uid)
async function saveProfileDoc(user) {
  try {
    await setDoc(
      doc(db, "users", user.uid),
      { uid: user.uid, name: user.displayName || "", email: user.email },
      { merge: true }, // adds missing fields without erasing existing ones
    );
  } catch (e) {
    // A profile problem must never block the login
  }
}

// REGISTER: create the account, then save a profile document in Firestore.
export async function registerUser(name, email, password) {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  const user = result.user;

  // Store the name inside the Firebase Auth account
  await updateProfile(user, { displayName: name });

  // Store the profile in the "users" collection (document id = user's uid)
  await setDoc(doc(db, "users", user.uid), {
    uid: user.uid,
    name: name,
    email: email,
    createdAt: serverTimestamp(),
  });

  return user;
}

// LOGIN (also makes sure the user's profile document exists)
export async function loginUser(email, password) {
  const result = await signInWithEmailAndPassword(auth, email, password);
  await saveProfileDoc(result.user);
  return result.user;
}

// LOGIN WITH GOOGLE: Google gives us an ID token, Firebase turns it into a login
export async function loginWithGoogleToken(idToken) {
  const credential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(auth, credential);
  await saveProfileDoc(result.user);
  return result.user;
}

// Used on web, where Firebase can open Google's popup itself
export async function afterGoogleLogin(user) {
  await saveProfileDoc(user);
  return user;
}

// LOGOUT
export async function logoutUser() {
  await signOut(auth);
}

// FORGOT PASSWORD: Firebase emails a reset link
export async function sendResetEmail(email) {
  await sendPasswordResetEmail(auth, email);
}

// Did this user sign up with email + password? (Google users have no password)
export function hasPasswordLogin(user) {
  return Boolean(user?.providerData?.some((p) => p.providerId === "password"));
}

// Firebase asks for the current password again before email/password changes
async function confirmCurrentPassword(currentPassword) {
  const user = auth.currentUser;
  if (!user) throw new Error("You must be logged in.");
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  return user;
}

// UPDATE PROFILE NAME
export async function updateUserName(name) {
  const user = auth.currentUser;
  if (!user) throw new Error("You must be logged in.");
  await updateProfile(user, { displayName: name });
  await updateDoc(doc(db, "users", user.uid), { name: name });
}

// CHANGE EMAIL: Firebase sends a link to the NEW address.
// The email only changes after the user clicks that link.
export async function changeUserEmail(newEmail, currentPassword) {
  const user = await confirmCurrentPassword(currentPassword);
  await verifyBeforeUpdateEmail(user, newEmail);
}

// CHANGE PASSWORD
export async function changeUserPassword(currentPassword, newPassword) {
  const user = await confirmCurrentPassword(currentPassword);
  await updatePassword(user, newPassword);
}

// LISTEN: Firebase tells us when the user logs in or out (also on app start).
// Returns a function that stops listening.
export function listenToAuthChanges(callback) {
  return onAuthStateChanged(auth, callback);
}

// Turn Firebase's technical error codes into messages users understand.
export function getFriendlyAuthError(error) {
  switch (error?.code) {
    case "auth/email-already-in-use":
      return "This email is already registered. Try logging in.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password.";
    case "auth/requires-recent-login":
      return "Please log out and log in again, then try once more.";
    case "auth/account-exists-with-different-credential":
      return "This email already uses a password login. Log in with your password.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google sign-in was cancelled.";
    case "auth/network-request-failed":
      return "No internet connection. Please try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait and try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}
