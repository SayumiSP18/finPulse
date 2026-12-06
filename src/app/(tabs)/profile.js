// src/app/(tabs)/profile.js
// Shows the user's details and lets them log out.

import { StyleSheet, Text, View } from "react-native";
import Button from "../../components/Button";
import {
    colors,
    fontSize,
    radius,
    shadow,
    spacing,
} from "../../constants/theme";
import { logoutUser } from "../../services/authService";
import { auth } from "../../services/firebase";

export default function ProfileScreen() {
  const user = auth.currentUser;
  const name = user?.displayName || "User";

  const handleLogout = async () => {
    await logoutUser();
    // No navigation code needed: the root layout notices the logout and redirects to login.
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <Button title="Log Out" onPress={handleLogout} variant="outline" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.xl,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    alignItems: "center",
    padding: spacing.xxl,
    marginBottom: spacing.xl,
    ...shadow,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  avatarText: { color: colors.white, fontSize: 32, fontWeight: "700" },
  name: { fontSize: fontSize.title, fontWeight: "700", color: colors.text },
  email: {
    fontSize: fontSize.body,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
});
