import { auth, db } from "./firebase-init.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
  collection,
  addDoc
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const form = document.getElementById("bookingForm");
const submitBtn = form.querySelector('[type="submit"]');

let currentUser = null;
let submitting = false;

onAuthStateChanged(auth, user => {
  currentUser = user;
});

form.addEventListener("submit", async event => {
  event.preventDefault();

  if (submitting) return;

  if (!currentUser) {
    showToast("Please log in to book a slot!", "error");
    return;
  }

  const stationName = document.getElementById("stationName").value.trim();
  const vehicleType = document.getElementById("vehicleType").value;
  const bookingDate = document.getElementById("bookingDate").value;
  const timeSlot = document.getElementById("timeSlot").value;
  const paymentMethod = document.getElementById("paymentMethod").value;

  if (!stationName || !vehicleType || !bookingDate ||
      !timeSlot || !paymentMethod) {
    showToast("All fields are required", "error");
    return;
  }

  const today = new Date();

  const selectedDate = new Date(bookingDate + "T00:00:00");

  today.setHours(0, 0, 0, 0);

  if (Number.isNaN(selectedDate.getTime()) ||
      selectedDate < today) {
    showToast("Please select a valid booking date.", "error");
    return;
  }

  submitting = true;

  if (submitBtn) submitBtn.disabled = true;

  try {
    await addDoc(collection(db, "bookings"), {
      userId: currentUser.uid,
      stationName,
      vehicleType,
      bookingDate,
      timeSlot,
      paymentMethod,
      bookingMode: "Demo",
      paymentStatus: "Pending",
      status: "confirmed",
      createdAt: new Date()
    });

    showToast("Demo booking successful!", "success");

    setTimeout(() => {
      window.location.href = "profile.html";
    }, 1000);

  } catch (error) {
    console.error("Booking failed:", error);

    showToast("Error saving booking!", "error");

    submitting = false;

    if (submitBtn) submitBtn.disabled = false;
  }
});

function showToast(message, type) {
  const toast = document.createElement("div");

  toast.className = `toast-message ${type}`;
  toast.textContent = message;

  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 2000);
}
