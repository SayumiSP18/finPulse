// src/components/CategoryChip.js
// A small tappable pill showing a category icon and name.

import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { fontSize, radius, spacing } from "../constants/theme";
import { useTheme } from "../context/ThemeContext";

export default function CategoryChip({ category, selected = false, onPress }) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.chip,
        { borderColor: colors.border, backgroundColor: colors.card },
        selected && {
          backgroundColor: category.color,
          borderColor: category.color,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Ionicons
        name={category.icon}
        size={16}
        color={selected ? colors.white : category.color}
      />
      <Text
        style={[styles.text, { color: selected ? colors.white : colors.text }]}
      >
        {category.name}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  text: {
    marginLeft: spacing.xs,
    fontSize: fontSize.body,
    fontWeight: "500",
  },
});
