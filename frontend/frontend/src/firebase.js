
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyCffd7nkTnz66GvTnPiYRDfD698N5fpiio",
  authDomain: "test-d700e.firebaseapp.com",
  databaseURL: "https://test-d700e-default-rtdb.firebaseio.com",
  projectId: "test-d700e",
  storageBucket: "test-d700e.firebasestorage.app",
  messagingSenderId: "460503339668",
  appId: "1:460503339668:web:a8933ecf25572a946b9a81",
  measurementId: "G-BPC39MVXWD"
};

// Primary Firebase App
const app =
  getApps().find((app) => app.name === "[DEFAULT]") ||
  initializeApp(firebaseConfig);

// Admin Authentication
export const auth = getAuth(app);

// Firestore Database
export const db = getFirestore(app);

// Secondary Firebase App
const secondaryApp =
  getApps().find((app) => app.name === "Secondary") ||
  initializeApp(firebaseConfig, "Secondary");

// Student Authentication
export const secondaryAuth = getAuth(secondaryApp);
