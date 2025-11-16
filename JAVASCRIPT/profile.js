// JAVASCRIPT/profile.js

import { auth, db, storage } from "./firebase-init.js";

import {
  onAuthStateChanged,
  updateProfile,
  signOut
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
  doc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import {
  ref,
  uploadBytes,
  getDownloadURL
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-storage.js";


// DOM ELEMENTS
const notLoggedIn = document.getElementById("notLoggedIn");
const profileSection = document.getElementById("profileSection");

const userName = document.getElementById("userName");
const userEmail = document.getElementById("userEmail");

const editName = document.getElementById("editName");

const profilePhoto = document.getElementById("profilePhoto");
const photoInput = document.getElementById("photoInput");
const uploadPhotoBtn = document.getElementById("uploadPhotoBtn");

const saveChangesBtn = document.getElementById("saveChangesBtn");
const logoutBtn = document.getElementById("logoutBtn");

const userBookingsContainer = document.getElementById("userBookings");


// AUTH STATE
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    notLoggedIn.style.display = "block";
    profileSection.style.display = "none";
    return;
  }

  // USER LOGGED IN
  notLoggedIn.style.display = "none";
  profileSection.style.display = "block";

  // Load name + email
  userName.innerText = user.displayName ?? "User";
  userEmail.innerText = user.email;

  editName.value = user.displayName ?? "";

  // Load photo
  if (user.photoURL) profilePhoto.src = user.photoURL;

  // Load bookings
  loadUserBookings(user.uid);
});


// LOAD BOOKINGS FUNCTION
async function loadUserBookings(uid) {
  userBookingsContainer.innerHTML = "<p>Loading...</p>";

  const q = query(collection(db, "bookings"), where("userId", "==", uid));
  const snap = await getDocs(q);

  if (snap.empty) {
    userBookingsContainer.innerHTML = `<p>No bookings yet.</p>`;
    return;
  }

  let html = "";

  snap.forEach(docSnap => {
    const b = docSnap.data();

    html += `
      <div class="booking-item mb-3 p-3 rounded" style="border:1px solid #ddd; background:#f9f9f9;">
        <h5 style="color:#3b7d3b;">${b.stationName}</h5>
        
        <p><strong>Date:</strong> ${b.bookingDate}</p>
        <p><strong>Time:</strong> ${b.timeSlot}</p>
        <p><strong>Vehicle:</strong> ${b.vehicleType}</p>
        <p><strong>Payment:</strong> ${b.paymentMethod}</p>

        <span class="badge ${b.status === "cancelled" ? "bg-danger" : b.status === "confirmed" ? "bg-warning" : "bg-success"}">
          ${b.status.toUpperCase()}
        </span>

        <div class="mt-3 d-flex">
          <a href="edit-booking.html?id=${docSnap.id}" 
             class="btn btn-sm btn-outline-primary me-2">
             Edit
          </a>

          <button class="btn btn-sm btn-danger" 
                  onclick="cancelBooking('${docSnap.id}')">
            Cancel
          </button>
        </div>
      </div>
    `;
  });

  userBookingsContainer.innerHTML = html;
}



// CANCEL BOOKING FUNCTION
window.cancelBooking = async function (bookingId) {
  if (!confirm("Are you sure you want to cancel this booking?")) return;

  await updateDoc(doc(db, "bookings", bookingId), {
    status: "cancelled"
  });

  showToast("Booking Cancelled", "success");

  setTimeout(() => {
    location.reload();
  }, 800);
}



// UPLOAD PROFILE PHOTO
uploadPhotoBtn.addEventListener("click", async () => {
  const file = photoInput.files[0];
  if (!file) {
    showToast("Select a photo first", "error");
    return;
  }

  const user = auth.currentUser;
  if (!user) return;

  const storageRef = ref(storage, `profilePhotos/${user.uid}.jpg`);
  await uploadBytes(storageRef, file);

  const downloadURL = await getDownloadURL(storageRef);
  await updateProfile(user, { photoURL: downloadURL });

  await updateDoc(doc(db, "users", user.uid), {
    photoURL: downloadURL
  });

  profilePhoto.src = downloadURL;
  showToast("Profile photo updated!", "success");
});



// SAVE NAME CHANGE
saveChangesBtn.addEventListener("click", async () => {
  const newName = editName.value.trim();
  if (!newName) {
    showToast("Name cannot be empty", "error");
    return;
  }

  const user = auth.currentUser;
  if (!user) return;

  await updateProfile(user, { displayName: newName });
  await updateDoc(doc(db, "users", user.uid), { fullName: newName });

  userName.innerText = newName;

  showToast("Name updated", "success");
});



// LOGOUT
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "login.html";
});



// SIMPLE TOAST
function showToast(message, type) {
  const toast = document.createElement("div");
  toast.className = `toast-message ${type}`;
  toast.innerText = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 2000);
}

// CANCEL BOOKING FUNCTION (ONLY ONE VERSION)
window.cancelBooking = async function (bookingId) {
  if (!confirm("Are you sure you want to cancel this booking?")) return;

  await updateDoc(doc(db, "bookings", bookingId), {
    status: "cancelled"
  });

  showToast("Booking cancelled", "success");

  setTimeout(() => {
    location.reload();
  }, 800);
}
