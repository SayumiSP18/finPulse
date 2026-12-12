// src/app/(auth)/login.js
// Login with email + password, "Forgot password?" and "Continue with Google".

import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Button from "../../components/Button";
import InputField from "../../components/InputField";
import { fontSize, radius, spacing } from "../../constants/theme";
import { useTheme } from "../../context/ThemeContext";
import { getFriendlyAuthError, loginUser } from "../../services/authService";
import { signInWithGoogle } from "../../services/googleSignIn";
import { isValidEmail } from "../../utils/validation";

export default function LoginScreen() {
  const router = useRouter();
  const { colors, dark } = useTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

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
      router.replace("/");
    } catch (error) {
      setFormError(getFriendlyAuthError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setFormError("");
    setGoogleLoading(true);
    try {
      const user = await signInWithGoogle();
      if (user) router.replace("/"); // null = user closed the Google window
    } catch (error) {
      // Firebase errors have a code; our own errors (e.g. Expo Go) just have a message
      setFormError(error?.code ? getFriendlyAuthError(error) : error.message);
    } finally {
      setGoogleLoading(false);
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
        <View style={styles.header}>
          <View style={[styles.logo, { backgroundColor: colors.primary }]}>
            <Ionicons name="wallet" size={36} color={colors.white} />
          </View>
          <Text style={[styles.appName, { color: colors.text }]}>FinPulse</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Track your money, simply.
          </Text>
        </View>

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

        <Link
          href="/forgot-password"
          style={[styles.link, styles.forgot, { color: colors.primary }]}
        >
          Forgot password?
        </Link>

        <Button
          title="Log In"
          onPress={handleLogin}
          loading={loading}
          disabled={googleLoading}
        />

        {/* ---- or ---- */}
        <View style={styles.dividerRow}>
          <View style={[styles.line, { backgroundColor: colors.border }]} />
          <Text style={[styles.or, { color: colors.textMuted }]}>or</Text>
          <View style={[styles.line, { backgroundColor: colors.border }]} />
        </View>

        <TouchableOpacity
          style={[
            styles.googleBtn,
            { backgroundColor: colors.card, borderColor: colors.border },
            (googleLoading || loading) && styles.disabled,
          ]}
          onPress={handleGoogle}
          disabled={googleLoading || loading}
          activeOpacity={0.8}
        >
          {googleLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <>
              <Ionicons name="logo-google" size={20} color="#DB4437" />
              <Text style={[styles.googleText, { color: colors.text }]}>
                Continue with Google
              </Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textMuted }]}>
            Don't have an account?{" "}
          </Text>
          <Link
            href="/register"
            style={[styles.link, { color: colors.primary }]}
          >
            Register
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: "center", padding: spacing.xl },
  header: { alignItems: "center", marginBottom: spacing.xxl },
  logo: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  appName: {
    fontSize: fontSize.heading,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: fontSize.body,
    marginTop: spacing.xs,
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
  forgot: {
    alignSelf: "flex-end",
    marginTop: -spacing.sm,
    marginBottom: spacing.lg,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: spacing.lg,
  },
  line: { flex: 1, height: 1 },
  or: { marginHorizontal: spacing.md, fontSize: fontSize.body },
  googleBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  googleText: {
    marginLeft: spacing.sm,
    fontSize: fontSize.subtitle,
    fontWeight: "600",
  },
  disabled: { opacity: 0.6 },
});
