// src/components/SummaryCard.js
// A small card with an icon, a label and a money value.

import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { colors, fontSize, radius, shadow, spacing } from "../constants/theme";
import { formatCurrency } from "../utils/formatters";

export default function SummaryCard({ label, amount, color, icon }) {
  return (
    <View style={styles.card}>
      <View style={[styles.iconCircle, { backgroundColor: color + "22" }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text
        style={[styles.value, { color }]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {formatCurrency(amount)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    color: colors.textMuted,
    fontSize: fontSize.small,
    marginTop: spacing.sm,
  },
  value: { fontSize: fontSize.subtitle, fontWeight: "700", marginTop: 2 },
});
