// JAVASCRIPT/firebase-init.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyCL5u1wL-t0vHd9OrlqRsP5d53wTu_FKCg",
  authDomain: "grivolt-6cfb7.firebaseapp.com",
  projectId: "grivolt-6cfb7",
  storageBucket: "grivolt-6cfb7.firebasestorage.app",
  messagingSenderId: "316826738124",
  appId: "1:316826738124:web:15dfe70c1784ac56755169"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
