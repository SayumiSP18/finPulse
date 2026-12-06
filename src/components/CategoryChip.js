// src/components/CategoryChip.js
// A small tappable pill showing a category icon and name.

import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { colors, fontSize, radius, spacing } from "../constants/theme";

export default function CategoryChip({ category, selected, onPress }) {
  return (
    <TouchableOpacity
      style={[
        styles.chip,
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
      <Text style={[styles.text, selected && { color: colors.white }]}>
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
    borderColor: colors.border,
    backgroundColor: colors.card,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  text: {
    marginLeft: spacing.xs,
    fontSize: fontSize.body,
    color: colors.text,
    fontWeight: "500",
  },
});
