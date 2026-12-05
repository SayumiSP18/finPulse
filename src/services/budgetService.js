// src/services/budgetService.js
// Monthly budgets. One document per user + month + category.
// category = 'overall' for the whole month, or a category name like 'Food'.

import {
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    serverTimestamp,
    setDoc,
    where,
} from "firebase/firestore";
import { db } from "./firebase";

const budgetsRef = collection(db, "budgets");

// CREATE or UPDATE: the document id is built from user + month + category,
// so saving the same budget again simply replaces the amount (no duplicates).
// month format: '2026-12'
export async function saveBudget(userId, month, category, amount) {
  const budgetId = `${userId}_${month}_${category.toLowerCase()}`;
  await setDoc(doc(db, "budgets", budgetId), {
    id: budgetId,
    userId: userId,
    month: month,
    category: category,
    amount: Number(amount),
    createdAt: serverTimestamp(),
  });
  return budgetId;
}

// DELETE
export async function deleteBudget(budgetId) {
  await deleteDoc(doc(db, "budgets", budgetId));
}

// READ (live)
export function subscribeToBudgets(userId, onData, onError) {
  const q = query(budgetsRef, where("userId", "==", userId));

  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data()));
    },
    onError,
  );
}
