import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyATc63JnIr0tRHS-l6PiF5uaJPw7vhe-RU",
  authDomain: "tjsr-3b6df.firebaseapp.com",
  projectId: "tjsr-3b6df",
  storageBucket: "tjsr-3b6df.firebasestorage.app",
  messagingSenderId: "407471781096",
  appId: "1:407471781096:web:27e731de62d9e52777855d",
  measurementId: "G-92KTP484XP",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, googleProvider, db, storage };
