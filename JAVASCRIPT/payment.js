import { auth, db } from "./firebase-init.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
  doc,
  getDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const params = new URLSearchParams(window.location.search);

const bookingId = params.get("bookingId");
const stationName = params.get("station") || "EV Station";
const pricePerKwh = Number(params.get("price"));

const validPrice =
  Number.isFinite(pricePerKwh) && pricePerKwh > 0;

const totalAmount = validPrice ? pricePerKwh * 20 : 0;

const amountBox = document.getElementById("amountBox");
amountBox.textContent = "\u20B9" + totalAmount.toFixed(2);

let selectedMethod = null;
let currentUser = null;
let processing = false;

const methodBtns = document.querySelectorAll(".method-btn");
const payBtn = document.getElementById("payBtn");

const validBookingId = bookingId && !bookingId.includes("/");

payBtn.disabled = true;

onAuthStateChanged(auth, user => {
  currentUser = user;

  payBtn.disabled = !user || !validPrice ||
    !validBookingId || !selectedMethod || processing;
});

methodBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    if (processing) return;

    methodBtns.forEach(b => b.classList.remove("active"));

    btn.classList.add("active");
    selectedMethod = btn.dataset.method;

    payBtn.style.display = "block";

    payBtn.disabled = !currentUser ||
      !validPrice || !validBookingId;
  });
});

payBtn.addEventListener("click", async () => {
  if (processing) return;

  if (!currentUser) {
    alert("Please log in first.");
    return;
  }

  if (!selectedMethod) {
    alert("Please select a demo payment method.");
    return;
  }

  if (!validBookingId || !validPrice) {
    alert("Invalid booking or payment amount.");
    return;
  }

  processing = true;
  payBtn.disabled = true;

  try {
    const bookingRef = doc(db, "bookings", bookingId);
    const bookingSnap = await getDoc(bookingRef);

    if (!bookingSnap.exists()) {
      alert("Booking not found.");
      return;
    }

    const booking = bookingSnap.data();

    if (booking.userId !== currentUser?.uid ||
        booking.userId !== auth.currentUser?.uid) {
      alert("Unauthorized booking.");
      return;
    }

    const txnId = "DEMO-" + crypto.randomUUID();

    await updateDoc(bookingRef, {
      paymentStatus: "Completed",
      paymentMode: "Demo",
      paymentMethod: "Demo " + selectedMethod.toUpperCase(),
      amountPaid: totalAmount,
      paidAt: Date.now(),
      transactionId: txnId
    });

    const successParams = new URLSearchParams({
      station: booking.stationName || stationName,
      amount: totalAmount.toFixed(2),
      txn: txnId
    });

    window.location.href =
      "payment-success.html?" + successParams.toString();

  } catch (error) {
    console.error("Demo payment failed:", error);
    alert("Unable to complete demo payment.");

  } finally {
    processing = false;
    payBtn.disabled = !currentUser ||
      !validPrice || !validBookingId || !selectedMethod;
  }
});
