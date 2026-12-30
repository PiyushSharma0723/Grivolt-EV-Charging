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

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    notLoggedIn.style.display = "block";
    profileSection.style.display = "none";
    userBookingsContainer.replaceChildren();
    return;
  }

  notLoggedIn.style.display = "none";
  profileSection.style.display = "block";

  userName.textContent = user.displayName ?? "User";
  userEmail.textContent = user.email;
  editName.value = user.displayName ?? "";

  if (user.photoURL) {
    profilePhoto.src = user.photoURL;
  }

  await loadUserBookings(user.uid);
});

function showBookingMessage(message) {
  const p = document.createElement("p");
  p.textContent = message;
  userBookingsContainer.replaceChildren(p);
}

function createDetail(label, value) {
  const p = document.createElement("p");
  const strong = document.createElement("strong");

  strong.textContent = label + ":";
  p.append(strong, " " + (value ?? "N/A"));

  return p;
}

async function loadUserBookings(uid) {
  showBookingMessage("Loading...");

  try {
    const q = query(
      collection(db, "bookings"),
      where("userId", "==", uid)
    );

    const snap = await getDocs(q);

    if (auth.currentUser?.uid !== uid) return;

    if (snap.empty) {
      showBookingMessage("No bookings yet.");
      return;
    }

    userBookingsContainer.replaceChildren();

    snap.forEach(docSnap => {
      const b = docSnap.data();

      const card = document.createElement("div");
      card.className = "booking-item mb-3 p-3 rounded";
      card.style.border = "1px solid #ddd";
      card.style.background = "#f9f9f9";

      const title = document.createElement("h5");
      title.style.color = "#3b7d3b";
      title.textContent = b.stationName ?? "EV Station";

      const status = String(b.status ?? "unknown");

      const badge = document.createElement("span");

      badge.className = "badge " + (
        status === "cancelled" ? "bg-danger" :
        status === "confirmed" ? "bg-warning" :
        status === "completed" ? "bg-success" :
        "bg-secondary"
      );

      badge.textContent = status.toUpperCase();

      const actions = document.createElement("div");
      actions.className = "mt-3 d-flex";

      const editBtn = document.createElement("a");
      editBtn.className = "btn btn-sm btn-outline-primary me-2";
      editBtn.href = "edit-booking.html?id=" +
        encodeURIComponent(docSnap.id);
      editBtn.textContent = "Edit";

      const cancelBtn = document.createElement("button");
      cancelBtn.className = "btn btn-sm btn-danger";
      cancelBtn.textContent = "Cancel";

      cancelBtn.addEventListener("click", () => {
        cancelBooking(docSnap.id);
      });

      actions.append(editBtn, cancelBtn);

      card.append(
        title,
        createDetail("Date", b.bookingDate),
        createDetail("Time", b.timeSlot),
        createDetail("Vehicle", b.vehicleType),
        createDetail("Payment", b.paymentMethod)
      );

      if (b.paymentMode === "Demo") {
        card.append(
          createDetail("Payment Mode", "Simulation - No real payment")
        );
      }

      card.append(badge, actions);
      userBookingsContainer.appendChild(card);
    });

  } catch (error) {
    console.error("Booking loading failed:", error);

    if (auth.currentUser?.uid === uid) {
      showBookingMessage("Unable to load bookings.");
    }
  }
}

async function cancelBooking(bookingId) {
  const user = auth.currentUser;

  if (!user) return;

  if (!confirm("Are you sure you want to cancel this booking?")) {
    return;
  }

  try {
    const bookingRef = doc(db, "bookings", bookingId);
    const snap = await getDoc(bookingRef);

    if (!snap.exists() || snap.data().userId !== user.uid) {
      showToast("Unauthorized booking", "error");
      return;
    }

    await updateDoc(bookingRef, {
      status: "cancelled"
    });

    showToast("Booking cancelled", "success");

    await loadUserBookings(user.uid);

  } catch (error) {
    console.error("Cancellation failed:", error);
    showToast("Unable to cancel booking", "error");
  }
}

uploadPhotoBtn.addEventListener("click", async () => {
  const file = photoInput.files[0];

  if (!file) {
    showToast("Select a photo first", "error");
    return;
  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowedTypes.includes(file.type)) {
    showToast("Select a JPG, PNG or WebP image", "error");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    showToast("Photo must be smaller than 5 MB", "error");
    return;
  }

  const user = auth.currentUser;
  if (!user) return;

  uploadPhotoBtn.disabled = true;

  try {
    const storageRef = ref(
      storage,
      `profilePhotos/${user.uid}.jpg`
    );

    await uploadBytes(storageRef, file, {
      contentType: file.type
    });

    const downloadURL = await getDownloadURL(storageRef);

    await updateProfile(user, {
      photoURL: downloadURL
    });

    await updateDoc(doc(db, "users", user.uid), {
      photoURL: downloadURL
    });

    profilePhoto.src = downloadURL;

    showToast("Profile photo updated!", "success");

  } catch (error) {
    console.error("Photo upload failed:", error);
    showToast("Unable to upload photo", "error");

  } finally {
    uploadPhotoBtn.disabled = false;
  }
});

saveChangesBtn.addEventListener("click", async () => {
  const newName = editName.value.trim();

  if (!newName) {
    showToast("Name cannot be empty", "error");
    return;
  }

  const user = auth.currentUser;
  if (!user) return;

  try {
    await updateProfile(user, {
      displayName: newName
    });

    await updateDoc(doc(db, "users", user.uid), {
      fullName: newName
    });

    userName.textContent = newName;

    showToast("Name updated", "success");

  } catch (error) {
    console.error("Profile update failed:", error);
    showToast("Unable to update name", "error");
  }
});

logoutBtn.addEventListener("click", async () => {
  try {
    await signOut(auth);
    window.location.href = "login.html";

  } catch (error) {
    showToast("Unable to log out", "error");
  }
});

function showToast(message, type) {
  const toast = document.createElement("div");

  toast.className = `toast-message ${type}`;
  toast.textContent = message;

  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 2000);
}
