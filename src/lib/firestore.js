import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  onSnapshot,
} from 'firebase/firestore';
import { db } from './firebase';

// ─── Transactions ────────────────────────────────────────────────────────────

/**
 * Add a new transaction.
 * Converts `data.date` (Date object) to a Firestore Timestamp.
 */
export async function addTransaction(data) {
  try {
    const docData = {
      ...data,
      date: data.date instanceof Date ? Timestamp.fromDate(data.date) : data.date,
      createdAt: Timestamp.now(),
    };
    const docRef = await addDoc(collection(db, 'transactions'), docData);
    return docRef.id;
  } catch (error) {
    console.error('Error adding transaction:', error);
    throw error;
  }
}

/**
 * Update an existing transaction by ID.
 */
export async function updateTransaction(id, data) {
  try {
    const docRef = doc(db, 'transactions', id);
    const updateData = { ...data };
    if (updateData.date instanceof Date) {
      updateData.date = Timestamp.fromDate(updateData.date);
    }
    updateData.updatedAt = Timestamp.now();
    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating transaction:', error);
    throw error;
  }
}

/**
 * Delete a transaction by ID.
 */
export async function deleteTransaction(id) {
  try {
    await deleteDoc(doc(db, 'transactions', id));
  } catch (error) {
    console.error('Error deleting transaction:', error);
    throw error;
  }
}

/**
 * Query transactions with optional filters.
 * filters: { monthKey?: string, type?: string, category?: string }
 * Results ordered by date descending.
 */
export async function getTransactions(filters = {}) {
  try {
    const constraints = [];

    if (filters.monthKey) {
      const [yearStr, monthStr] = filters.monthKey.split('-');
      const year = parseInt(yearStr, 10);
      const month = parseInt(monthStr, 10);
      const start = new Date(year, month - 1, 1, 0, 0, 0, 0);
      const end = new Date(year, month, 0, 23, 59, 59, 999);
      constraints.push(where('date', '>=', Timestamp.fromDate(start)));
      constraints.push(where('date', '<=', Timestamp.fromDate(end)));
    }

    if (filters.type) {
      constraints.push(where('type', '==', filters.type));
    }

    if (filters.category) {
      constraints.push(where('category', '==', filters.category));
    }

    constraints.push(orderBy('date', 'desc'));

    const q = query(collection(db, 'transactions'), ...constraints);
    const snapshot = await getDocs(q);

    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
      date: docSnap.data().date?.toDate ? docSnap.data().date.toDate() : docSnap.data().date,
    }));
  } catch (error) {
    console.error('Error getting transactions:', error);
    throw error;
  }
}

/**
 * Subscribe to real-time transaction updates.
 * Returns an unsubscribe function.
 */
export function subscribeTransactions(filters = {}, callback) {
  try {
    const constraints = [];

    if (filters.monthKey) {
      const [yearStr, monthStr] = filters.monthKey.split('-');
      const year = parseInt(yearStr, 10);
      const month = parseInt(monthStr, 10);
      const start = new Date(year, month - 1, 1, 0, 0, 0, 0);
      const end = new Date(year, month, 0, 23, 59, 59, 999);
      constraints.push(where('date', '>=', Timestamp.fromDate(start)));
      constraints.push(where('date', '<=', Timestamp.fromDate(end)));
    }

    if (filters.type) {
      constraints.push(where('type', '==', filters.type));
    }

    if (filters.category) {
      constraints.push(where('category', '==', filters.category));
    }

    constraints.push(orderBy('date', 'desc'));

    const q = query(collection(db, 'transactions'), ...constraints);

    return onSnapshot(
      q,
      (snapshot) => {
        const transactions = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
          date: docSnap.data().date?.toDate ? docSnap.data().date.toDate() : docSnap.data().date,
        }));
        callback(transactions);
      },
      (error) => {
        console.error('Error in transactions subscription:', error);
      }
    );
  } catch (error) {
    console.error('Error subscribing to transactions:', error);
    throw error;
  }
}

// ─── Budgets ─────────────────────────────────────────────────────────────────

/**
 * Set (add or update) a budget.
 * data: { category, amount, currency, month }
 */
