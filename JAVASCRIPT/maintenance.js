
import { auth, db } from "./firebase-init.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import {
  doc,
  setDoc,
  collection
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

// Service selection
let selectedService = null;
const serviceCards = document.querySelectorAll(".service-card");

serviceCards.forEach(card => {
  card.addEventListener("click", () => {
    serviceCards.forEach(c => c.classList.remove("active"));
    card.classList.add("active");
    selectedService = card.dataset.service;
  });
});

// Date & Time inputs
const dateEl = document.getElementById("serviceDate");
const timeEl = document.getElementById("serviceTime");

// Map — choose service center
let selectedCenter = null;

const map = L.map("map").setView([26.9124, 75.7873], 7); // Rajasthan view
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19
}).addTo(map);

// Dummy service center markers — you can add real ones later
const centers = [
  { name: "Jaipur EV Service Hub", coords: [26.9124, 75.7873] },
  { name: "Jodhpur EV Garage", coords: [26.2389, 73.0243] },
  { name: "Udaipur Battery Care", coords: [24.5854, 73.7125] },
  { name: "Kota EV Repair Center", coords: [25.2138, 75.8648] }
];

centers.forEach(center => {
  L.marker(center.coords)
    .addTo(map)
    .bindPopup(center.name)
    .on("click", () => {
      selectedCenter = center;
    });
});

// Book button
const btn = document.getElementById("confirmBtn");
const msg = document.getElementById("successMsg");

btn.addEventListener("click", () => {
  if (!selectedService) return alert("Please select a service type.");
  if (!dateEl.value) return alert("Please select a date.");
  if (!timeEl.value) return alert("Please select a time.");
  if (!selectedCenter) return alert("Please select a service center on the map.");

  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      alert("Login required to schedule service.");
      return;
    }

    const maintId = "MS-" + Date.now();

    const data = {
      maintId,
      userId: user.uid,
      serviceType: selectedService,
      serviceDate: dateEl.value,
      serviceTime: timeEl.value,
      centerName: selectedCenter.name,
      centerLocation: selectedCenter.coords,
      status: "Upcoming",
      createdAt: Date.now()
    };

    await setDoc(doc(collection(db, "maintenance"), maintId), data);

    msg.classList.remove("d-none");
    window.scrollTo({ top: 0, behavior: "smooth" });

    setTimeout(() => {
      msg.classList.add("d-none");
      window.location.href = "dashboard.html";
    }, 1500);
  });
});
