// JAVASCRIPT/auth.js

import { auth, db } from "./firebase-init.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
  doc,
  setDoc
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";


// SIGNUP FUNCTION
export async function signupUser(fullName, email, password) {
  try {
    // Create user in Firebase Auth
    const userCred = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCred.user;

    // Save user details in Firestore
    await setDoc(doc(db, "users", user.uid), {
      fullName: fullName,
      email: email,
      createdAt: new Date()
    });

    // Set display name
    await updateProfile(user, { displayName: fullName });

    return { success: true, user: user };
  } catch (error) {
    return { success: false, error: error.message };
  }
}


// LOGIN FUNCTION
export async function loginUser(email, password) {
  try {
    const userCred = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, user: userCred.user };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

