// src/components/TransactionItem.js
// One row in the transactions list.
// memo() stops the row from re-drawing when its data has not changed (faster lists).

import { Ionicons } from "@expo/vector-icons";
import { memo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { expenseCategories, incomeCategories } from "../constants/categories";
import { colors, fontSize, radius, shadow, spacing } from "../constants/theme";
import { formatCurrency, formatDate } from "../utils/formatters";

function TransactionItem({ item, onPress }) {
  const isIncome = item.type === "income";
  const list = isIncome ? incomeCategories : expenseCategories;
  const meta = list.find((c) => c.name === item.category) || {
    icon: "ellipsis-horizontal-circle-outline",
    color: colors.textMuted,
  };

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={() => onPress(item)}
      activeOpacity={0.8}
    >
      <View style={[styles.iconCircle, { backgroundColor: meta.color + "22" }]}>
        <Ionicons name={meta.icon} size={22} color={meta.color} />
      </View>

      <View style={styles.middle}>
        <Text style={styles.category}>{item.category}</Text>
        <Text style={styles.sub} numberOfLines={1}>
          {item.description ? item.description + " · " : ""}
          {formatDate(item.date)}
        </Text>
      </View>

      <Text
        style={[
          styles.amount,
          { color: isIncome ? colors.income : colors.expense },
        ]}
      >
        {isIncome ? "+ " : "- "}
        {formatCurrency(item.amount)}
      </Text>
    </TouchableOpacity>
  );
}

export default memo(TransactionItem);

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadow,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  middle: { flex: 1, marginHorizontal: spacing.md },
  category: {
    fontSize: fontSize.subtitle,
    fontWeight: "600",
    color: colors.text,
  },
  sub: { fontSize: fontSize.small, color: colors.textMuted, marginTop: 2 },
  amount: { fontSize: fontSize.body, fontWeight: "700" },
});
