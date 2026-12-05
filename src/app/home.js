// src/app/home.js  (TEMPORARY: replaced by the tab navigation in Phase 8)

import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import Button from "../components/Button";
import { colors, fontSize, spacing } from "../constants/theme";
import { logoutUser } from "../services/authService";
import { auth } from "../services/firebase";

export default function HomeScreen() {
  const router = useRouter();
  const user = auth.currentUser;

  const handleLogout = async () => {
    await logoutUser();
    router.replace("/login");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Welcome, {user?.displayName || "friend"} 👋
      </Text>
      <Text style={styles.email}>{user?.email}</Text>
      <Button
        title="Log Out"
        onPress={handleLogout}
        variant="outline"
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
    padding: spacing.xl,
  },
  title: { fontSize: fontSize.title, fontWeight: "700", color: colors.text },
  email: {
    color: colors.textMuted,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  button: { alignSelf: "stretch" },
});
