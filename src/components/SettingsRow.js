// src/components/SettingsRow.js
// One row on the Settings screen: icon, title, optional subtitle and
// either a switch (value + onValueChange) or an arrow (onPress).

import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { fontSize, spacing } from "../constants/theme";
import { useTheme } from "../context/ThemeContext";

export default function SettingsRow({
  icon,
  title,
  subtitle,
  value,
  onValueChange,
  onPress,
  expanded = false, // turns the arrow downwards when its panel is open
  last = false, // the last row in a card has no line under it
  disabled = false,
}) {
  const { colors } = useTheme();
  const hasSwitch = typeof value === "boolean";

  return (
    <TouchableOpacity
      disabled={!onPress || disabled}
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.row,
        !last && { borderBottomWidth: 1, borderBottomColor: colors.border },
      ]}
    >
      <View
        style={[styles.iconCircle, { backgroundColor: colors.primaryLight }]}
      >
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>

      <View style={styles.texts}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      {hasSwitch ? (
        <Switch
          value={value}
          onValueChange={onValueChange}
          disabled={disabled}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={colors.white}
        />
      ) : onPress ? (
        <Ionicons
          name={expanded ? "chevron-down" : "chevron-forward"}
          size={20}
          color={colors.textMuted}
        />
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.md,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  texts: { flex: 1, marginLeft: spacing.md },
  title: { fontSize: fontSize.subtitle, fontWeight: "600" },
  subtitle: { marginTop: 2, fontSize: fontSize.small },
});
