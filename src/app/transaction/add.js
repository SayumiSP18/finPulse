// src/app/transaction/add.js
import { useRouter } from "expo-router";
import { useState } from "react";
import TransactionForm from "../../components/TransactionForm";
import { useTransactions } from "../../context/TransactionContext";

export default function AddTransactionScreen() {
  const router = useRouter();
  const { addTransaction } = useTransactions();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (data) => {
    setError("");
    setLoading(true);
    try {
      await addTransaction(data);
      router.back();
    } catch (e) {
      setError(
        "Could not save the transaction. Check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <TransactionForm
      submitLabel="Save Transaction"
      onSubmit={handleSave}
      loading={loading}
      errorMessage={error}
    />
  );
}
