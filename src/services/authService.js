import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { ADMIN_UID, auth, isFirebaseConfigured } from "../config/firebase";

const DEMO_KEY = "cs:demo-admin";
export const DEMO_CREDENTIALS = { email: "admin@demo.store", password: "admin123" };
const demoUser = { uid: "demo", email: DEMO_CREDENTIALS.email };

export function watchAuth(cb) {
  if (!isFirebaseConfigured) {
    cb(localStorage.getItem(DEMO_KEY) ? demoUser : null);
    return () => {};
  }
  return onAuthStateChanged(auth, cb);
}

export async function login(email, password) {
  if (!isFirebaseConfigured) {
    const ok = email.trim().toLowerCase() === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password;
    if (!ok) throw new Error("Invalid email or password.");
    localStorage.setItem(DEMO_KEY, "1");
    return demoUser;
  }
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return cred.user;
  } catch (err) {
    const messages = {
      "auth/invalid-credential": "Invalid email or password.",
      "auth/wrong-password": "Invalid email or password.",
      "auth/user-not-found": "Invalid email or password.",
      "auth/too-many-requests": "Too many attempts. Please wait a minute and try again.",
      "auth/network-request-failed": "Network error. Check your connection.",
    };
    throw new Error(messages[err.code] || "Could not sign in. Please try again.");
  }
}

export async function logout() {
  if (!isFirebaseConfigured) {
    localStorage.removeItem(DEMO_KEY);
    return;
  }
  await signOut(auth);
}

export function isAdminUser(user) {
  if (!user) return false;
  if (!isFirebaseConfigured) return true;
  return Boolean(ADMIN_UID) && user.uid === ADMIN_UID;
}
