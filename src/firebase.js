import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
} from "firebase/firestore";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  deleteUser,
} from "firebase/auth";

// ─── Config (desde .env) ─────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const firestore = getFirestore(app);
export const auth = getAuth(app);

// ─── Auth helpers ────────────────────────────────────────────────────────────
export const registerUser = (email, password) =>
  createUserWithEmailAndPassword(auth, email, password);
export const loginUser = (email, password) =>
  signInWithEmailAndPassword(auth, email, password);
export const logoutUser = () => signOut(auth);
export const onAuthChange = (cb) => onAuthStateChanged(auth, cb);
export const resetPassword = (email) => sendPasswordResetEmail(auth, email);
export const updateUserProfile = (displayName) =>
  updateProfile(auth.currentUser, { displayName });
export const changePassword = (newPassword) =>
  updatePassword(auth.currentUser, newPassword);
export const reauthenticate = (password) => {
  const credential = EmailAuthProvider.credential(
    auth.currentUser.email,
    password,
  );
  return reauthenticateWithCredential(auth.currentUser, credential);
};
export const deleteAccount = () => deleteUser(auth.currentUser);

// ─── Categorías por defecto ──────────────────────────────────────────────────
const DEFAULT_CATEGORIES = [
  { name: "Salario", type: "income", color: "#6366f1" },
  { name: "Freelance", type: "income", color: "#8b5cf6" },
  { name: "Alimentación", type: "expense", color: "#f43f5e" },
  { name: "Transporte", type: "expense", color: "#f97316" },
  { name: "Servicios", type: "expense", color: "#eab308" },
  { name: "Entretenimiento", type: "expense", color: "#ec4899" },
];

// ─── Rutas de Firestore por usuario ─────────────────────────────────────────
const txCol = (uid) => collection(firestore, "users", uid, "transactions");
const catCol = (uid) => collection(firestore, "users", uid, "categories");
const txDoc = (uid, id) => doc(firestore, "users", uid, "transactions", id);
const catDoc = (uid, id) => doc(firestore, "users", uid, "categories", id);

// ─── API ─────────────────────────────────────────────────────────────────────
export const db = {
  // ── Transacciones ──────────────────────────────────────────────────────────
  async getTransactions(uid) {
    const q = query(
      txCol(uid),
      orderBy("date", "desc"),
      orderBy("__name__", "desc"),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  },

  async addTransaction(uid, data) {
    const { id, ...rest } = data;
    const ref = await addDoc(txCol(uid), rest);
    return { id: ref.id, ...rest };
  },

  async updateTransaction(uid, id, data) {
    const { id: _, ...rest } = data;
    await updateDoc(txDoc(uid, id), rest);
  },

  async deleteTransaction(uid, id) {
    await deleteDoc(txDoc(uid, id));
  },

  // ── Categorías ─────────────────────────────────────────────────────────────
  async getCategories(uid) {
    const snap = await getDocs(catCol(uid));
    const cats = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

    // Si es nuevo usuario, crear categorías por defecto
    if (cats.length === 0) {
      const created = await Promise.all(
        DEFAULT_CATEGORIES.map((c) =>
          addDoc(catCol(uid), c).then((r) => ({ id: r.id, ...c })),
        ),
      );
      return created;
    }
    return cats;
  },

  async addCategory(uid, data) {
    const { id, ...rest } = data;
    const ref = await addDoc(catCol(uid), rest);
    return { id: ref.id, ...rest };
  },

  async updateCategory(uid, id, data) {
    const { id: _, ...rest } = data;
    await updateDoc(catDoc(uid, id), rest);
  },

  async deleteCategory(uid, id) {
    await deleteDoc(catDoc(uid, id));
  },
};
