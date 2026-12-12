// src/app/(tabs)/transactions.js
// All transactions with search + filters (type and category).

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import CategoryChip from "../../components/CategoryChip";
import TransactionItem from "../../components/TransactionItem";
import {
  expenseCategories,
  incomeCategories,
} from "../../constants/categories";
import { fontSize, radius, shadow, spacing } from "../../constants/theme";
import { useTheme } from "../../context/ThemeContext";
import { useTransactions } from "../../context/TransactionContext";
import { filterTransactions } from "../../utils/filters";

const TYPE_OPTIONS = [
  { key: "all", label: "All" },
  { key: "income", label: "Income" },
  { key: "expense", label: "Expense" },
];

// Which categories to offer, depending on the selected type
function categoriesFor(type) {
  if (type === "income") return incomeCategories;
  if (type === "expense") return expenseCategories;

  const unique = [];
  [...incomeCategories, ...expenseCategories].forEach((c) => {
    if (!unique.some((u) => u.name === c.name)) unique.push(c);
  });
  return unique;
}

export default function TransactionsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { transactions, loading, error } = useTransactions();

  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [category, setCategory] = useState("All");

  const allChip = useMemo(
    () => ({ name: "All", icon: "apps-outline", color: colors.primary }),
    [colors.primary],
  );

  const filtered = useMemo(
    () => filterTransactions(transactions, { search, type, category }),
    [transactions, search, type, category],
  );

  const isFiltering =
    search.trim() !== "" || type !== "all" || category !== "All";

  const changeType = (newType) => {
    setType(newType);
    setCategory("All"); // the category list changes with the type, so reset it
  };

  const clearFilters = () => {
    setSearch("");
    setType("all");
    setCategory("All");
  };

  const openEdit = useCallback(
    (item) => router.push(`/transaction/${item.id}`),
    [router],
  );

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Search and filter bar */}
      <View
        style={[
          styles.filterBar,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <View
          style={[styles.searchBox, { backgroundColor: colors.background }]}
        >
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search category, note, amount or date"
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Ionicons
                name="close-circle"
                size={18}
                color={colors.textMuted}
              />
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.typeRow}>
          {TYPE_OPTIONS.map((option) => {
            const active = type === option.key;
            return (
              <TouchableOpacity
                key={option.key}
                style={[
                  styles.typePill,
                  { backgroundColor: colors.background },
                  active && { backgroundColor: colors.primary },
                ]}
                onPress={() => changeType(option.key)}
              >
                <Text
                  style={[
                    styles.typeText,
                    { color: colors.textMuted },
                    active && { color: colors.white },
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipScroll}
        >
          {[allChip, ...categoriesFor(type)].map((c) => (
            <CategoryChip
              key={c.name}
              category={c}
              selected={category === c.name}
              onPress={() => setCategory(c.name)}
            />
          ))}
        </ScrollView>

        {isFiltering && (
          <View style={styles.resultRow}>
            <Text style={[styles.resultText, { color: colors.textMuted }]}>
              {filtered.length} of {transactions.length} transactions
            </Text>
            <TouchableOpacity onPress={clearFilters}>
              <Text style={[styles.clearText, { color: colors.primary }]}>
                Clear filters
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {error ? (
        <Text style={[styles.error, { color: colors.expense }]}>{error}</Text>
      ) : null}

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TransactionItem item={item} onPress={openEdit} />
        )}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons
              name={isFiltering ? "search-outline" : "receipt-outline"}
              size={56}
              color={colors.textMuted}
            />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {isFiltering ? "No matching transactions" : "No transactions yet"}
            </Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              {isFiltering
                ? "Try a different search or clear the filters."
                : "Tap the + button to add your first one."}
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push("/transaction/add")}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={30} color={colors.white} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  filterBar: {
    padding: spacing.md,
    borderBottomWidth: 1,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    marginLeft: spacing.sm,
    fontSize: fontSize.body,
  },
  typeRow: { flexDirection: "row", marginBottom: spacing.sm },
  typePill: {
    paddingVertical: 6,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    marginRight: spacing.sm,
  },
  typeText: {
    fontWeight: "600",
    fontSize: fontSize.body,
  },
  chipScroll: { flexGrow: 0 },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  resultText: { fontSize: fontSize.small },
  clearText: {
    fontWeight: "600",
    fontSize: fontSize.small,
  },
  list: { padding: spacing.lg, paddingBottom: 100 },
  error: { textAlign: "center", padding: spacing.md },
  empty: { alignItems: "center", marginTop: 60 },
  emptyTitle: {
    fontSize: fontSize.title,
    fontWeight: "700",
    marginTop: spacing.lg,
  },
  emptyText: {
    marginTop: spacing.xs,
    textAlign: "center",
  },
  fab: {
    position: "absolute",
    right: spacing.xl,
    bottom: spacing.xl,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    ...shadow,
    elevation: 6,
  },
});
