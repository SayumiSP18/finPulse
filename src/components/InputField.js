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
import { colors, fontSize, radius, spacing } from "../constants/theme";

export default function InputField({
  label,
  error,
  secureTextEntry = false,
  ...inputProps
}) {
  const [hidden, setHidden] = useState(secureTextEntry);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>

      <View style={[styles.box, error && styles.boxError]}>
        <TextInput
          style={styles.input}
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

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: spacing.lg },
  label: {
    fontSize: fontSize.body,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  box: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  boxError: { borderColor: colors.expense },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: fontSize.subtitle,
    color: colors.text,
  },
  error: {
    color: colors.expense,
    fontSize: fontSize.small,
    marginTop: spacing.xs,
  },
});