export async function setBudget(data) {
  try {
    const docData = {
      ...data,
      updatedAt: Timestamp.now(),
    };
    const docRef = await addDoc(collection(db, 'budgets'), docData);
    return docRef.id;
  } catch (error) {
    console.error('Error setting budget:', error);
    throw error;
  }
}

/**
 * Update an existing budget.
 */
export async function updateBudget(id, data) {
  try {
    const docRef = doc(db, 'budgets', id);
    await updateDoc(docRef, {
      ...data,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating budget:', error);
    throw error;
  }
}

/**
 * Get all budgets for a specific month.
 */
export async function getBudgets(monthKey) {
  try {
    const q = query(collection(db, 'budgets'), where('month', '==', monthKey));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
  } catch (error) {
    console.error('Error getting budgets:', error);
    throw error;
  }
}

/**
 * Subscribe to real-time budget updates for a month.
 * Returns an unsubscribe function.
 */
export function subscribeBudgets(monthKey, callback) {
  try {
    const q = query(collection(db, 'budgets'), where('month', '==', monthKey));

    return onSnapshot(
      q,
      (snapshot) => {
        const budgets = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        callback(budgets);
      },
      (error) => {
        console.error('Error in budgets subscription:', error);
      }
    );
  } catch (error) {
    console.error('Error subscribing to budgets:', error);
    throw error;
  }
}

/**
 * Delete a budget by ID.
 */
export async function deleteBudget(id) {
  try {
    await deleteDoc(doc(db, 'budgets', id));
  } catch (error) {
    console.error('Error deleting budget:', error);
    throw error;
  }
}

// ─── Recurring ───────────────────────────────────────────────────────────────

/**
 * Add a new recurring item.
 */
export async function addRecurring(data) {
  try {
    const docData = {
      ...data,
      active: true,
      createdAt: Timestamp.now(),
    };
    const docRef = await addDoc(collection(db, 'recurring'), docData);
    return docRef.id;
  } catch (error) {
    console.error('Error adding recurring item:', error);
    throw error;
  }
}

/**
 * Update a recurring item by ID.
 */
export async function updateRecurring(id, data) {
  try {
    const docRef = doc(db, 'recurring', id);
    await updateDoc(docRef, {
      ...data,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating recurring item:', error);
    throw error;
  }
}

/**
 * Delete a recurring item by ID.
 */
export async function deleteRecurring(id) {
  try {
    await deleteDoc(doc(db, 'recurring', id));
  } catch (error) {
    console.error('Error deleting recurring item:', error);
    throw error;
  }
}

/**
 * Get all active recurring items.
 */
export async function getRecurring() {
  try {
    const q = query(collection(db, 'recurring'), where('active', '==', true));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
  } catch (error) {
    console.error('Error getting recurring items:', error);
    throw error;
  }
}

/**
 * Subscribe to real-time recurring item updates.
 * Returns an unsubscribe function.
 */
export function subscribeRecurring(callback) {
  try {
    const q = query(collection(db, 'recurring'), where('active', '==', true));

    return onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        callback(items);
      },
      (error) => {
        console.error('Error in recurring subscription:', error);
      }
    );
  } catch (error) {
    console.error('Error subscribing to recurring items:', error);
    throw error;
  }
}

// ─── Categories ──────────────────────────────────────────────────────────────

/**
 * Add a new custom category.
 */
export async function addCategory(data) {
  try {
    const docData = {
      ...data,
      createdAt: Timestamp.now(),
    };
    const docRef = await addDoc(collection(db, 'custom_categories'), docData);
    return docRef.id;
  } catch (error) {
    console.error('Error adding category:', error);
    throw error;
  }
}

/**
 * Subscribe to custom categories.
 */
export function subscribeCategories(callback) {
  try {
    const q = query(collection(db, 'custom_categories'));

    return onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((docSnap) => ({
          id: docSnap.id, // we might use docSnap.id as the ID, or use the generated custom string
          ...docSnap.data(),
        }));
        callback(items);
      },
      (error) => {
        console.error('Error in categories subscription:', error);
      }
    );
  } catch (error) {
    console.error('Error subscribing to categories:', error);
    throw error;
  }
}
