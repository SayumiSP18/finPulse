// src/app/(tabs)/profile.js
// Shows the user's details and lets them:
//   • edit their display name and email
//   • change their password
//   • log out
// Firebase asks for the current password before changing email or password.

import { Ionicons } from "@expo/vector-icons";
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
import { fontSize, radius, shadow, spacing } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import {
  changeUserEmail,
  changeUserPassword,
  getFriendlyAuthError,
  hasPasswordLogin,
  updateUserName,
} from "../../services/authService";
import { isValidEmail, isValidPassword } from "../../utils/validation";

// A green (success) or red (error) message box
function Notice({ type, text }) {
  const { colors, dark } = useTheme();
  if (!text) return null;
  const success = type === "success";
  return (
    <Text
      style={[
        styles.notice,
        {
          color: success ? colors.income : colors.expense,
          backgroundColor: success
            ? dark
              ? "#052E16"
              : "#DCFCE7"
            : dark
              ? "#450A0A"
              : "#FEE2E2",
        },
      ]}
    >
      {text}
    </Text>
  );
}

export default function ProfileScreen() {
  const { user, logout, refreshUser } = useAuth();
  const { colors } = useTheme();
  const name = user?.displayName || "User";
  const passwordUser = hasPasswordLogin(user); // false for Google accounts

  // ----- Edit profile -----
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(name);
  const [email, setEmail] = useState(user?.email || "");
  const [emailPassword, setEmailPassword] = useState("");
  const [profileErrors, setProfileErrors] = useState({});
  const [profileNotice, setProfileNotice] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // ----- Change password -----
  const [showPassword, setShowPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordNotice, setPasswordNotice] = useState(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const emailChanged =
    email.trim().toLowerCase() !== (user?.email || "").toLowerCase();

  const startEditing = () => {
    setDisplayName(name);
    setEmail(user?.email || "");
    setEmailPassword("");
    setProfileErrors({});
    setProfileNotice(null);
    setEditing(true);
  };

  const saveProfile = async () => {
    setProfileNotice(null);
    const errors = {};
    if (!displayName.trim()) errors.displayName = "Enter your name";
    if (emailChanged && !isValidEmail(email))
      errors.email = "Enter a valid email address";
    if (emailChanged && !emailPassword)
      errors.emailPassword = "Enter your current password to change email";
    setProfileErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSavingProfile(true);
    try {
      if (displayName.trim() !== name) await updateUserName(displayName.trim());
      if (emailChanged) await changeUserEmail(email.trim(), emailPassword);
      await refreshUser();

      setEditing(false);
      setEmailPassword("");
      setProfileNotice({
        type: "success",
        text: emailChanged
          ? `Profile saved. We sent a link to ${email.trim()} — your email changes after you click it.`
          : "Profile saved.",
      });
    } catch (e) {
      setProfileNotice({ type: "error", text: getFriendlyAuthError(e) });
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async () => {
    setPasswordNotice(null);
    const errors = {};
    if (!currentPassword) errors.current = "Enter your current password";
    if (!isValidPassword(newPassword))
      errors.new = "Password must be at least 6 characters";
    else if (newPassword === currentPassword)
      errors.new = "Choose a different password";
    if (confirmPassword !== newPassword)
      errors.confirm = "Passwords do not match";
    setPasswordErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSavingPassword(true);
    try {
      await changeUserPassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setPasswordNotice({ type: "success", text: "Password changed." });
    } catch (e) {
      setPasswordNotice({ type: "error", text: getFriendlyAuthError(e) });
    } finally {
      setSavingPassword(false);
    }
  };

  const cardStyle = [styles.card, { backgroundColor: colors.card }];

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* ---------- Header ---------- */}
        <View style={[cardStyle, styles.header]}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={[styles.avatarText, { color: colors.white }]}>
              {name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={[styles.name, { color: colors.text }]}>{name}</Text>
          <Text style={[styles.email, { color: colors.textMuted }]}>
            {user?.email}
          </Text>
          <View
            style={[styles.badge, { backgroundColor: colors.primaryLight }]}
          >
            <Ionicons
              name={passwordUser ? "mail-outline" : "logo-google"}
              size={12}
              color={colors.primary}
            />
            <Text style={[styles.badgeText, { color: colors.primary }]}>
              {passwordUser ? "Email & password" : "Google account"}
            </Text>
          </View>
        </View>

        {/* ---------- Edit profile ---------- */}
        <View style={cardStyle}>
          <View style={styles.cardTitleRow}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Profile details
            </Text>
            {!editing ? (
              <Text
                style={[styles.editLink, { color: colors.primary }]}
                onPress={startEditing}
              >
                Edit profile
              </Text>
            ) : null}
          </View>

          <Notice {...(profileNotice || {})} />

          {editing ? (
            <>
              <InputField
                label="Display name"
                placeholder="Your name"
                value={displayName}
                onChangeText={setDisplayName}
                error={profileErrors.displayName}
              />
              {passwordUser ? (
                <>
                  <InputField
                    label="Email"
                    placeholder="you@example.com"
                    value={email}
                    onChangeText={setEmail}
                    error={profileErrors.email}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                  {emailChanged ? (
                    <InputField
                      label="Current password"
                      placeholder="Needed to change your email"
                      value={emailPassword}
                      onChangeText={setEmailPassword}
                      error={profileErrors.emailPassword}
                      secureTextEntry
                    />
                  ) : null}
                </>
              ) : (
                <Text style={[styles.hint, { color: colors.textMuted }]}>
                  Your email is managed by your Google account.
                </Text>
              )}
              <Button
                title="Save changes"
                onPress={saveProfile}
                loading={savingProfile}
              />
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setEditing(false)}
                disabled={savingProfile}
                style={styles.gap}
              />
            </>
          ) : (
            <>
              <DetailRow
                icon="person-outline"
                label="Display name"
                value={name}
              />
              <DetailRow
                icon="mail-outline"
                label="Email"
                value={user?.email || ""}
              />
            </>
          )}
        </View>

        {/* ---------- Change password (email users only) ---------- */}
        {passwordUser ? (
          <View style={cardStyle}>
            <View style={styles.cardTitleRow}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                Password
              </Text>
              {!showPassword ? (
                <Text
                  style={[styles.editLink, { color: colors.primary }]}
                  onPress={() => {
                    setPasswordNotice(null);
                    setPasswordErrors({});
                    setShowPassword(true);
                  }}
                >
                  Change password
                </Text>
              ) : null}
            </View>

            <Notice {...(passwordNotice || {})} />

            {showPassword ? (
              <>
                <InputField
                  label="Current password"
                  placeholder="Your current password"
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  error={passwordErrors.current}
                  secureTextEntry
                />
                <InputField
                  label="New password"
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  error={passwordErrors.new}
                  secureTextEntry
                />
                <InputField
                  label="Confirm new password"
                  placeholder="Type it again"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  error={passwordErrors.confirm}
                  secureTextEntry
                />
                <Button
                  title="Update password"
                  onPress={savePassword}
                  loading={savingPassword}
                />
                <Button
                  title="Cancel"
                  variant="outline"
                  onPress={() => setShowPassword(false)}
                  disabled={savingPassword}
                  style={styles.gap}
                />
              </>
            ) : (
              <Text style={[styles.hint, { color: colors.textMuted }]}>
                ••••••••
              </Text>
            )}
          </View>
        ) : null}

        <Button title="Log Out" onPress={logout} variant="outline" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// One "label: value" line in the details card
function DetailRow({ icon, label, value }) {
  const { colors } = useTheme();
  return (
    <View style={styles.detailRow}>
      <Ionicons name={icon} size={18} color={colors.textMuted} />
      <View style={styles.detailTexts}>
        <Text style={[styles.detailLabel, { color: colors.textMuted }]}>
          {label}
        </Text>
        <Text style={[styles.detailValue, { color: colors.text }]}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: spacing.lg, paddingBottom: spacing.xxl },
  card: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadow,
  },
  header: { alignItems: "center", paddingVertical: spacing.xl },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  avatarText: { fontSize: 32, fontWeight: "700" },
  name: { fontSize: fontSize.title, fontWeight: "700" },
  email: { fontSize: fontSize.body, marginTop: spacing.xs },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.md,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
  },
  badgeText: {
    marginLeft: spacing.xs,
    fontSize: fontSize.small,
    fontWeight: "600",
  },
  cardTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  cardTitle: { fontSize: fontSize.subtitle, fontWeight: "700" },
  editLink: { fontSize: fontSize.body, fontWeight: "600" },
  notice: {
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    fontSize: fontSize.body,
    textAlign: "center",
  },
  hint: { fontSize: fontSize.body, marginBottom: spacing.md },
  gap: { marginTop: spacing.sm },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
  detailTexts: { marginLeft: spacing.md, flex: 1 },
  detailLabel: { fontSize: fontSize.small },
  detailValue: { fontSize: fontSize.body, fontWeight: "600", marginTop: 2 },
});
