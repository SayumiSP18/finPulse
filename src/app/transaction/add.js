// src/app/transaction/add.js
import { useRouter } from "expo-router";
import { useState } from "react";
import TransactionForm from "../../components/TransactionForm";
import { auth } from "../../services/firebase";
import { addTransaction } from "../../services/transactionService";

export default function AddTransactionScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (data) => {
    setError("");
    setLoading(true);
    try {
      await addTransaction(auth.currentUser.uid, data);
      router.back(); // return to the list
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
