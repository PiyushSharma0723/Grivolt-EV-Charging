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

  if (!bookingId || bookingId.includes("/")) {
    alert("Invalid booking ID");
    window.location.href = "profile.html";
    return;
  }

  try {
    const bookingRef = doc(db, "bookings", bookingId);
    const snap = await getDoc(bookingRef);

    if (!snap.exists()) {
      alert("Booking not found");
      return;
    }

    const data = snap.data();

    if (data.userId !== user.uid) {
      alert("Unauthorized booking");
      window.location.href = "profile.html";
      return;
    }

    const stations = [
      data.stationName,
      "Delhi Central",
      "Mumbai Bandra",
      "Bangalore MG Road",
      "Chennai Marina"
    ];

    stationNameEl.replaceChildren();

    [...new Set(stations)].forEach(station => {
      const option = document.createElement("option");
      option.value = station;
      option.textContent = station;
      stationNameEl.appendChild(option);
    });

    stationNameEl.value = data.stationName;
    vehicleTypeEl.value = data.vehicleType;
    dateEl.value = data.bookingDate;
    timeEl.value = data.timeSlot;
    paymentEl.value = data.paymentMethod;

    form.onsubmit = async (e) => {
      e.preventDefault();

      if (auth.currentUser?.uid !== user.uid) {
        alert("Please log in again");
        return;
      }

      try {
        await updateDoc(bookingRef, {
          stationName: stationNameEl.value,
          vehicleType: vehicleTypeEl.value,
          bookingDate: dateEl.value,
          timeSlot: timeEl.value,
          paymentMethod: paymentEl.value
        });

        alert("Booking updated!");
        window.location.href = "profile.html";

      } catch (error) {
        console.error("Booking update failed:", error);
        alert("Unable to update booking.");
      }
    };

  } catch (error) {
    console.error("Booking loading failed:", error);
    alert("Unable to load booking.");
  }
});
