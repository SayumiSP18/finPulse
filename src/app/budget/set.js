// src/app/budget/set.js
// Adding a budget:  /budget/set?month=2026-12
// Editing a budget: /budget/set?month=2026-12&category=Food
// Saving the same month + category again simply replaces the amount.

import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Button from "../../components/Button";
import CategoryChip from "../../components/CategoryChip";
import InputField from "../../components/InputField";
import { expenseCategories } from "../../constants/categories";
import { fontSize, radius, spacing } from "../../constants/theme";
import { useBudgets } from "../../context/BudgetContext";
import { useTheme } from "../../context/ThemeContext";
import { monthLabel } from "../../utils/calculations";
import { parseAmount } from "../../utils/validation";

export default function SetBudgetScreen() {
  const { month, category } = useLocalSearchParams();
  const router = useRouter();
  const { colors, dark } = useTheme();
  const { budgets, saveBudget, deleteBudget } = useBudgets();

  const activeMonth = month || "";
  const isEditing = Boolean(category);
  const startName = category
    ? category === "overall"
      ? "Overall"
      : category
    : "Overall";

  const options = useMemo(
    () => [
      { name: "Overall", icon: "wallet-outline", color: colors.primary },
      ...expenseCategories,
    ],
    [colors.primary],
  );

  const [selected, setSelected] = useState(startName);
  const categoryKey = selected === "Overall" ? "overall" : selected;

  const existing = budgets.find(
    (b) => b.month === activeMonth && b.category === (category || ""),
  );
  const [amount, setAmount] = useState(existing ? String(existing.amount) : "");
  const [amountError, setAmountError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const handleSave = async () => {
    setError("");
    const number = parseAmount(amount);
    if (!amount || !isFinite(number) || number <= 0) {
      setAmountError("Enter an amount greater than 0");
      return;
    }
    setAmountError("");
    setLoading(true);
    try {
      await saveBudget(activeMonth, categoryKey, number);
      router.back();
    } catch {
      setError("Could not save the budget. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!existing) return;
    setLoading(true);
    try {
      await deleteBudget(existing.id);
      router.back();
    } catch {
      setError("Could not delete the budget. Please try again.");
      setConfirming(false);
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
        <Text style={[styles.month, { color: colors.text }]}>
          {monthLabel(activeMonth)}
        </Text>

        {error ? (
          <Text
            style={[
              styles.formError,
              {
                backgroundColor: dark ? "#450A0A" : "#FEE2E2",
                color: colors.expense,
              },
            ]}
          >
            {error}
          </Text>
        ) : null}

        <Text style={[styles.label, { color: colors.text }]}>Budget for</Text>
        {isEditing ? (
          <Text style={[styles.fixedCategory, { color: colors.primary }]}>
            {selected === "Overall" ? "Overall monthly budget" : selected}
          </Text>
        ) : (
          <View style={styles.chips}>
            {options.map((c) => (
              <CategoryChip
                key={c.name}
                category={c}
                selected={selected === c.name}
                onPress={() => setSelected(c.name)}
              />
            ))}
          </View>
        )}

        <View style={{ height: spacing.lg }} />

        <InputField
          label="Budget amount (LKR)"
          placeholder="e.g. 20000"
          value={amount}
          onChangeText={setAmount}
          error={amountError}
          keyboardType="decimal-pad"
        />

        <Button
          title={isEditing ? "Update Budget" : "Save Budget"}
          onPress={handleSave}
          loading={loading}
        />

        {isEditing && existing && (
          <>
            {!confirming ? (
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => setConfirming(true)}
              >
                <Text style={[styles.deleteText, { color: colors.expense }]}>
                  Delete Budget
                </Text>
              </TouchableOpacity>
            ) : (
              <View
                style={[
                  styles.confirmBox,
                  { backgroundColor: dark ? "#450A0A" : "#FEE2E2" },
                ]}
              >
                <Text style={[styles.confirmText, { color: colors.text }]}>
                  Delete this budget?
                </Text>
                <View style={styles.confirmRow}>
                  <TouchableOpacity
                    style={[
                      styles.confirmBtn,
                      styles.cancel,
                      { backgroundColor: colors.card },
                    ]}
                    onPress={() => setConfirming(false)}
                  >
                    <Text style={[styles.cancelText, { color: colors.text }]}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.confirmBtn,
                      styles.confirmDelete,
                      { backgroundColor: colors.expense },
                    ]}
                    onPress={handleDelete}
                    disabled={loading}
                  >
                    <Text
                      style={[
                        styles.confirmDeleteText,
                        { color: colors.white },
                      ]}
                    >
                      Yes, delete
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: spacing.xl, paddingBottom: 60 },
  month: {
    fontSize: fontSize.title,
    fontWeight: "700",
    marginBottom: spacing.lg,
  },
  formError: {
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    textAlign: "center",
  },
  label: {
    fontSize: fontSize.body,
    fontWeight: "600",
    marginBottom: spacing.sm,
  },
  fixedCategory: {
    fontSize: fontSize.subtitle,
    fontWeight: "700",
  },
  chips: { flexDirection: "row", flexWrap: "wrap" },
  deleteBtn: {
    marginTop: spacing.lg,
    alignItems: "center",
    padding: spacing.md,
  },
  deleteText: {
    fontSize: fontSize.subtitle,
    fontWeight: "600",
  },
  confirmBox: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.md,
  },
  confirmText: {
    textAlign: "center",
    marginBottom: spacing.md,
  },
  confirmRow: { flexDirection: "row" },
  confirmBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radius.md,
    alignItems: "center",
  },
  cancel: { marginRight: spacing.sm },
  cancelText: { fontWeight: "600" },
  confirmDelete: { marginLeft: spacing.sm },
  confirmDeleteText: { fontWeight: "600" },
});
