// src/app/(tabs)/transactions.js
// Shows all of the user's transactions (data comes from TransactionContext).

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback } from "react";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import TransactionItem from "../../components/TransactionItem";
import { colors, fontSize, shadow, spacing } from "../../constants/theme";
import { useTransactions } from "../../context/TransactionContext";

export default function TransactionsScreen() {
  const router = useRouter();
  const { transactions, loading, error } = useTransactions();

  // useCallback keeps the same function between renders (helps the memo() rows)
  const openEdit = useCallback(
    (item) => router.push(`/transaction/${item.id}`),
    [router],
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TransactionItem item={item} onPress={openEdit} />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons
              name="receipt-outline"
              size={56}
              color={colors.textMuted}
            />
            <Text style={styles.emptyTitle}>No transactions yet</Text>
            <Text style={styles.emptyText}>
              Tap the + button to add your first one.
            </Text>
          </View>
        }
      />

      {/* Floating "add" button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push("/transaction/add")}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={30} color={colors.white} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  list: { padding: spacing.lg, paddingBottom: 100 },
  error: { color: colors.expense, textAlign: "center", padding: spacing.md },
  empty: { alignItems: "center", marginTop: 80 },
  emptyTitle: {
    fontSize: fontSize.title,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.lg,
  },
  emptyText: { color: colors.textMuted, marginTop: spacing.xs },
  fab: {
    position: "absolute",
    right: spacing.xl,
    bottom: spacing.xl,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    ...shadow,
    elevation: 6,
  },
});
