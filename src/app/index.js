// src/app/index.js  (TEMPORARY test screen: we replace it in Phase 7/8)

import { useState } from "react";
import { Button, ScrollView, StyleSheet, Text, View } from "react-native";
import {
    getFriendlyAuthError,
    loginUser,
    logoutUser,
    registerUser,
} from "../services/authService";
import { auth } from "../services/firebase";
import {
    addTransaction,
    subscribeToTransactions,
} from "../services/transactionService";

export default function TestScreen() {
  const [log, setLog] = useState([]);
  const say = (msg) => setLog((old) => [...old, msg]);

  const testLogin = async () => {
    try {
      await registerUser("Test User", "test@finpulse.com", "123456");
      say("✅ Registered and logged in");
    } catch (e) {
      if (e.code === "auth/email-already-in-use") {
        try {
          await loginUser("test@finpulse.com", "123456");
          say("✅ Logged in (account already existed)");
        } catch (err) {
          say("❌ " + getFriendlyAuthError(err));
        }
      } else {
        say("❌ " + getFriendlyAuthError(e));
      }
    }
  };

  const testAdd = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return say("❌ Log in first");
      const today = new Date().toISOString().slice(0, 10);
      await addTransaction(user.uid, {
        type: "expense",
        amount: 1500,
        category: "Food",
        description: "Test lunch",
        date: today,
      });
      say("✅ Transaction added");
    } catch (e) {
      say("❌ " + e.message);
    }
  };

  const testRead = () => {
    const user = auth.currentUser;
    if (!user) return say("❌ Log in first");
    const stop = subscribeToTransactions(
      user.uid,
      (list) => {
        say(`✅ Found ${list.length} transaction(s)`);
        stop(); // read once, then stop listening
      },
      (err) => say("❌ " + err.message),
    );
  };

  const testLogout = async () => {
    await logoutUser();
    say("✅ Logged out");
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>FinPulse: Firebase test</Text>
      <Button title="1. Register / Login test user" onPress={testLogin} />
      <View style={styles.gap} />
      <Button title="2. Add test transaction" onPress={testAdd} />
      <View style={styles.gap} />
      <Button title="3. Read transactions" onPress={testRead} />
      <View style={styles.gap} />
      <Button title="4. Logout" onPress={testLogout} />
      <View style={styles.gap} />
      {log.map((line, i) => (
        <Text key={i} style={styles.log}>
          {line}
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, paddingTop: 60 },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 16 },
  gap: { height: 10 },
  log: { fontSize: 14, marginTop: 4 },
});
