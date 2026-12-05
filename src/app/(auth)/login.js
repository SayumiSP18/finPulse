// src/app/(auth)/login.js

import { Ionicons } from "@expo/vector-icons";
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
import { colors, fontSize, radius, spacing } from "../../constants/theme";
import { getFriendlyAuthError, loginUser } from "../../services/authService";
import { isValidEmail } from "../../utils/validation";

export default function LoginScreen() {
  const router = useRouter();

  // State = data the screen remembers and re-draws when it changes
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  // Check the form BEFORE calling Firebase
  const validate = () => {
    const newErrors = {};
    if (!isValidEmail(email)) newErrors.email = "Enter a valid email address";
    if (password.length === 0) newErrors.password = "Enter your password";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    setFormError("");
    if (!validate()) return;

    setLoading(true);
    try {
      await loginUser(email.trim(), password);
      router.replace("/home"); // go to the app (replace = cannot go "back" to login)
    } catch (error) {
      setFormError(getFriendlyAuthError(error));
    } finally {
      setLoading(false); // always stop the spinner
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.logo}>
            <Ionicons name="wallet" size={36} color={colors.white} />
          </View>
          <Text style={styles.appName}>FinPulse</Text>
          <Text style={styles.subtitle}>Track your money, simply.</Text>
        </View>

        {formError ? <Text style={styles.formError}>{formError}</Text> : null}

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
          placeholder="Your password"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secureTextEntry
        />

        <Button title="Log In" onPress={handleLogin} loading={loading} />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <Link href="/register" style={styles.link}>
            Register
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, justifyContent: "center", padding: spacing.xl },
  header: { alignItems: "center", marginBottom: spacing.xxl },
  logo: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  appName: {
    fontSize: fontSize.heading,
    fontWeight: "700",
    color: colors.text,
  },
  subtitle: {
    fontSize: fontSize.body,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  formError: {
    backgroundColor: "#FEE2E2",
    color: colors.expense,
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
  footerText: { color: colors.textMuted, fontSize: fontSize.body },
  link: { color: colors.primary, fontWeight: "600", fontSize: fontSize.body },
});
