// src/utils/filters.js
// Search + filter for the Transactions list.

export function filterTransactions(
  transactions,
  { search = "", type = "all", category = "All" },
) {
  const text = search.trim().toLowerCase();

  return transactions.filter((t) => {
    if (type !== "all" && t.type !== type) return false;
    if (category !== "All" && t.category !== category) return false;

    if (text) {
      // Search in the category, description, amount and date at the same time
      const haystack =
        `${t.category} ${t.description || ""} ${t.amount} ${t.date}`.toLowerCase();
      if (!haystack.includes(text)) return false;
    }
    return true;
  });
}
