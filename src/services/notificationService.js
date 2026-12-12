// src/services/notificationService.js
// Daily reminder ("log today's transactions") using local notifications.
// Local notifications run on the phone itself, so no server is needed.

import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

const REMINDER_KEY = "finpulse:dailyReminder";
export const REMINDER_HOUR = 20; // 8:00 PM
export const REMINDER_MINUTE = 0;

// Show the notification even when the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// Ask the user for permission (Android 13+ and iOS need this)
async function askPermission() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

// TURN ON: one notification every day at the chosen time
export async function setDailyReminder(
  hour = REMINDER_HOUR,
  minute = REMINDER_MINUTE,
) {
  if (Platform.OS === "web") {
    throw new Error("Daily reminders work on the mobile app, not on web.");
  }

  const allowed = await askPermission();
  if (!allowed) {
    throw new Error(
      "Notifications are blocked. Allow them for FinPulse in your phone settings.",
    );
  }

  // Android shows notifications through a "channel"
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("reminders", {
      name: "Daily reminders",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  await Notifications.cancelAllScheduledNotificationsAsync(); // no duplicates
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "FinPulse reminder",
      body: "Don't forget to log today's income and expenses!",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: "reminders",
    },
  });
  await AsyncStorage.setItem(REMINDER_KEY, "true");
}

// TURN OFF
export async function clearDailyReminder() {
  if (Platform.OS !== "web") {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }
  await AsyncStorage.setItem(REMINDER_KEY, "false");
}

// Is the reminder switched on? (used to show the switch correctly)
export async function isReminderOn() {
  return (await AsyncStorage.getItem(REMINDER_KEY)) === "true";
}
