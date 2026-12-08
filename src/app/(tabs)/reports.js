// src/app/(tabs)/reports.js
// Daily, weekly and monthly reports.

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
import CategoryDonut from "../../components/CategoryDonut";
import IncomeExpenseChart from "../../components/IncomeExpenseChart";
import TransactionItem from "../../components/TransactionItem";
import {
  colors,
  fontSize,
  radius,
  shadow,
  spacing,
} from "../../constants/theme";
import { useTransactions } from "../../context/TransactionContext";
import {
  addDays,
  currentMonthKey,
  daysInMonth,
  filterByMonth,
  filterByRange,
  getCategoryBreakdownFromList,
  getDailySeries,
  getMonthlySeries,
  getTotals,
  monthLabel,
  shiftMonth,
  startOfWeek,
} from "../../utils/calculations";
import {
  formatCurrency,
  formatDate,
  formatLongDate,
  todayString,
} from "../../utils/formatters";

const VIEWS = [
  { key: "daily", label: "Daily" },
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" },
];

// A small tile used in the monthly overview
function StatTile({ label, value, color }) {
  return (
    <View style={styles.tile}>
      <Text style={styles.tileLabel}>{label}</Text>
      <Text
        style={[styles.tileValue, color && { color }]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
    </View>
  );
}

export default function ReportsScreen() {
  const router = useRouter();
  const { transactions, loading } = useTransactions();

  const [view, setView] = useState("daily");
  const [anchor, setAnchor] = useState(todayString()); // the day (daily) or any day inside the week (weekly)
  const [month, setMonth] = useState(currentMonthKey());

  // Everything the screen shows is calculated here, only when something changes
  const report = useMemo(() => {
    if (view === "daily") {
      const list = transactions.filter((t) => t.date === anchor);
      return {
        label: formatLongDate(anchor),
        list,
        totals: getTotals(list),
        breakdown: getCategoryBreakdownFromList(list),
      };
    }

    if (view === "weekly") {
      const start = startOfWeek(anchor);
      const end = addDays(start, 6);
      const list = filterByRange(transactions, start, end);
      return {
        label: `${formatDate(start)} – ${formatDate(end)}`,
        list,
        totals: getTotals(list),
        breakdown: getCategoryBreakdownFromList(list),
        series: getDailySeries(transactions, start, 7),
      };
    }

    // monthly
    const list = filterByMonth(transactions, month);
    const totals = getTotals(list);
    const previous = getTotals(
      filterByMonth(transactions, shiftMonth(month, -1)),
    );
    const breakdown = getCategoryBreakdownFromList(list);
    const days =
      month === currentMonthKey()
        ? Number(todayString().slice(8, 10))
        : daysInMonth(month);

    return {
      label: monthLabel(month),
      list,
      totals,
      breakdown,
      series: getMonthlySeries(transactions, 6, month),
      overview: {
        savingsRate:
          totals.income > 0 ? (totals.balance / totals.income) * 100 : null,
        avgDaily: days > 0 ? totals.expense / days : 0,
        topCategory: breakdown[0] || null,
        change:
          previous.expense > 0
            ? ((totals.expense - previous.expense) / previous.expense) * 100
            : null,
      },
    };
  }, [view, anchor, month, transactions]);

  const goPrevious = () => {
    if (view === "monthly") setMonth(shiftMonth(month, -1));
    else setAnchor(addDays(anchor, view === "weekly" ? -7 : -1));
  };

  const goNext = () => {
    if (view === "monthly") setMonth(shiftMonth(month, 1));
    else setAnchor(addDays(anchor, view === "weekly" ? 7 : 1));
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const { totals } = report;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Daily / Weekly / Monthly switch */}
      <View style={styles.segment}>
        {VIEWS.map((v) => (
          <TouchableOpacity
            key={v.key}
            style={[
              styles.segmentBtn,
              view === v.key && styles.segmentBtnActive,
            ]}
            onPress={() => setView(v.key)}
          >
            <Text
              style={[
                styles.segmentText,
                view === v.key && styles.segmentTextActive,
              ]}
            >
              {v.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Previous / next period */}
      <View style={styles.navRow}>
        <TouchableOpacity onPress={goPrevious} style={styles.arrow}>
          <Ionicons name="chevron-back" size={22} color={colors.primary} />
        </TouchableOpacity>
        <Text style={styles.navLabel}>{report.label}</Text>
        <TouchableOpacity onPress={goNext} style={styles.arrow}>
          <Ionicons name="chevron-forward" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Summary */}
      <View style={[styles.card, styles.summaryRow]}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Income</Text>
          <Text style={[styles.summaryValue, { color: colors.income }]}>
            {formatCurrency(totals.income)}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Expenses</Text>
          <Text style={[styles.summaryValue, { color: colors.expense }]}>
            {formatCurrency(totals.expense)}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Net</Text>
          <Text
            style={[
              styles.summaryValue,
              { color: totals.balance >= 0 ? colors.primary : colors.expense },
            ]}
          >
            {formatCurrency(totals.balance)}
          </Text>
        </View>
      </View>

      {/* Monthly financial overview */}
      {view === "monthly" && report.overview && (
        <>
          <Text style={styles.sectionTitle}>Monthly overview</Text>
          <View style={styles.tiles}>
            <StatTile
              label="Savings rate"
              value={
                report.overview.savingsRate === null
                  ? "–"
                  : `${Math.round(report.overview.savingsRate)}%`
              }
              color={colors.primary}
            />
            <StatTile
              label="Avg. daily spending"
              value={formatCurrency(report.overview.avgDaily)}
            />
            <StatTile
              label="Top category"
              value={
                report.overview.topCategory
                  ? report.overview.topCategory.name
                  : "–"
              }
            />
            <StatTile
              label="vs last month (spending)"
              value={
                report.overview.change === null
                  ? "–"
                  : `${report.overview.change > 0 ? "+" : ""}${Math.round(report.overview.change)}%`
              }
              color={
                report.overview.change === null
                  ? undefined
                  : report.overview.change > 0
                    ? colors.expense
                    : colors.income
              }
            />
            <StatTile label="Transactions" value={String(totals.count)} />
          </View>
        </>
      )}

      {/* Charts */}
      {report.series && (
        <>
          <Text style={styles.sectionTitle}>
            {view === "weekly"
              ? "Income vs expenses by day"
              : "Income vs expenses (6 months)"}
          </Text>
          <View style={styles.card}>
            <IncomeExpenseChart data={report.series} />
          </View>
        </>
      )}

      {/* Category report */}
      <Text style={styles.sectionTitle}>Spending by category</Text>
      <View style={styles.card}>
        <CategoryDonut data={report.breakdown} />
      </View>

      {/* Daily: list the day's transactions */}
      {view === "daily" && (
        <>
          <Text style={styles.sectionTitle}>Transactions</Text>
          {report.list.length === 0 ? (
            <Text style={styles.emptyText}>No transactions on this day.</Text>
          ) : (
            report.list.map((item) => (
              <TransactionItem
                key={item.id}
                item={item}
                onPress={(t) => router.push(`/transaction/${t.id}`)}
              />
            ))
          )}
        </>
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
  segment: {
    flexDirection: "row",
    backgroundColor: colors.border,
    borderRadius: radius.md,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.sm,
    alignItems: "center",
  },
  segmentBtnActive: { backgroundColor: colors.primary },
  segmentText: {
    fontWeight: "600",
    color: colors.textMuted,
    fontSize: fontSize.body,
  },
  segmentTextActive: { color: colors.white },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: spacing.lg,
  },
  arrow: { padding: spacing.sm },
  navLabel: {
    flex: 1,
    textAlign: "center",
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
  summaryRow: { flexDirection: "row", justifyContent: "space-between" },
  summaryItem: { flex: 1 },
  summaryLabel: { color: colors.textMuted, fontSize: fontSize.small },
  summaryValue: { fontSize: fontSize.body, fontWeight: "700", marginTop: 2 },
  sectionTitle: {
    fontSize: fontSize.subtitle,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  tiles: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  tile: {
    width: "48%",
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadow,
  },
  tileLabel: { color: colors.textMuted, fontSize: fontSize.small },
  tileValue: {
    fontSize: fontSize.subtitle,
    fontWeight: "700",
    color: colors.text,
    marginTop: 2,
  },
  emptyText: {
    color: colors.textMuted,
    textAlign: "center",
    paddingVertical: spacing.lg,
  },
});
