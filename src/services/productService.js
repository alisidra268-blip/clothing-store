import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, setDoc, updateDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "../config/firebase";
import { createSeedProducts } from "../data/seedData";
import { newId, readLocal, subscribeLocal, writeLocal } from "./localDb";

const KEY = "products";
const newestFirst = (list) => [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

export function subscribeProducts(onData, onError) {
  if (!isFirebaseConfigured) {
    return subscribeLocal(KEY, createSeedProducts, (list) => onData(newestFirst(list)));
  }
  const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), onError);
}

export async function saveProduct({ id, ...data }) {
  const payload = { ...data, updatedAt: Date.now() };

  if (!isFirebaseConfigured) {
    const list = readLocal(KEY, createSeedProducts);
    if (id) writeLocal(KEY, list.map((p) => (p.id === id ? { ...p, ...payload } : p)));
    else writeLocal(KEY, [{ id: newId(), createdAt: Date.now(), ...payload }, ...list]);
    return;
  }

  if (id) await updateDoc(doc(db, "products", id), payload);
  else await addDoc(collection(db, "products"), { ...payload, createdAt: Date.now() });
}

/** Fill an empty catalogue with the sample products. */
export async function addSampleProducts() {
  const samples = createSeedProducts();
  if (!isFirebaseConfigured) {
    writeLocal(KEY, samples);
    return;
  }
  await Promise.all(samples.map(({ id, ...data }) => setDoc(doc(db, "products", id), data)));
}

export async function deleteProduct(id) {
  if (!isFirebaseConfigured) {
    writeLocal(KEY, readLocal(KEY, createSeedProducts).filter((p) => p.id !== id));
    return;
  }
  await deleteDoc(doc(db, "products", id));
}
