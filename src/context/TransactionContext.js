// src/context/TransactionContext.js
// Holds ALL the user's transactions, plus loading/error state and the totals.

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";
import {
    addTransaction as addTransactionService,
    deleteTransaction as deleteTransactionService,
    subscribeToTransactions,
    updateTransaction as updateTransactionService,
} from "../services/transactionService";
import { useAuth } from "./AuthContext";

const TransactionContext = createContext(null);

export function TransactionProvider({ children }) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // One live listener for the whole app. It restarts when the user changes.
  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setError("");
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToTransactions(
      user.uid,
      (list) => {
        setTransactions(list);
        setError("");
        setLoading(false);
      },
      () => {
        setError("Could not load transactions. Check your connection.");
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [user?.uid]);

  // Actions (useCallback keeps the same function between renders)
  const addTransaction = useCallback(
    (data) => addTransactionService(user.uid, data),
    [user?.uid],
  );
  const updateTransaction = useCallback(
    (id, data) => updateTransactionService(id, data),
    [],
  );
  const deleteTransaction = useCallback(
    (id) => deleteTransactionService(id),
    [],
  );

  // Totals are calculated only when the transactions change
  const totals = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    transactions.forEach((t) => {
      if (t.type === "income") totalIncome += t.amount;
      else totalExpense += t.amount;
    });
    return { totalIncome, totalExpense, balance: totalIncome - totalExpense };
  }, [transactions]);

  const value = useMemo(
    () => ({
      transactions,
      loading,
      error,
      totals,
      addTransaction,
      updateTransaction,
      deleteTransaction,
    }),
    [
      transactions,
      loading,
      error,
      totals,
      addTransaction,
      updateTransaction,
      deleteTransaction,
    ],
  );

  return (
    <TransactionContext.Provider value={value}>
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions() {
  const context = useContext(TransactionContext);
  if (!context)
    throw new Error(
      "useTransactions must be used inside <TransactionProvider>",
    );
  return context;
}
