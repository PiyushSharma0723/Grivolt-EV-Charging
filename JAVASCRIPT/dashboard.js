// JAVASCRIPT/dashboard.js

import { auth, db } from "./firebase-init.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
  collection,
  query,
  where,
  getDocs
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const totalBookingsEl = document.getElementById("totalBookings");
const upcomingBookingEl = document.getElementById("upcomingBooking");
const pastBookingsEl = document.getElementById("pastBookings");

// Wait for user to login
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    upcomingBookingEl.innerHTML = `<p class="text-danger">Login to see your dashboard.</p>`;
    pastBookingsEl.innerHTML = "";
    totalBookingsEl.innerText = "0";
    return;
  }

  // Query all bookings of this user
  const q = query(collection(db, "bookings"), where("userId", "==", user.uid));
  const querySnapshot = await getDocs(q);

  const bookings = [];
  querySnapshot.forEach((doc) => bookings.push(doc.data()));

  // Total Bookings
  totalBookingsEl.innerText = bookings.length;

  if (bookings.length === 0) {
    upcomingBookingEl.innerHTML = `<p>No upcoming bookings.</p>`;
    pastBookingsEl.innerHTML = `<p>No past bookings.</p>`;
    return;
  }

  // Sort by date + time
  bookings.sort((a, b) => {
    const dateTimeA = new Date(`${a.bookingDate} ${a.timeSlot}`);
    const dateTimeB = new Date(`${b.bookingDate} ${b.timeSlot}`);
    return dateTimeA - dateTimeB;
  });

  const now = new Date();
  let upcoming = null;
  const past = [];

  bookings.forEach(b => {
    const dateTime = new Date(`${b.bookingDate} ${b.timeSlot}`);

    if (dateTime >= now && upcoming === null) {
      upcoming = b;
    } else {
      past.push(b);
    }
  });

  // Upcoming Booking
  if (upcoming) {
    upcomingBookingEl.innerHTML = `
      <div class="booking-item">
        <h5>${upcoming.stationName}</h5>
        <p><strong>Date:</strong> ${upcoming.bookingDate}</p>
        <p><strong>Time:</strong> ${upcoming.timeSlot}</p>
        <p><strong>Vehicle:</strong> ${upcoming.vehicleType}</p>
        <span class="badge badge-upcoming">Upcoming</span>
      </div>
    `;
  } else {
    upcomingBookingEl.innerHTML = `<p>No upcoming bookings.</p>`;
  }

  // Past Bookings
  if (past.length === 0) {
    pastBookingsEl.innerHTML = `<p>No past bookings yet.</p>`;
  } else {
    pastBookingsEl.innerHTML = past.map(b => `
      <div class="booking-item">
        <h5>${b.stationName}</h5>
        <p><strong>Date:</strong> ${b.bookingDate}</p>
        <p><strong>Time:</strong> ${b.timeSlot}</p>
        <p><strong>Payment:</strong> 
          <span class="badge ${b.paymentMethod === 'Online' ? 'badge-online' : 'badge-cash'}">
            ${b.paymentMethod}
          </span>
        </p>
        <span class="badge badge-completed">Completed</span>
      </div>
    `).join("");
  }

});
