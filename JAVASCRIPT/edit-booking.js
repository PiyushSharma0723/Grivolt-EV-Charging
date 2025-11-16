import { auth, db } from "./firebase-init.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
  doc,
  getDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";


const form = document.getElementById("editBookingForm");

const stationNameEl = document.getElementById("stationName");
const vehicleTypeEl = document.getElementById("vehicleType");
const dateEl = document.getElementById("bookingDate");
const timeEl = document.getElementById("timeSlot");
const paymentEl = document.getElementById("paymentMethod");

const urlParams = new URLSearchParams(window.location.search);
const bookingId = urlParams.get("id");


onAuthStateChanged(auth, async (user) => {
  if (!user) {
    alert("Login required");
    window.location.href = "login.html";
    return;
  }

  // Load booking
  const bookingRef = doc(db, "bookings", bookingId);
  const snap = await getDoc(bookingRef);

  if (!snap.exists()) {
    alert("Booking not found");
    return;
  }

  const data = snap.data();

  // Fill station options
  stationNameEl.innerHTML = `
    <option>${data.stationName}</option>
    <option>Delhi Central</option>
    <option>Mumbai Bandra</option>
    <option>Bangalore MG Road</option>
    <option>Chennai Marina</option>
  `;

  // Fill existing values
  vehicleTypeEl.value = data.vehicleType;
  dateEl.value = data.bookingDate;
  timeEl.value = data.timeSlot;
  paymentEl.value = data.paymentMethod;

  // Handle submit
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    await updateDoc(bookingRef, {
      stationName: stationNameEl.value,
      vehicleType: vehicleTypeEl.value,
      bookingDate: dateEl.value,
      timeSlot: timeEl.value,
      paymentMethod: paymentEl.value
    });

    alert("Booking updated!");
    window.location.href = "profile.html";
  });
});
