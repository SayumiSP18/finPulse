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
import { fontSize, radius, spacing } from "../../constants/theme";
import { useTheme } from "../../context/ThemeContext";
import { useTransactions } from "../../context/TransactionContext";
import { getTransactionById } from "../../services/transactionService";

export default function EditTransactionScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { colors, dark } = useTheme();

  const { updateTransaction, deleteTransaction } = useTransactions();

  const [transaction, setTransaction] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!id) {
        setLoadingData(false);
        return;
      }
      try {
        setTransaction(await getTransactionById(id));
      } catch {
        setError("Could not load this transaction.");
      } finally {
        setLoadingData(false);
      }
    };
    load();
  }, [id]);

  const handleUpdate = async (data) => {
    if (!id) return;
    setError("");
    setSaving(true);
    try {
      await updateTransaction(id, data);
      router.back();
    } catch {
      setError("Could not update the transaction. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    setError("");
    setSaving(true);
    try {
      await deleteTransaction(id);
      router.back();
    } catch {
      setError("Could not delete the transaction. Please try again.");
      setConfirming(false);
    } finally {
      setSaving(false);
    }
  };

  if (loadingData) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!transaction) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFound, { color: colors.textMuted }]}>
          {error || "Transaction not found."}
        </Text>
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
      {!confirming ? (
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => setConfirming(true)}
        >
          <Text style={[styles.deleteText, { color: colors.expense }]}>
            Delete Transaction
          </Text>
        </TouchableOpacity>
      ) : (
        <View
          style={[
            styles.confirmBox,
            { backgroundColor: dark ? "#450A0A" : "#FEE2E2" },
          ]}
        >
          <Text style={[styles.confirmText, { color: colors.text }]}>
            Delete this transaction? This cannot be undone.
          </Text>
          <View style={styles.confirmRow}>
            <TouchableOpacity
              style={[
                styles.confirmBtn,
                styles.cancel,
                { backgroundColor: colors.card },
              ]}
              onPress={() => setConfirming(false)}
            >
              <Text style={[styles.cancelText, { color: colors.text }]}>
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.confirmBtn,
                styles.confirmDelete,
                { backgroundColor: colors.expense },
              ]}
              onPress={handleDelete}
              disabled={saving}
            >
              <Text style={[styles.confirmDeleteText, { color: colors.white }]}>
                Yes, delete
              </Text>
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
  },
  notFound: { fontSize: fontSize.subtitle },
  deleteBtn: {
    marginTop: spacing.lg,
    alignItems: "center",
    padding: spacing.md,
  },
  deleteText: {
    fontSize: fontSize.subtitle,
    fontWeight: "600",
  },
  confirmBox: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.md,
  },
  confirmText: {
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
  cancel: { marginRight: spacing.sm },
  cancelText: { fontWeight: "600" },
  confirmDelete: { marginLeft: spacing.sm },
  confirmDeleteText: { fontWeight: "600" },
});
