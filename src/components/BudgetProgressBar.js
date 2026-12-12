// src/components/BudgetProgressBar.js
// Shows one budget: name, a progress bar, amounts and a warning message.

import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { fontSize, radius, shadow, spacing } from "../constants/theme";
import { useTheme } from "../context/ThemeContext";
import { getBudgetStatus } from "../utils/calculations";
import { formatCurrency } from "../utils/formatters";

export default function BudgetProgressBar({
  title,
  icon,
  color,
  spent,
  budget,
  onPress,
}) {
  const { colors } = useTheme();
  const { percent, remaining, status } = getBudgetStatus(spent, budget);

  const barColor =
    status === "exceeded"
      ? colors.expense
      : status === "warning"
        ? colors.warning
        : color || colors.primary;
  const barWidth = Math.min(percent, 100);

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card }]}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <View style={[styles.iconCircle, { backgroundColor: barColor + "22" }]}>
          <Ionicons name={icon} size={20} color={barColor} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.percent, { color: barColor }]}>
          {Math.round(percent)}%
        </Text>
      </View>

      <View style={[styles.track, { backgroundColor: colors.border }]}>
        <View
          style={[
            styles.fill,
            { width: `${barWidth}%`, backgroundColor: barColor },
          ]}
        />
      </View>

      <View style={styles.amounts}>
        <Text style={[styles.amountText, { color: colors.textMuted }]}>
          {formatCurrency(spent)} of {formatCurrency(budget)}
        </Text>
        <Text
          style={[
            styles.amountText,
            {
              color: status === "exceeded" ? colors.expense : colors.textMuted,
            },
          ]}
        >
          {remaining >= 0
            ? `${formatCurrency(remaining)} left`
            : `Over by ${formatCurrency(-remaining)}`}
        </Text>
      </View>

      {status === "warning" && (
        <Text style={[styles.message, { color: colors.warning }]}>
          ⚠ Almost at your limit
        </Text>
      )}
      {status === "exceeded" && (
        <Text style={[styles.message, { color: colors.expense }]}>
          ⛔ Budget exceeded
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    marginLeft: spacing.md,
    fontSize: fontSize.subtitle,
    fontWeight: "600",
  },
  percent: { fontSize: fontSize.subtitle, fontWeight: "700" },
  track: {
    height: 10,
    borderRadius: radius.pill,
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: radius.pill },
  amounts: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.sm,
  },
  amountText: { fontSize: fontSize.small },
  message: {
    marginTop: spacing.sm,
    fontSize: fontSize.small,
    fontWeight: "600",
  },
});
