// src/services/authService.js
// Everything about user accounts (Firebase Authentication).

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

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
  const user = result.user;

  try {
    await setDoc(
      doc(db, "users", user.uid),
      { uid: user.uid, name: user.displayName || "", email: user.email },
      { merge: true }, // adds missing fields without erasing existing ones
    );
  } catch (e) {
    // A profile problem must never block the login
  }

  return user;
}

// LOGOUT
export async function logoutUser() {
  await signOut(auth);
}

// UPDATE PROFILE NAME
export async function updateUserName(name) {
  const user = auth.currentUser;
  await updateProfile(user, { displayName: name });
  await updateDoc(doc(db, "users", user.uid), { name: name });
}

// LISTEN: Firebase tells us when the user logs in or out (also on app start).
// Returns a function that stops listening.
export function listenToAuthChanges(callback) {
  return onAuthStateChanged(auth, callback);
}

// Turn Firebase's technical error codes into messages users understand.
export function getFriendlyAuthError(error) {
  switch (error.code) {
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
    case "auth/network-request-failed":
      return "No internet connection. Please try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait and try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}
