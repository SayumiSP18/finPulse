// src/utils/filters.js
// Search + filter for the Transactions list.

import { formatCurrency, formatDate } from "./formatters";

export function filterTransactions(
  transactions,
  { search = "", type = "all", category = "All" },
) {
  const text = search.trim().toLowerCase();

  return transactions.filter((t) => {
    if (type !== "all" && t.type !== type) return false;
    if (category !== "All" && t.category !== category) return false;

    if (text) {
      // Search in everything the user can see on screen:
      // category, note, amount (1020 / 1020.00 / 1,020.00) and date (2026-12-08 / 8 Dec 2026)
      const haystack = [
        t.category,
        t.description || "",
        t.amount,
        Number(t.amount).toFixed(2),
        formatCurrency(t.amount),
        t.date,
        formatDate(t.date),
      ]
        .join(" ")
        .toLowerCase();

      if (!haystack.includes(text)) return false;
    }
    return true;
  });
}
