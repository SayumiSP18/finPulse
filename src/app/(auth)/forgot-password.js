// src/app/(auth)/forgot-password.js
// Sends a password-reset link to the user's email (Firebase does the emailing).

import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import Button from "../../components/Button";
import InputField from "../../components/InputField";
import { fontSize, radius, spacing } from "../../constants/theme";
import { useTheme } from "../../context/ThemeContext";
import {
    getFriendlyAuthError,
    sendResetEmail,
} from "../../services/authService";
import { isValidEmail } from "../../utils/validation";

export default function ForgotPasswordScreen() {
  const { colors, dark } = useTheme();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError("");
    setFormError("");
    if (!isValidEmail(email)) {
      setError("Enter a valid email address");
      return;
    }

    setLoading(true);
    try {
      await sendResetEmail(email.trim());
      setSent(true);
    } catch (e) {
      setFormError(getFriendlyAuthError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.icon, { backgroundColor: colors.primaryLight }]}>
          <Ionicons name="key-outline" size={32} color={colors.primary} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>
          Reset password
        </Text>
        <Text style={[styles.text, { color: colors.textMuted }]}>
          Enter your account email and we will send you a link to choose a new
          password.
        </Text>

        {sent ? (
          // Success message (shown on the screen so it also works on web)
          <View
            style={[
              styles.notice,
              { backgroundColor: dark ? "#052E16" : "#DCFCE7" },
            ]}
          >
            <Text style={[styles.noticeText, { color: colors.income }]}>
              If an account exists for {email.trim()}, a reset link is on its
              way. Check your inbox and spam folder.
            </Text>
          </View>
        ) : null}

        {formError ? (
          <View
            style={[
              styles.notice,
              { backgroundColor: dark ? "#450A0A" : "#FEE2E2" },
            ]}
          >
            <Text style={[styles.noticeText, { color: colors.expense }]}>
              {formError}
            </Text>
          </View>
        ) : null}

        <InputField
          label="Email"
          placeholder="you@example.com"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setSent(false);
          }}
          error={error}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Button
          title={sent ? "Send again" : "Send reset link"}
          onPress={submit}
          loading={loading}
        />

        <Link href="/login" style={[styles.link, { color: colors.primary }]}>
          ← Back to login
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: "center", padding: spacing.xl },
  icon: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  title: { fontSize: fontSize.heading, fontWeight: "700" },
  text: {
    fontSize: fontSize.body,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
    lineHeight: 20,
  },
  notice: {
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
  },
  noticeText: { fontSize: fontSize.body, textAlign: "center" },
  link: {
    textAlign: "center",
    marginTop: spacing.xl,
    fontWeight: "600",
    fontSize: fontSize.body,
  },
});
