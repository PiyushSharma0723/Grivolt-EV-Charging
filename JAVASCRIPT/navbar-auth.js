// JAVASCRIPT/navbar-auth.js

import { auth } from "./firebase-init.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

// NAV ITEMS
const loginLink = document.querySelector('a[href="login.html"]');
const signupLink = document.querySelector('a[href="signup.html"]');
const dashboardLink = document.querySelector('a[href="dashboard.html"]');
const profileIcon = document.querySelector('.profile-icon img');

onAuthStateChanged(auth, (user) => {
  if (user) {
    // USER LOGGED IN
    if (loginLink) loginLink.style.display = "none";
    if (signupLink) signupLink.style.display = "none";

    if (dashboardLink) dashboardLink.style.display = "block";
    if (profileIcon && profileIcon.parentElement)
      profileIcon.parentElement.style.display = "block";

    // Update navbar profile image
    if (user.photoURL) {
      profileIcon.src = user.photoURL;
    }

  } else {
    // USER NOT LOGGED IN
    if (loginLink) loginLink.style.display = "block";
    if (signupLink) signupLink.style.display = "block";

    if (dashboardLink) dashboardLink.style.display = "none";

    if (profileIcon && profileIcon.parentElement)
      profileIcon.parentElement.style.display = "none";
  }
});
