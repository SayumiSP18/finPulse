// src/services/transactionService.js
// CRUD for transactions (income and expenses) in Firestore.
// Collection: "transactions". Every document has a userId, so users only see their own.

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

const transactionsRef = collection(db, "transactions");

// CREATE
// data = { type: 'income' | 'expense', amount, category, description, date: 'YYYY-MM-DD' }
export async function addTransaction(userId, data) {
  const newDoc = doc(transactionsRef); // makes a new document with an auto id
  await setDoc(newDoc, {
    id: newDoc.id, // Transaction ID
    userId: userId,
    type: data.type,
    amount: Number(data.amount),
    category: data.category,
    description: data.description || "",
    date: data.date,
    createdAt: serverTimestamp(),
  });
  return newDoc.id;
}

// UPDATE
export async function updateTransaction(transactionId, data) {
  await updateDoc(doc(db, "transactions", transactionId), {
    type: data.type,
    amount: Number(data.amount),
    category: data.category,
    description: data.description || "",
    date: data.date,
  });
}

// DELETE
export async function deleteTransaction(transactionId) {
  await deleteDoc(doc(db, "transactions", transactionId));
}

// READ (live): runs the callback every time the data changes.
// Returns a function that stops listening.
export function subscribeToTransactions(userId, onData, onError) {
  const q = query(transactionsRef, where("userId", "==", userId));

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data());
      // Newest date first. (We sort here so Firestore does not need a custom index.)
      list.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
      onData(list);
    },
    onError,
  );
}

// READ ONE: used by the Edit screen. Returns the transaction, or null if not found.
export async function getTransactionById(transactionId) {
  const snapshot = await getDoc(doc(db, "transactions", transactionId));
  return snapshot.exists() ? snapshot.data() : null;
}
