import { auth, db } from "./firebase-init.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import {
  doc,
  getDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

// Get values from payment.html URL
const params = new URLSearchParams(window.location.search);
const bookingId = params.get("bookingId");
const stationName = params.get("station");
const pricePerKwh = Number(params.get("price"));

// Charging session = 20 kWh
const totalAmount = pricePerKwh ? pricePerKwh * 20 : 0;
document.getElementById("amountBox").textContent = `₹${totalAmount}`;

// Payment UI selection
let selectedMethod = null;
const methodBtns = document.querySelectorAll(".method-btn");
const payBtn = document.getElementById("payBtn");

methodBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    methodBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    selectedMethod = btn.dataset.method;
    payBtn.style.display = "block";
  });
});

// Pay button click
payBtn.addEventListener("click", async () => {
  if (!selectedMethod) {
    alert("Please select a payment method.");
    return;
  }

  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      alert("You must be logged in to make this payment.");
      return;
    }

    try {
      const bookingRef = doc(db, "bookings", bookingId);
      const bookingSnap = await getDoc(bookingRef);

      if (!bookingSnap.exists()) {
        alert("Booking not found.");
        return;
      }

      // Generate 7-digit transaction ID
      const txnId = "TXN-" + Math.floor(Math.random() * 9000000 + 1000000);

      await updateDoc(bookingRef, {
        paymentStatus: "Completed",
        paymentMethod:
          selectedMethod === "cash"
            ? "Cash On-Site"
            : selectedMethod.toUpperCase(),
        amountPaid: totalAmount,
        paidAt: Date.now(),
        transactionId: txnId
      });

      window.location.href = `payment-success.html?station=${stationName}&amount=${totalAmount}&txn=${txnId}`;

    } catch (error) {
      console.error("Payment update failed:", error);
      alert("Payment failed due to network error.");
    }
  });
});
