import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "../config/firebase";
import { DEFAULT_SETTINGS } from "../config/site";
import { subscribeLocal, writeLocal } from "./localDb";

const KEY = "settings";

export function subscribeSettings(onData, onError) {
  if (!isFirebaseConfigured) {
    return subscribeLocal(KEY, DEFAULT_SETTINGS, (data) => onData({ ...DEFAULT_SETTINGS, ...data }));
  }
  return onSnapshot(
    doc(db, "settings", "store"),
    (snap) => onData({ ...DEFAULT_SETTINGS, ...(snap.exists() ? snap.data() : {}) }),
    onError
  );
}

export async function saveSettings(settings) {
  if (!isFirebaseConfigured) {
    writeLocal(KEY, settings);
    return;
  }
  await setDoc(doc(db, "settings", "store"), settings, { merge: true });
}
