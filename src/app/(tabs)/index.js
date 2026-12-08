// src/app/(tabs)/index.js
// The Dashboard: balance, budget, monthly summary, charts and recent transactions.

import { useRouter } from "expo-router";
import { useMemo } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import BudgetProgressBar from "../../components/BudgetProgressBar";
import Button from "../../components/Button";
import CategoryDonut from "../../components/CategoryDonut";
import IncomeExpenseChart from "../../components/IncomeExpenseChart";
import SummaryCard from "../../components/SummaryCard";
import TransactionItem from "../../components/TransactionItem";
import {
  colors,
  fontSize,
  radius,
  shadow,
  spacing,
} from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { useBudgets } from "../../context/BudgetContext";
import { useTransactions } from "../../context/TransactionContext";
import {
  currentMonthKey,
  getCategoryBreakdown,
  getMonthlySeries,
  getMonthlyTotals,
  monthLabel,
} from "../../utils/calculations";
import { formatCurrency } from "../../utils/formatters";

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { transactions, loading, error, totals } = useTransactions();
  const { budgets } = useBudgets();
  const month = currentMonthKey();

  // Calculated only when the data changes
  const stats = useMemo(
    () => ({
      monthly: getMonthlyTotals(transactions, month),
      series: getMonthlySeries(transactions, 6),
      breakdown: getCategoryBreakdown(transactions, month),
      overall:
        budgets.find((b) => b.month === month && b.category === "overall") ||
        null,
    }),
    [transactions, budgets, month],
  );

  const recent = useMemo(() => transactions.slice(0, 5), [transactions]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.greeting}>Hi, {user?.displayName || "there"} 👋</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Total balance */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Total Balance</Text>
        <Text style={styles.balanceValue}>
          {formatCurrency(totals.balance)}
        </Text>
      </View>

      {/* Total income / expenses */}
      <View style={styles.row}>
        <SummaryCard
          label="Total income"
          amount={totals.totalIncome}
          color={colors.income}
          icon="arrow-down-circle-outline"
        />
        <View style={{ width: spacing.md }} />
        <SummaryCard
          label="Total expenses"
          amount={totals.totalExpense}
          color={colors.expense}
          icon="arrow-up-circle-outline"
        />
      </View>

      {/* Remaining monthly budget */}
      <Text style={styles.sectionTitle}>Monthly budget</Text>
      {stats.overall ? (
        <BudgetProgressBar
          title="Remaining this month"
          icon="wallet-outline"
          color={colors.primary}
          spent={stats.monthly.expense}
          budget={stats.overall.amount}
          onPress={() => router.push("/budgets")}
        />
      ) : (
        <View style={styles.card}>
          <Text style={styles.cardText}>
            No monthly budget set for {monthLabel(month)}.
          </Text>
          <Button
            title="Set monthly budget"
            onPress={() =>
              router.push({ pathname: "/budget/set", params: { month } })
            }
            style={{ marginTop: spacing.md }}
          />
        </View>
      )}

      {/* Monthly spending summary */}
      <Text style={styles.sectionTitle}>{monthLabel(month)} summary</Text>
      <View style={[styles.card, styles.summaryRow]}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Income</Text>
          <Text style={[styles.summaryValue, { color: colors.income }]}>
            {formatCurrency(stats.monthly.income)}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Expenses</Text>
          <Text style={[styles.summaryValue, { color: colors.expense }]}>
            {formatCurrency(stats.monthly.expense)}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Saved</Text>
          <Text
            style={[
              styles.summaryValue,
              {
                color:
                  stats.monthly.balance >= 0 ? colors.primary : colors.expense,
              },
            ]}
          >
            {formatCurrency(stats.monthly.balance)}
          </Text>
        </View>
      </View>

      {/* Income vs expenses chart */}
      <Text style={styles.sectionTitle}>Income vs expenses</Text>
      <View style={styles.card}>
        <IncomeExpenseChart data={stats.series} />
      </View>

      {/* Category breakdown */}
      <Text style={styles.sectionTitle}>Spending by category</Text>
      <View style={styles.card}>
        <CategoryDonut data={stats.breakdown} />
      </View>

      {/* Recent transactions */}
      <View style={styles.recentHeader}>
        <Text style={styles.sectionTitleInline}>Recent transactions</Text>
        <TouchableOpacity onPress={() => router.push("/transactions")}>
          <Text style={styles.seeAll}>See all</Text>
        </TouchableOpacity>
      </View>
      {recent.length === 0 ? (
        <Text style={styles.emptyText}>
          No transactions yet. Add one from the Transactions tab.
        </Text>
      ) : (
        recent.map((item) => (
          <TransactionItem
            key={item.id}
            item={item}
            onPress={(t) => router.push(`/transaction/${t.id}`)}
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 40 },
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
  error: { color: colors.expense, marginBottom: spacing.md },
  balanceCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.xl,
    marginBottom: spacing.md,
    ...shadow,
  },
  balanceLabel: { color: "#C7D2FE", fontSize: fontSize.body },
  balanceValue: {
    color: colors.white,
    fontSize: fontSize.heading,
    fontWeight: "700",
    marginTop: spacing.xs,
  },
  row: { flexDirection: "row" },
  sectionTitle: {
    fontSize: fontSize.subtitle,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  sectionTitleInline: {
    fontSize: fontSize.subtitle,
    fontWeight: "700",
    color: colors.text,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow,
  },
  cardText: { color: colors.textMuted, fontSize: fontSize.body },
  summaryRow: { flexDirection: "row", justifyContent: "space-between" },
  summaryItem: { flex: 1 },
  summaryLabel: { color: colors.textMuted, fontSize: fontSize.small },
  summaryValue: { fontSize: fontSize.body, fontWeight: "700", marginTop: 2 },
  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  seeAll: { color: colors.primary, fontWeight: "600", fontSize: fontSize.body },
  emptyText: {
    color: colors.textMuted,
    textAlign: "center",
    paddingVertical: spacing.lg,
  },
});
