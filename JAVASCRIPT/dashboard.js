// JAVASCRIPT/dashboard.js

import { auth, db } from "./firebase-init.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const totalBookingsEl = document.getElementById("totalBookings");
const upcomingBookingEl = document.getElementById("upcomingBooking");
const pastBookingsEl = document.getElementById("pastBookings");

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    upcomingBookingEl.innerHTML = `<p class="text-danger">Login to access the dashboard.</p>`;
    pastBookingsEl.innerHTML = "";
    totalBookingsEl.innerText = "0";
    return;
  }

  const q = query(collection(db, "bookings"), where("userId", "==", user.uid));
  const querySnapshot = await getDocs(q);

  const bookings = [];
  querySnapshot.forEach((d) => bookings.push({ id: d.id, ...d.data() }));

  totalBookingsEl.innerText = bookings.length;

  if (bookings.length === 0) {
    upcomingBookingEl.innerHTML = `<p>No upcoming bookings.</p>`;
    pastBookingsEl.innerHTML = `<p>No past bookings.</p>`;
    return;
  }

  // Sort newest upcoming first
  bookings.sort((a, b) => new Date(`${a.bookingDate} ${a.timeSlot}`) - new Date(`${b.bookingDate} ${b.timeSlot}`));

  const now = new Date();
  let upcoming = null;
  const past = [];

  bookings.forEach(b => {
    const dt = new Date(`${b.bookingDate} ${b.timeSlot}`);
    if (dt >= now && !upcoming) {
      upcoming = b;
    } else {
      past.push(b);
    }
  });

  // UPCOMING BOOKING
  if (upcoming) {
    const requiresPayment = !upcoming.paymentStatus || upcoming.paymentStatus !== "Completed";

    upcomingBookingEl.innerHTML = `
      <div class="booking-item">
        <h5>${upcoming.stationName}</h5>
        <p><strong>Date:</strong> ${upcoming.bookingDate}</p>
        <p><strong>Time:</strong> ${upcoming.timeSlot}</p>
        <p><strong>Vehicle:</strong> ${upcoming.vehicleType}</p>
        <p><strong>Payment:</strong> ${upcoming.paymentStatus || "Pending"}</p>

        ${requiresPayment
          ? `<button class="btn btn-warning btn-sm" id="payNowBtn">Pay Now</button>`
          : `<span class="badge badge-completed">Completed</span>`
        }
      </div>
    `;

    if (requiresPayment) {
      document.getElementById("payNowBtn").onclick = () => {
        window.location.href = `payment.html?bookingId=${upcoming.id}&station=${upcoming.stationName}&price=${upcoming.pricePerKwh}`;
      };
    }

  } else {
    upcomingBookingEl.innerHTML = `<p>No upcoming bookings.</p>`;
  }

  // PAST BOOKINGS + STATUS HANDLING
  if (past.length === 0) {
    pastBookingsEl.innerHTML = `<p>No past bookings yet.</p>`;
  } else {
    pastBookingsEl.innerHTML = past.map(b => `
      <div class="booking-item">
        <h5>${b.stationName}</h5>
        <p><strong>Date:</strong> ${b.bookingDate}</p>
        <p><strong>Time:</strong> ${b.timeSlot}</p>
        <p><strong>Payment:</strong> ${b.paymentStatus === "Completed" ? "Paid" : "Pending"}</p>
        <span class="badge ${b.paymentStatus === "Completed" ? "badge-completed" : "badge-upcoming"}">${b.paymentStatus || "Pending"}</span>
      </div>
    `).join("");
  }
});
