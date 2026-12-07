// src/app/transaction/[id].js
// "[id]" is a dynamic route: /transaction/abc123 gives id = "abc123".

import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import TransactionForm from "../../components/TransactionForm";
import { colors, fontSize, radius, spacing } from "../../constants/theme";
import { useTransactions } from "../../context/TransactionContext";
import { getTransactionById } from "../../services/transactionService";

export default function EditTransactionScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const { updateTransaction, deleteTransaction } = useTransactions();

  const [transaction, setTransaction] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false); // shows "Are you sure?" under the form

  // Load the transaction when the screen opens
  useEffect(() => {
    const load = async () => {
      try {
        setTransaction(await getTransactionById(id));
      } catch (e) {
        setError("Could not load this transaction.");
      } finally {
        setLoadingData(false);
      }
    };
    load();
  }, [id]);

  const handleUpdate = async (data) => {
    setError("");
    setSaving(true);
    try {
      await updateTransaction(id, data);
      router.back();
    } catch (e) {
      setError("Could not update the transaction. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setError("");
    setSaving(true);
    try {
      await deleteTransaction(id);
      router.back();
    } catch (e) {
      setError("Could not delete the transaction. Please try again.");
      setConfirming(false);
    } finally {
      setSaving(false);
    }
  };

  if (loadingData) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!transaction) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>{error || "Transaction not found."}</Text>
      </View>
    );
  }

  return (
    <TransactionForm
      initial={transaction}
      submitLabel="Update Transaction"
      onSubmit={handleUpdate}
      loading={saving}
      errorMessage={error}
    >
      {/* Delete section: first tap asks for confirmation */}
      {!confirming ? (
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => setConfirming(true)}
        >
          <Text style={styles.deleteText}>Delete Transaction</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.confirmBox}>
          <Text style={styles.confirmText}>
            Delete this transaction? This cannot be undone.
          </Text>
          <View style={styles.confirmRow}>
            <TouchableOpacity
              style={[styles.confirmBtn, styles.cancel]}
              onPress={() => setConfirming(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.confirmBtn, styles.confirmDelete]}
              onPress={handleDelete}
              disabled={saving}
            >
              <Text style={styles.confirmDeleteText}>Yes, delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </TransactionForm>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  notFound: { color: colors.textMuted, fontSize: fontSize.subtitle },
  deleteBtn: {
    marginTop: spacing.lg,
    alignItems: "center",
    padding: spacing.md,
  },
  deleteText: {
    color: colors.expense,
    fontSize: fontSize.subtitle,
    fontWeight: "600",
  },
  confirmBox: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    backgroundColor: "#FEE2E2",
    borderRadius: radius.md,
  },
  confirmText: {
    color: colors.text,
    textAlign: "center",
    marginBottom: spacing.md,
  },
  confirmRow: { flexDirection: "row" },
  confirmBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radius.md,
    alignItems: "center",
  },
  cancel: { backgroundColor: colors.white, marginRight: spacing.sm },
  cancelText: { color: colors.text, fontWeight: "600" },
  confirmDelete: { backgroundColor: colors.expense, marginLeft: spacing.sm },
  confirmDeleteText: { color: colors.white, fontWeight: "600" },
});
