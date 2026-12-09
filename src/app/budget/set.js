// src/app/budget/set.js
// Adding a budget:  /budget/set?month=2026-12
// Editing a budget: /budget/set?month=2026-12&category=Food
// Saving the same month + category again simply replaces the amount.

import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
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
import { colors, fontSize, radius, spacing } from "../../constants/theme";
import { useBudgets } from "../../context/BudgetContext";
import { monthLabel } from "../../utils/calculations";
import { parseAmount } from "../../utils/validation";

// "Overall" = the whole month's budget. It is saved with the category 'overall'.
const overallOption = {
  name: "Overall",
  icon: "wallet-outline",
  color: colors.primary,
};
const options = [overallOption, ...expenseCategories];

export default function SetBudgetScreen() {
  const { month, category } = useLocalSearchParams();
  const router = useRouter();
  const { budgets, saveBudget, deleteBudget } = useBudgets();

  const isEditing = Boolean(category);
  const startName = category
    ? category === "overall"
      ? "Overall"
      : category
    : "Overall";

  const [selected, setSelected] = useState(startName);
  const categoryKey = selected === "Overall" ? "overall" : selected;

  const existing = budgets.find(
    (b) => b.month === month && b.category === (category || ""),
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
      await saveBudget(month, categoryKey, number);
      router.back();
    } catch (e) {
      setError("Could not save the budget. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await deleteBudget(existing.id);
      router.back();
    } catch (e) {
      setError("Could not delete the budget. Please try again.");
      setConfirming(false);
    } finally {
      setLoading(false);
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
        <Text style={styles.month}>{monthLabel(month)}</Text>

        {error ? <Text style={styles.formError}>{error}</Text> : null}

        <Text style={styles.label}>Budget for</Text>
        {isEditing ? (
          <Text style={styles.fixedCategory}>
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
                <Text style={styles.deleteText}>Delete Budget</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.confirmBox}>
                <Text style={styles.confirmText}>Delete this budget?</Text>
                <View style={styles.confirmRow}>
                  <TouchableOpacity
                    style={[styles.confirmBtn, styles.cancel]}
                    onPress={() => setConfirming(false)}
                  >
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.confirmBtn, styles.confirmDelete]}
                    onPress={handleDelete}
                    disabled={loading}
                  >
                    <Text style={styles.confirmDeleteText}>Yes, delete</Text>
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
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.xl, paddingBottom: 60 },
  month: {
    fontSize: fontSize.title,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.lg,
  },
  formError: {
    backgroundColor: "#FEE2E2",
    color: colors.expense,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    textAlign: "center",
  },
  label: {
    fontSize: fontSize.body,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  fixedCategory: {
    fontSize: fontSize.subtitle,
    color: colors.primary,
    fontWeight: "700",
  },
  chips: { flexDirection: "row", flexWrap: "wrap" },
  deleteBtn: {
    marginTop: spacing.lg,
    alignItems: "center",
    padding: spacing.md,
  },
  deleteText: {
    color: colors.expense,
    fontSize: fontSize.subtitle,
    fontWeight: "600",
  },
  confirmBox: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    backgroundColor: "#FEE2E2",
    borderRadius: radius.md,
  },
  confirmText: {
    color: colors.text,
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
  cancel: { backgroundColor: colors.white, marginRight: spacing.sm },
  cancelText: { color: colors.text, fontWeight: "600" },
  confirmDelete: { backgroundColor: colors.expense, marginLeft: spacing.sm },
  confirmDeleteText: { color: colors.white, fontWeight: "600" },
});
