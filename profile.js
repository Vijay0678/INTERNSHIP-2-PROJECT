"use strict";

// DOM Elements
const signInForm = document.getElementById("sign-in-form");
const userInfo = document.getElementById("user-info");
const userEmailSpan = document.getElementById("user-email");
const signInBtn = document.getElementById("sign-in-btn");
const signOutBtn = document.getElementById("sign-out-btn");

// Check if user is already signed in
const savedEmail = localStorage.getItem("userEmail");

if (savedEmail) {
    showUserProfile(savedEmail);
} else {
    showSignInForm();
}

// Sign In Function
signInBtn.addEventListener("click", () => {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    if (email && password) {
        localStorage.setItem("userEmail", email);
        showUserProfile(email);
    } else {
        alert("Please enter a valid Email & Password.");
    }
});

// Sign Out Function
signOutBtn.addEventListener("click", () => {
    localStorage.removeItem("userEmail");
    showSignInForm();
});

// Show Profile
function showUserProfile(email) {
    userEmailSpan.textContent = email;
    signInForm.classList.add("hidden");
    userInfo.classList.remove("hidden");
}

// Show Sign-In Form
function showSignInForm() {
    signInForm.classList.remove("hidden");
    userInfo.classList.add("hidden");
}

// Navgation dropdown lists
document.addEventListener("DOMContentLoaded", () => {
    const dropdowns = document.querySelectorAll(".dropdown");

    dropdowns.forEach((dropdown) => {
        const dropbtn = dropdown.querySelector(".dropbtn");

        dropbtn.addEventListener("click", (e) => {
            e.preventDefault(); // Prevents unwanted page jumps

            // Close all other dropdowns before opening a new one
            dropdowns.forEach(d => {
                if (d !== dropdown) {
                    d.classList.remove("active");
                }
            });

            // Toggle the current dropdown
            dropdown.classList.toggle("active");
        });

        // Close dropdown if user clicks outside
        document.addEventListener("click", (e) => {
            if (!dropdown.contains(e.target)) {
                dropdown.classList.remove("active");
            }
        });
    });
});

