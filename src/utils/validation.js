// src/utils/validation.js
// Simple checks used by the login and register forms.

export function isValidEmail(email) {
  return /^\S+@\S+\.\S+$/.test(email.trim());
}

export function isValidPassword(password) {
  return password.length >= 6; // Firebase requires at least 6 characters
}

// "1,500" or " 1500.50 " -> 1500 / 1500.5 (commas and spaces are ignored)
export function parseAmount(text) {
  return Number(String(text).replace(/,/g, "").trim());
}
