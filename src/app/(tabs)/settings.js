// src/app/(tabs)/settings.js
// Settings: daily reminders, dark theme, privacy, support and about.
// Info is shown in small panels on the screen (Alert pop-ups do not work on web).

import Constants from "expo-constants";
import { useEffect, useState } from "react";
import {
    Linking,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import SettingsRow from "../../components/SettingsRow";
import { fontSize, radius, shadow, spacing } from "../../constants/theme";
import { useTheme } from "../../context/ThemeContext";
import {
    clearDailyReminder,
    isReminderOn,
    setDailyReminder,
} from "../../services/notificationService";

// 👉 Change this to the email you want users to contact
const SUPPORT_EMAIL = "your-email@example.com";
const APP_VERSION = Constants.expoConfig?.version || "1.0.0";

export default function SettingsScreen() {
  const { dark, setDark, colors } = useTheme();
  const [reminders, setReminders] = useState(false);
  const [savingReminder, setSavingReminder] = useState(false);
  const [reminderMessage, setReminderMessage] = useState("");
  const [openPanel, setOpenPanel] = useState(""); // 'privacy' | 'support' | 'about' | ''

  // Show the switch in the right position when the screen opens
  useEffect(() => {
    isReminderOn()
      .then(setReminders)
      .catch(() => {});
  }, []);

  const toggleReminders = async (on) => {
    setReminderMessage("");
    setSavingReminder(true);
    try {
      if (on) await setDailyReminder();
      else await clearDailyReminder();
      setReminders(on);
      setReminderMessage(
        on ? "Reminder set for 8:00 PM every day." : "Reminder turned off.",
      );
    } catch (e) {
      setReminderMessage(e.message);
    } finally {
      setSavingReminder(false);
    }
  };

  const togglePanel = (name) =>
    setOpenPanel((current) => (current === name ? "" : name));

  const contactSupport = () =>
    Linking.openURL(
      `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("FinPulse support")}`,
    ).catch(() => {});

  const cardStyle = [styles.card, { backgroundColor: colors.card }];
  const panelText = [styles.panelText, { color: colors.textMuted }];

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
    >
      {/* ---------- Preferences ---------- */}
      <Text style={[styles.section, { color: colors.textMuted }]}>
        PREFERENCES
      </Text>
      <View style={cardStyle}>
        <SettingsRow
          icon="notifications-outline"
          title="Daily reminders"
          subtitle={
            Platform.OS === "web"
              ? "Available in the mobile app"
              : "Every day at 8:00 PM"
          }
          value={reminders}
          onValueChange={toggleReminders}
          disabled={savingReminder || Platform.OS === "web"}
        />
        {reminderMessage ? (
          <Text style={[styles.message, { color: colors.textMuted }]}>
            {reminderMessage}
          </Text>
        ) : null}
        <SettingsRow
          icon="moon-outline"
          title="Dark theme"
          subtitle={dark ? "On" : "Off"}
          value={dark}
          onValueChange={setDark}
          last
        />
      </View>

      {/* ---------- Privacy & help ---------- */}
      <Text style={[styles.section, { color: colors.textMuted }]}>
        PRIVACY & HELP
      </Text>
      <View style={cardStyle}>
        <SettingsRow
          icon="shield-checkmark-outline"
          title="Privacy settings"
          subtitle="How your data is stored"
          onPress={() => togglePanel("privacy")}
          expanded={openPanel === "privacy"}
        />
        {openPanel === "privacy" ? (
          <View style={styles.panel}>
            <Text style={panelText}>
              • Your transactions and budgets are saved in your own Firebase
              account.{"\n"}• Every record is linked to your user ID, so only
              you can see your data.{"\n"}• Your password is handled by Firebase
              Authentication and is never stored by FinPulse.{"\n"}• Theme and
              reminder choices are saved only on this device.
            </Text>
          </View>
        ) : null}

        <SettingsRow
          icon="help-circle-outline"
          title="Support"
          subtitle="Get help or report a problem"
          onPress={() => togglePanel("support")}
          expanded={openPanel === "support"}
        />
        {openPanel === "support" ? (
          <View style={styles.panel}>
            <Text style={panelText}>
              Having trouble? Email us at {SUPPORT_EMAIL} and describe what
              happened.
            </Text>
            <Text
              style={[styles.panelLink, { color: colors.primary }]}
              onPress={contactSupport}
            >
              Send an email →
            </Text>
          </View>
        ) : null}

        <SettingsRow
          icon="information-circle-outline"
          title="About"
          subtitle={`FinPulse ${APP_VERSION}`}
          onPress={() => togglePanel("about")}
          expanded={openPanel === "about"}
          last
        />
        {openPanel === "about" ? (
          <View style={styles.panel}>
            <Text style={panelText}>
              FinPulse is an expense and budget tracker built with React Native
              (Expo) and Firebase.{"\n"}Version {APP_VERSION}
            </Text>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, paddingBottom: spacing.xxl },
  section: {
    fontSize: fontSize.small,
    fontWeight: "700",
    letterSpacing: 0.5,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  card: {
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    ...shadow,
  },
  message: {
    fontSize: fontSize.small,
    marginLeft: 48,
    marginBottom: spacing.sm,
  },
  panel: { paddingLeft: 48, paddingBottom: spacing.md },
  panelText: { fontSize: fontSize.body, lineHeight: 21 },
  panelLink: {
    marginTop: spacing.sm,
    fontSize: fontSize.body,
    fontWeight: "600",
  },
});
