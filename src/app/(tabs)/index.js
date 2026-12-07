// src/app/(tabs)/index.js
// TEMPORARY dashboard: shows the totals from TransactionContext.
// We build the real dashboard with charts in Phase 12.

import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import {
    colors,
    fontSize,
    radius,
    shadow,
    spacing,
} from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { useTransactions } from "../../context/TransactionContext";
import { formatCurrency } from "../../utils/formatters";

export default function DashboardScreen() {
  const { user } = useAuth();
  const { totals, loading, transactions } = useTransactions();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>Hi, {user?.displayName || "there"} 👋</Text>

      <View style={[styles.card, styles.balanceCard]}>
        <Text style={styles.balanceLabel}>Total Balance</Text>
        <Text style={styles.balanceValue}>
          {formatCurrency(totals.balance)}
        </Text>
      </View>

      <View style={styles.row}>
        <View style={[styles.card, styles.half]}>
          <Text style={styles.label}>Income</Text>
          <Text style={[styles.value, { color: colors.income }]}>
            {formatCurrency(totals.totalIncome)}
          </Text>
        </View>
        <View style={[styles.card, styles.half]}>
          <Text style={styles.label}>Expenses</Text>
          <Text style={[styles.value, { color: colors.expense }]}>
            {formatCurrency(totals.totalExpense)}
          </Text>
        </View>
      </View>

      <Text style={styles.count}>
        {transactions.length} transaction(s) recorded
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.xl,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  greeting: {
    fontSize: fontSize.title,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow,
  },
  balanceCard: { backgroundColor: colors.primary, marginBottom: spacing.md },
  balanceLabel: { color: "#C7D2FE", fontSize: fontSize.body },
  balanceValue: {
    color: colors.white,
    fontSize: fontSize.heading,
    fontWeight: "700",
    marginTop: spacing.xs,
  },
  row: { flexDirection: "row", justifyContent: "space-between" },
  half: { width: "48%" },
  label: { color: colors.textMuted, fontSize: fontSize.body },
  value: {
    fontSize: fontSize.subtitle,
    fontWeight: "700",
    marginTop: spacing.xs,
  },
  count: {
    textAlign: "center",
    color: colors.textMuted,
    marginTop: spacing.xl,
  },
});
