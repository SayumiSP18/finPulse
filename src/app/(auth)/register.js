// src/app/(auth)/register.js

import { Link, useRouter } from "expo-router";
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
import { getFriendlyAuthError, registerUser } from "../../services/authService";
import { isValidEmail, isValidPassword } from "../../utils/validation";

export default function RegisterScreen() {
  const router = useRouter();
  const { colors, dark } = useTheme();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (name.trim().length < 2) newErrors.name = "Enter your name";
    if (!isValidEmail(email)) newErrors.email = "Enter a valid email address";
    if (!isValidPassword(password))
      newErrors.password = "Password must be at least 6 characters";
    if (confirm !== password) newErrors.confirm = "Passwords do not match";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    setFormError("");
    if (!validate()) return;

    setLoading(true);
    try {
      await registerUser(name.trim(), email.trim(), password);
      router.replace("/");
    } catch (error) {
      setFormError(getFriendlyAuthError(error));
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
        <Text style={[styles.title, { color: colors.text }]}>
          Create account
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Start tracking your finances with FinPulse.
        </Text>

        {formError ? (
          <Text
            style={[
              styles.formError,
              {
                backgroundColor: dark ? "#450A0A" : "#FEE2E2",
                color: colors.expense,
              },
            ]}
          >
            {formError}
          </Text>
        ) : null}

        <InputField
          label="Full name"
          placeholder="Your name"
          value={name}
          onChangeText={setName}
          error={errors.name}
        />
        <InputField
          label="Email"
          placeholder="you@example.com"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <InputField
          label="Password"
          placeholder="At least 6 characters"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secureTextEntry
        />
        <InputField
          label="Confirm password"
          placeholder="Repeat your password"
          value={confirm}
          onChangeText={setConfirm}
          error={errors.confirm}
          secureTextEntry
        />

        <Button title="Register" onPress={handleRegister} loading={loading} />

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textMuted }]}>
            Already have an account?{" "}
          </Text>
          <Link href="/login" style={[styles.link, { color: colors.primary }]}>
            Log in
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: "center", padding: spacing.xl },
  title: { fontSize: fontSize.heading, fontWeight: "700" },
  subtitle: {
    fontSize: fontSize.body,
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  formError: {
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    textAlign: "center",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: spacing.xl,
  },
  footerText: { fontSize: fontSize.body },
  link: { fontWeight: "600", fontSize: fontSize.body },
});
