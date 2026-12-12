// src/context/AuthContext.js
// Holds WHO is logged in. Any screen can read it with useAuth().

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { listenToAuthChanges, logoutUser } from "../services/authService";
import { auth } from "../services/firebase";
import { signOutOfGoogle } from "../services/googleSignIn";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true); // true until Firebase checks the saved login
  const [profileVersion, setProfileVersion] = useState(0); // goes up after a profile edit

  useEffect(() => {
    const unsubscribe = listenToAuthChanges((firebaseUser) => {
      setUser(firebaseUser);
      setInitializing(false);
    });
    return unsubscribe; // cleanup: stop listening
  }, []);

  const logout = useCallback(async () => {
    await signOutOfGoogle();
    await logoutUser();
  }, []);

  // After editing the name/email, reload the user from Firebase and re-render screens
  const refreshUser = useCallback(async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    setUser(auth.currentUser);
    setProfileVersion((v) => v + 1);
  }, []);

  // useMemo: the value object is only rebuilt when something really changed,
  // so components that use the context don't re-render for no reason.
  const value = useMemo(
    () => ({ user, initializing, logout, refreshUser, profileVersion }),
    [user, initializing, logout, refreshUser, profileVersion],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// A small hook so screens write useAuth() instead of useContext(AuthContext)
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
