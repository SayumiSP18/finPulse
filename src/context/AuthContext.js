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

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true); // true until Firebase checks the saved login

  useEffect(() => {
    const unsubscribe = listenToAuthChanges((firebaseUser) => {
      setUser(firebaseUser);
      setInitializing(false);
    });
    return unsubscribe; // cleanup: stop listening
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
  }, []);

  // useMemo: the value object is only rebuilt when something really changed,
  // so components that use the context don't re-render for no reason.
  const value = useMemo(
    () => ({ user, initializing, logout }),
    [user, initializing, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// A small hook so screens write useAuth() instead of useContext(AuthContext)
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
