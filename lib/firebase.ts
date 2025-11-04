// lib/firebase.ts
import { initializeApp, getApps, FirebaseApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCTEpwXJUSaqbnCO_wrDshk1Sz1mjfTlmw",
  authDomain: "meal-planner-a8cd2.firebaseapp.com",
  projectId: "meal-planner-a8cd2",
  storageBucket: "meal-planner-a8cd2.firebasestorage.app",
  messagingSenderId: "60583914797",
  appId: "1:60583914797:web:1fdbce6da9055eb28377a4",
  measurementId: "G-DH7ZX9RE4G"
};

// Tekrar init etmeyi engelle
const app: FirebaseApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
