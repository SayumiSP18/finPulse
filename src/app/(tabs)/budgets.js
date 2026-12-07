// src/app/(tabs)/budgets.js
// Budgets for one month, with spending progress and warnings.

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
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
import { expenseCategories } from "../../constants/categories";
import { colors, fontSize, radius, spacing } from "../../constants/theme";
import { useBudgets } from "../../context/BudgetContext";
import { useTransactions } from "../../context/TransactionContext";
import {
    currentMonthKey,
    getBudgetAlerts,
    getMonthlyTotals,
    getSpendingByCategory,
    monthLabel,
    shiftMonth,
} from "../../utils/calculations";

export default function BudgetsScreen() {
  const router = useRouter();
  const { budgets, loading: budgetsLoading, error } = useBudgets();
  const { transactions, loading: transactionsLoading } = useTransactions();
  const [month, setMonth] = useState(currentMonthKey());

  // Recalculated only when budgets, transactions or the month change
  const data = useMemo(() => {
    const monthBudgets = budgets.filter((b) => b.month === month);
    const overall = monthBudgets.find((b) => b.category === "overall") || null;
    const categoryBudgets = monthBudgets
      .filter((b) => b.category !== "overall")
      .sort((a, b) => a.category.localeCompare(b.category));
    const spendingByCategory = getSpendingByCategory(transactions, month);
    const totalSpent = getMonthlyTotals(transactions, month).expense;
    const alerts = getBudgetAlerts(
      monthBudgets,
      totalSpent,
      spendingByCategory,
    );
    return { overall, categoryBudgets, spendingByCategory, totalSpent, alerts };
  }, [budgets, transactions, month]);

  const openForm = (category) =>
    router.push({
      pathname: "/budget/set",
      params: category ? { month, category } : { month },
    });

  if (budgetsLoading || transactionsLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const noBudgets = !data.overall && data.categoryBudgets.length === 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Month selector */}
      <View style={styles.monthRow}>
        <TouchableOpacity
          onPress={() => setMonth(shiftMonth(month, -1))}
          style={styles.arrow}
        >
          <Ionicons name="chevron-back" size={22} color={colors.primary} />
        </TouchableOpacity>
        <Text style={styles.monthText}>{monthLabel(month)}</Text>
        <TouchableOpacity
          onPress={() => setMonth(shiftMonth(month, 1))}
          style={styles.arrow}
        >
          <Ionicons name="chevron-forward" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Warning banners */}
      {data.alerts.map((a) => (
        <View
          key={a.key}
          style={[
            styles.alert,
            a.status === "exceeded" ? styles.alertRed : styles.alertAmber,
          ]}
        >
          <Ionicons
            name={a.status === "exceeded" ? "alert-circle" : "warning"}
            size={20}
            color={a.status === "exceeded" ? colors.expense : colors.warning}
          />
          <Text style={styles.alertText}>{a.message}</Text>
        </View>
      ))}

      {noBudgets && (
        <View style={styles.empty}>
          <Ionicons
            name="pie-chart-outline"
            size={56}
            color={colors.textMuted}
          />
          <Text style={styles.emptyTitle}>
            No budgets for {monthLabel(month)}
          </Text>
          <Text style={styles.emptyText}>
            Set a monthly budget to track your spending.
          </Text>
        </View>
      )}

      {/* Overall monthly budget */}
      {data.overall && (
        <BudgetProgressBar
          title="Monthly budget"
          icon="wallet-outline"
          color={colors.primary}
          spent={data.totalSpent}
          budget={data.overall.amount}
          onPress={() => openForm("overall")}
        />
      )}

      {/* Category budgets */}
      {data.categoryBudgets.length > 0 && (
        <Text style={styles.sectionTitle}>Category budgets</Text>
      )}
      {data.categoryBudgets.map((b) => {
        const meta = expenseCategories.find((c) => c.name === b.category) || {
          icon: "ellipsis-horizontal-circle-outline",
          color: colors.textMuted,
        };
        return (
          <BudgetProgressBar
            key={b.id}
            title={b.category}
            icon={meta.icon}
            color={meta.color}
            spent={data.spendingByCategory[b.category] || 0}
            budget={b.amount}
            onPress={() => openForm(b.category)}
          />
        );
      })}

      <Button
        title="+ Set a budget"
        onPress={() => openForm()}
        style={styles.addButton}
      />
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
  monthRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.lg,
  },
  arrow: { padding: spacing.sm },
  monthText: {
    fontSize: fontSize.title,
    fontWeight: "700",
    color: colors.text,
  },
  error: {
    color: colors.expense,
    textAlign: "center",
    marginBottom: spacing.md,
  },
  alert: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
  },
  alertAmber: { backgroundColor: "#FEF3C7" },
  alertRed: { backgroundColor: "#FEE2E2" },
  alertText: {
    flex: 1,
    marginLeft: spacing.sm,
    color: colors.text,
    fontSize: fontSize.body,
  },
  empty: { alignItems: "center", marginVertical: spacing.xxl },
  emptyTitle: {
    fontSize: fontSize.subtitle,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.lg,
  },
  emptyText: { color: colors.textMuted, marginTop: spacing.xs },
  sectionTitle: {
    fontSize: fontSize.subtitle,
    fontWeight: "700",
    color: colors.text,
    marginVertical: spacing.md,
  },
  addButton: { marginTop: spacing.lg },
});
