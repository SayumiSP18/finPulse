// src/components/IncomeExpenseChart.js
// A grouped bar chart: green = income, red = expense, one group per month.

import { StyleSheet, Text, View } from "react-native";
import { fontSize, spacing } from "../constants/theme";
import { useTheme } from "../context/ThemeContext";
import { formatCompact } from "../utils/formatters";

const CHART_HEIGHT = 140;

export default function IncomeExpenseChart({ data }) {
  const { colors } = useTheme();
  const max = Math.max(1, ...data.flatMap((d) => [d.income, d.expense]));

  const barHeight = (value) =>
    value > 0 ? Math.max(4, (value / max) * CHART_HEIGHT) : 0;

  return (
    <View>
      <View style={styles.legendRow}>
        <View style={[styles.dot, { backgroundColor: colors.income }]} />
        <Text style={[styles.legendText, { color: colors.textMuted }]}>
          Income
        </Text>
        <View
          style={[
            styles.dot,
            { backgroundColor: colors.expense, marginLeft: spacing.lg },
          ]}
        />
        <Text style={[styles.legendText, { color: colors.textMuted }]}>
          Expense
        </Text>
        <Text style={[styles.axis, { color: colors.textMuted }]}>
          Max: LKR {formatCompact(max)}
        </Text>
      </View>

      <View style={styles.chart}>
        {data.map((item) => (
          <View key={item.month} style={styles.group}>
            <View style={[styles.bars, { borderBottomColor: colors.border }]}>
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
            <Text style={[styles.label, { color: colors.textMuted }]}>
              {item.label}
            </Text>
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
  legendText: { fontSize: fontSize.small },
  axis: {
    marginLeft: "auto",
    fontSize: fontSize.small,
  },
  chart: { flexDirection: "row", justifyContent: "space-around" },
  group: { alignItems: "center" },
  bars: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: CHART_HEIGHT,
    borderBottomWidth: 1,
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
  },
});
