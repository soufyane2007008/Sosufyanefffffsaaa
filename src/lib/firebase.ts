import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBjBTHe4tcHrVyBq9ACHt_XeYTvrkhRPT8",
  authDomain: "ntfly-web.firebaseapp.com",
  projectId: "ntfly-web",
  storageBucket: "ntfly-web.firebasestorage.app",
  messagingSenderId: "725624317142",
  appId: "1:725624317142:web:f2744bfb4ed4271f799577",
  measurementId: "G-71HTBZD757"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
