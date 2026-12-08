// src/components/IncomeExpenseChart.js
// A grouped bar chart: green = income, red = expense, one group per month.
// data = [{ month, label, income, expense }, ...]

import { StyleSheet, Text, View } from "react-native";
import { colors, fontSize, spacing } from "../constants/theme";
import { formatCompact } from "../utils/formatters";

const CHART_HEIGHT = 140;

export default function IncomeExpenseChart({ data }) {
  // The tallest bar decides the scale (at least 1, to avoid dividing by 0)
  const max = Math.max(1, ...data.flatMap((d) => [d.income, d.expense]));

  // Bar height in pixels (tiny amounts still get a visible 4px bar)
  const barHeight = (value) =>
    value > 0 ? Math.max(4, (value / max) * CHART_HEIGHT) : 0;

  return (
    <View>
      <View style={styles.legendRow}>
        <View style={[styles.dot, { backgroundColor: colors.income }]} />
        <Text style={styles.legendText}>Income</Text>
        <View
          style={[
            styles.dot,
            { backgroundColor: colors.expense, marginLeft: spacing.lg },
          ]}
        />
        <Text style={styles.legendText}>Expense</Text>
        <Text style={styles.axis}>Max: LKR {formatCompact(max)}</Text>
      </View>

      <View style={styles.chart}>
        {data.map((item) => (
          <View key={item.month} style={styles.group}>
            <View style={styles.bars}>
              <View
                style={[
                  styles.bar,
                  {
                    height: barHeight(item.income),
                    backgroundColor: colors.income,
                  },
                ]}
              />
              <View
                style={[
                  styles.bar,
                  {
                    height: barHeight(item.expense),
                    backgroundColor: colors.expense,
                  },
                ]}
              />
            </View>
            <Text style={styles.label}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: spacing.xs },
  legendText: { fontSize: fontSize.small, color: colors.textMuted },
  axis: {
    marginLeft: "auto",
    fontSize: fontSize.small,
    color: colors.textMuted,
  },
  chart: { flexDirection: "row", justifyContent: "space-around" },
  group: { alignItems: "center" },
  bars: {
    flexDirection: "row",
    alignItems: "flex-end", // bars grow upward from the bottom line
    height: CHART_HEIGHT,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  bar: {
    width: 14,
    marginHorizontal: 2,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  label: {
    marginTop: spacing.xs,
    fontSize: fontSize.small,
    color: colors.textMuted,
  },
});
