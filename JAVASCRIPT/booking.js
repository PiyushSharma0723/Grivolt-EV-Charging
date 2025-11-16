// JAVASCRIPT/booking.js

import { auth, db } from "./firebase-init.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
  collection,
  addDoc
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

// FORM ELEMENT
const form = document.getElementById("bookingForm");

console.log("🔥 booking.js loaded");

// CHECK LOGIN
let currentUser = null;

onAuthStateChanged(auth, (user) => {
  currentUser = user;
  console.log("🔥 Auth state changed:", user);
});

// BOOKING SUBMIT
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  console.log("🔥 FORM SUBMIT TRIGGERED");

  if (!currentUser) {
    showToast("Please log in to book a slot!", "error");
    console.log("❌ User not logged in");
    return;
  }

  const stationName = document.getElementById("stationName").value;
  const vehicleType = document.getElementById("vehicleType").value;
  const bookingDate = document.getElementById("bookingDate").value;
  const timeSlot = document.getElementById("timeSlot").value;
  const paymentMethod = document.getElementById("paymentMethod").value;

  // Log field values
  console.log("📌 Data:", {
    stationName,
    vehicleType,
    bookingDate,
    timeSlot,
    paymentMethod
  });

  if (!stationName || !vehicleType || !bookingDate || !timeSlot || !paymentMethod) {
    showToast("All fields are required", "error");
    console.log("❌ Missing fields");
    return;
  }

  try {
    // SAVE IN FIRESTORE
    await addDoc(collection(db, "bookings"), {
      userId: currentUser.uid,
      stationName,
      vehicleType,
      bookingDate,
      timeSlot,
      paymentMethod,
      status: "confirmed",
      createdAt: new Date()
    });

    console.log("✅ Booking saved to Firestore");

    showToast("Booking Successful!", "success");

    setTimeout(() => {
      window.location.href = "profile.html";
    }, 1000);

  } catch (error) {
    console.error("🔥 Firestore Error:", error);
    showToast("Error saving booking!", "error");
  }
});


// SIMPLE TOAST
function showToast(message, type) {
  const toast = document.createElement("div");
  toast.className = `toast-message ${type}`;
  toast.innerText = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 2000);
}
