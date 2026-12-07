// src/context/BudgetContext.js
// Holds the user's budgets. We build the budget screens in Phase 11.

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";
import {
    deleteBudget as deleteBudgetService,
    saveBudget as saveBudgetService,
    subscribeToBudgets,
} from "../services/budgetService";
import { useAuth } from "./AuthContext";

const BudgetContext = createContext(null);

export function BudgetProvider({ children }) {
  const { user } = useAuth();
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setBudgets([]);
      setError("");
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToBudgets(
      user.uid,
      (list) => {
        setBudgets(list);
        setError("");
        setLoading(false);
      },
      () => {
        setError("Could not load budgets. Check your connection.");
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [user?.uid]);

  const saveBudget = useCallback(
    (month, category, amount) =>
      saveBudgetService(user.uid, month, category, amount),
    [user?.uid],
  );
  const deleteBudget = useCallback((id) => deleteBudgetService(id), []);

  const value = useMemo(
    () => ({ budgets, loading, error, saveBudget, deleteBudget }),
    [budgets, loading, error, saveBudget, deleteBudget],
  );

  return (
    <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>
  );
}

export function useBudgets() {
  const context = useContext(BudgetContext);
  if (!context)
    throw new Error("useBudgets must be used inside <BudgetProvider>");
  return context;
}
