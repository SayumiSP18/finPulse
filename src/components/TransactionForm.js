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
import { fontSize, radius, spacing } from "../constants/theme";
import { useTheme } from "../context/ThemeContext";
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
  loading = false,
  errorMessage,
  children,
}) {
  const { colors, dark } = useTheme();
  const [type, setType] = useState(
    initial?.type === "income" ? "income" : "expense",
  );
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [category, setCategory] = useState(initial?.category || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [date, setDate] = useState(initial?.date || todayString());
  const [errors, setErrors] = useState({});

  const categories = type === "income" ? incomeCategories : expenseCategories;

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
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* Income / Expense switch */}
        <View style={[styles.toggle, { backgroundColor: colors.border }]}>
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
                { color: colors.textMuted },
                type === "expense" && { color: colors.white },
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
                { color: colors.textMuted },
                type === "income" && { color: colors.white },
              ]}
            >
              Income
            </Text>
          </TouchableOpacity>
        </View>

        {errorMessage ? (
          <Text
            style={[
              styles.formError,
              {
                backgroundColor: dark ? "#450A0A" : "#FEE2E2",
                color: colors.expense,
              },
            ]}
          >
            {errorMessage}
          </Text>
        ) : null}

        <InputField
          label="Amount (LKR)"
          placeholder="0.00"
          value={amount}
          onChangeText={setAmount}
          error={errors.amount}
          keyboardType="decimal-pad"
        />

        <Text style={[styles.label, { color: colors.text }]}>Category</Text>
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
          <Text style={[styles.error, { color: colors.expense }]}>
            {errors.category}
          </Text>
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
            style={[styles.quickBtn, { backgroundColor: colors.primaryLight }]}
            onPress={() => setDate(todayString())}
          >
            <Text style={[styles.quickText, { color: colors.primary }]}>
              Today
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.quickBtn, { backgroundColor: colors.primaryLight }]}
            onPress={() => setDate(daysAgoString(1))}
          >
            <Text style={[styles.quickText, { color: colors.primary }]}>
              Yesterday
            </Text>
          </TouchableOpacity>
        </View>

        <Button title={submitLabel} onPress={handleSubmit} loading={loading} />

        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: spacing.xl, paddingBottom: 60 },
  toggle: {
    flexDirection: "row",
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
  chips: { flexDirection: "row", flexWrap: "wrap" },
  error: { fontSize: fontSize.small },
  quickDates: {
    flexDirection: "row",
    marginTop: -spacing.sm,
    marginBottom: spacing.xl,
  },
  quickBtn: {
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    marginRight: spacing.sm,
  },
  quickText: {
    fontWeight: "600",
    fontSize: fontSize.small,
  },
});
