// src/components/InputField.js
// A reusable text input with a label, an error message and a show/hide password eye.

import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { fontSize, radius, spacing } from "../constants/theme";
import { useTheme } from "../context/ThemeContext";

export default function InputField({
  label,
  error,
  secureTextEntry = false,
  ...inputProps
}) {
  const { colors } = useTheme();
  const [hidden, setHidden] = useState(secureTextEntry);

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>

      <View
        style={[
          styles.box,
          { backgroundColor: colors.card, borderColor: colors.border },
          error ? { borderColor: colors.expense } : null,
        ]}
      >
        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={hidden}
          {...inputProps}
        />
        {secureTextEntry && (
          <TouchableOpacity onPress={() => setHidden(!hidden)}>
            <Ionicons
              name={hidden ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={colors.textMuted}
            />
          </TouchableOpacity>
        )}
      </View>

      {error ? (
        <Text style={[styles.error, { color: colors.expense }]}>{error}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: spacing.lg },
  label: {
    fontSize: fontSize.body,
    fontWeight: "600",
    marginBottom: spacing.sm,
  },
  box: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: fontSize.subtitle,
  },
  error: {
    fontSize: fontSize.small,
    marginTop: spacing.xs,
  },
});
