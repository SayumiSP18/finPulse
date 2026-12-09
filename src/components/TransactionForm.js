// src/components/TransactionForm.js
// Used by BOTH the Add screen and the Edit screen.
//   initial  = existing transaction (Edit) or null (Add)
//   onSubmit = function called with the valid form data
//   children = extra content shown under the button (the Delete section on Edit)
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
import { expenseCategories, incomeCategories } from "../constants/categories";
import { colors, fontSize, radius, spacing } from "../constants/theme";
import {
  daysAgoString,
  isValidDateString,
  todayString,
} from "../utils/formatters";
import { parseAmount } from "../utils/validation";
import Button from "./Button";
import CategoryChip from "./CategoryChip";
import InputField from "./InputField";

export default function TransactionForm({
  initial,
  onSubmit,
  submitLabel,
  loading,
  errorMessage,
  children,
}) {
  const [type, setType] = useState(initial?.type || "expense");
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [category, setCategory] = useState(initial?.category || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [date, setDate] = useState(initial?.date || todayString());
  const [errors, setErrors] = useState({});

  const categories = type === "income" ? incomeCategories : expenseCategories;

  // Income and expense have different categories, so reset the choice when switching
  const changeType = (newType) => {
    setType(newType);
    setCategory("");
  };

  const validate = () => {
    const newErrors = {};
    const number = parseAmount(amount);
    if (!amount || !isFinite(number) || number <= 0)
      newErrors.amount = "Enter an amount greater than 0";
    if (!category) newErrors.category = "Choose a category";
    if (!isValidDateString(date))
      newErrors.date = "Use the format YYYY-MM-DD (e.g. 2026-12-06)";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({
      type,
      amount: parseAmount(amount),
      category,
      description: description.trim(),
      date,
    });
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
        {/* Income / Expense switch */}
        <View style={styles.toggle}>
          <TouchableOpacity
            style={[
              styles.toggleBtn,
              type === "expense" && { backgroundColor: colors.expense },
            ]}
            onPress={() => changeType("expense")}
          >
            <Text
              style={[
                styles.toggleText,
                type === "expense" && styles.toggleTextActive,
              ]}
            >
              Expense
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleBtn,
              type === "income" && { backgroundColor: colors.income },
            ]}
            onPress={() => changeType("income")}
          >
            <Text
              style={[
                styles.toggleText,
                type === "income" && styles.toggleTextActive,
              ]}
            >
              Income
            </Text>
          </TouchableOpacity>
        </View>

        {errorMessage ? (
          <Text style={styles.formError}>{errorMessage}</Text>
        ) : null}

        <InputField
          label="Amount (LKR)"
          placeholder="0.00"
          value={amount}
          onChangeText={setAmount}
          error={errors.amount}
          keyboardType="decimal-pad"
        />

        <Text style={styles.label}>Category</Text>
        <View style={styles.chips}>
          {categories.map((c) => (
            <CategoryChip
              key={c.name}
              category={c}
              selected={category === c.name}
              onPress={() => setCategory(c.name)}
            />
          ))}
        </View>
        {errors.category ? (
          <Text style={styles.error}>{errors.category}</Text>
        ) : null}

        <View style={{ height: spacing.lg }} />

        <InputField
          label="Description (optional)"
          placeholder="e.g. Lunch with friends"
          value={description}
          onChangeText={setDescription}
        />

        <InputField
          label="Date"
          placeholder="YYYY-MM-DD"
          value={date}
          onChangeText={setDate}
          error={errors.date}
          autoCapitalize="none"
        />
        <View style={styles.quickDates}>
          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => setDate(todayString())}
          >
            <Text style={styles.quickText}>Today</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => setDate(daysAgoString(1))}
          >
            <Text style={styles.quickText}>Yesterday</Text>
          </TouchableOpacity>
        </View>

        <Button title={submitLabel} onPress={handleSubmit} loading={loading} />

        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.xl, paddingBottom: 60 },
  toggle: {
    flexDirection: "row",
    backgroundColor: colors.border,
    borderRadius: radius.md,
    padding: 4,
    marginBottom: spacing.xl,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.sm,
    alignItems: "center",
  },
  toggleText: {
    fontSize: fontSize.subtitle,
    fontWeight: "600",
    color: colors.textMuted,
  },
  toggleTextActive: { color: colors.white },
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
  chips: { flexDirection: "row", flexWrap: "wrap" },
  error: { color: colors.expense, fontSize: fontSize.small },
  quickDates: {
    flexDirection: "row",
    marginTop: -spacing.sm,
    marginBottom: spacing.xl,
  },
  quickBtn: {
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.pill,
    marginRight: spacing.sm,
  },
  quickText: {
    color: colors.primary,
    fontWeight: "600",
    fontSize: fontSize.small,
  },
});
