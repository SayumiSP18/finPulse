// src/utils/formatters.js
// Helpers for money and dates. Dates are stored as text 'YYYY-MM-DD'.

// 12500 -> "LKR 12,500.00"
export function formatCurrency(amount) {
  const number = Number(amount) || 0;
  return (
    "LKR " +
    number.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

// Date object -> "2026-12-06" (uses the phone's local date)
export function toDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function todayString() {
  return toDateString(new Date());
}

export function daysAgoString(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return toDateString(date);
}

// Checks the text looks like a real date, e.g. rejects "2026-13-45"
export function isValidDateString(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const [y, m, d] = text.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return (
    date.getFullYear() === y &&
    date.getMonth() === m - 1 &&
    date.getDate() === d
  );
}

// "2026-12-06" -> "6 Dec 2026"
export function formatDate(text) {
  const [y, m, d] = text.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// 100000 -> "100K", 2500000 -> "2.5M" (for small chart labels)
export function formatCompact(amount) {
  const n = Number(amount) || 0;
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return String(Math.round(n));
}

// "2026-12-06" -> "Sunday, 6 Dec 2026"
export function formatLongDate(text) {
  const [y, m, d] = text.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
