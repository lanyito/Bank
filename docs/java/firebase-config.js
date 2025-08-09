// docs/java/firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyA4cctkVra0VUW-PNZ76WEKo47xHiMxOlk",
  authDomain: "calculadorabolita.firebaseapp.com",
  projectId: "calculadorabolita",
  storageBucket: "calculadorabolita.firebasestorage.app",
  messagingSenderId: "1047375482899",
  appId: "1:1047375482899:web:71c88f09745f2ac76defe6",
  measurementId: "G-4NY4K6N454"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export { auth, signInWithEmailAndPassword, createUserWithEmailAndPassword };
