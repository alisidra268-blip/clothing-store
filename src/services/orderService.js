import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, updateDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "../config/firebase";
import { createSeedOrders } from "../data/seedData";
import { newId, readLocal, subscribeLocal, writeLocal } from "./localDb";

const KEY = "orders";
const newestFirst = (list) => [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

/** Admin only — Firestore rules block reads for everyone else. */
export function subscribeOrders(onData, onError) {
  if (!isFirebaseConfigured) {
    return subscribeLocal(KEY, createSeedOrders, (list) => onData(newestFirst(list)));
  }
  const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), onError);
}

/** Called from the storefront checkout. Returns the new order id. */
export async function createOrder(order) {
  const payload = { ...order, status: "new", createdAt: Date.now() };

  if (!isFirebaseConfigured) {
    const id = newId();
    writeLocal(KEY, [{ id, ...payload }, ...readLocal(KEY, createSeedOrders)]);
    return id;
  }
  const ref = await addDoc(collection(db, "orders"), payload);
  return ref.id;
}

export async function updateOrderStatus(id, status) {
  if (!isFirebaseConfigured) {
    writeLocal(
      KEY,
      readLocal(KEY, createSeedOrders).map((o) => (o.id === id ? { ...o, status, updatedAt: Date.now() } : o))
    );
    return;
  }
  await updateDoc(doc(db, "orders", id), { status, updatedAt: Date.now() });
}

export async function deleteOrder(id) {
  if (!isFirebaseConfigured) {
    writeLocal(KEY, readLocal(KEY, createSeedOrders).filter((o) => o.id !== id));
    return;
  }
  await deleteDoc(doc(db, "orders", id));
}
