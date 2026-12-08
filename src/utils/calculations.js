// src/utils/calculations.js
// All financial maths lives here, so screens stay simple.
// A month is written as 'YYYY-MM' (e.g. '2026-12').

import { expenseCategories } from "../constants/categories";
// import { todayString } from "./formatters";
import { toDateString, todayString } from "./formatters";

export const WARNING_THRESHOLD = 0.8; // warn at 80% of a budget

// The current month, e.g. '2026-12'
export function currentMonthKey() {
  return todayString().slice(0, 7);
}

// Move a month forward or back: shiftMonth('2026-12', -1) -> '2026-11'
export function shiftMonth(monthKey, delta) {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(year, month - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

// '2026-12' -> 'December 2026'
export function monthLabel(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
}

// Keep only the transactions that happened in a month
export function filterByMonth(transactions, monthKey) {
  return transactions.filter((t) => t.date && t.date.startsWith(monthKey));
}

// { income, expense, balance } for one month
export function getMonthlyTotals(transactions, monthKey) {
  let income = 0;
  let expense = 0;
  filterByMonth(transactions, monthKey).forEach((t) => {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  });
  return { income, expense, balance: income - expense };
}

// { Food: 1200, Transport: 450, ... } (expenses only)
export function getSpendingByCategory(transactions, monthKey) {
  const result = {};
  filterByMonth(transactions, monthKey).forEach((t) => {
    if (t.type === "expense") {
      result[t.category] = (result[t.category] || 0) + t.amount;
    }
  });
  return result;
}

// How is spending compared to a budget?
// status: 'ok' | 'warning' | 'exceeded'
export function getBudgetStatus(spent, budget) {
  const percent = budget > 0 ? (spent / budget) * 100 : 0;
  const remaining = budget - spent;

  let status = "ok";
  if (spent > budget) status = "exceeded";
  else if (percent >= WARNING_THRESHOLD * 100) status = "warning";

  return { percent, remaining, status };
}

// A list of warnings for the banner at the top of the Budgets screen
export function getBudgetAlerts(monthBudgets, totalSpent, spendingByCategory) {
  const alerts = [];
  monthBudgets.forEach((b) => {
    const isOverall = b.category === "overall";
    const spent = isOverall ? totalSpent : spendingByCategory[b.category] || 0;
    const { status, percent } = getBudgetStatus(spent, b.amount);
    if (status !== "ok") {
      alerts.push({
        key: b.id,
        status,
        message:
          status === "exceeded"
            ? `You have exceeded your ${isOverall ? "monthly" : b.category} budget.`
            : `You have used ${Math.round(percent)}% of your ${isOverall ? "monthly" : b.category} budget.`,
      });
    }
  });
  return alerts;
}

// 'Dec' for '2026-12'
export function monthShortLabel(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-GB", {
    month: "short",
  });
}

// Income and expense for each of the last N months (oldest first), ending at endMonthKey
export function getMonthlySeries(
  transactions,
  count = 6,
  endMonthKey = currentMonthKey(),
) {
  const series = [];
  for (let i = count - 1; i >= 0; i--) {
    const key = shiftMonth(endMonthKey, -i);
    const { income, expense } = getMonthlyTotals(transactions, key);
    series.push({ month: key, label: monthShortLabel(key), income, expense });
  }
  return series;
}

// Expense categories for one month with amount, percent and colour (biggest first)
export function getCategoryBreakdown(transactions, monthKey) {
  const spending = getSpendingByCategory(transactions, monthKey);
  const total = Object.values(spending).reduce((sum, value) => sum + value, 0);

  return Object.keys(spending)
    .map((name) => {
      const meta = expenseCategories.find((c) => c.name === name);
      return {
        name,
        amount: spending[name],
        percent: total > 0 ? (spending[name] / total) * 100 : 0,
        color: meta ? meta.color : "#6B7280",
      };
    })
    .sort((a, b) => b.amount - a.amount);
}

// ---------- Date ranges for reports ----------

// addDays('2026-12-06', 1) -> '2026-12-07'
export function addDays(dateString, days) {
  const [y, m, d] = dateString.split("-").map(Number);
  return toDateString(new Date(y, m - 1, d + days));
}

// The Monday of the week that contains the date
export function startOfWeek(dateString) {
  const [y, m, d] = dateString.split("-").map(Number);
  const sinceMonday = (new Date(y, m - 1, d).getDay() + 6) % 7; // Mon = 0 ... Sun = 6
  return addDays(dateString, -sinceMonday);
}

// Number of days in a month, e.g. daysInMonth('2026-12') -> 31
export function daysInMonth(monthKey) {
  const [y, m] = monthKey.split("-").map(Number);
  return new Date(y, m, 0).getDate();
}

// Transactions between two dates (inclusive). Dates are 'YYYY-MM-DD' text, so
// comparing them as text works correctly.
export function filterByRange(transactions, start, end) {
  return transactions.filter((t) => t.date >= start && t.date <= end);
}

// Totals for any list of transactions
export function getTotals(list) {
  let income = 0;
  let expense = 0;
  list.forEach((t) => {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  });
  return { income, expense, balance: income - expense, count: list.length };
}

// Category breakdown for any list of transactions (expenses only, biggest first)
export function getCategoryBreakdownFromList(list) {
  const spending = {};
  list.forEach((t) => {
    if (t.type === "expense") {
      spending[t.category] = (spending[t.category] || 0) + t.amount;
    }
  });
  const total = Object.values(spending).reduce((sum, value) => sum + value, 0);

  return Object.keys(spending)
    .map((name) => {
      const meta = expenseCategories.find((c) => c.name === name);
      return {
        name,
        amount: spending[name],
        percent: total > 0 ? (spending[name] / total) * 100 : 0,
        color: meta ? meta.color : "#6B7280",
      };
    })
    .sort((a, b) => b.amount - a.amount);
}

// One entry per day, starting at startDate (used for the weekly chart)
export function getDailySeries(transactions, startDate, days = 7) {
  const series = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(startDate, i);
    const { income, expense } = getTotals(
      transactions.filter((t) => t.date === date),
    );
    const [y, m, d] = date.split("-").map(Number);
    series.push({
      month: date, // used as the chart's unique key
      label: new Date(y, m - 1, d).toLocaleDateString("en-GB", {
        weekday: "short",
      }),
      income,
      expense,
    });
  }
  return series;
}
