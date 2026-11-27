const userName = document.getElementById("userName");
const nameElement = document.getElementById("name");
const emailElement = document.getElementById("email");

const logoutBtn = document.getElementById("logoutBtn");

// Get logged-in user information
async function loadUser() {
  try {
    const response = await fetch("/api/me");

    if (!response.ok) {
      window.location.href = "/";
      return;
    }

    const user = await response.json();

    userName.textContent = user.name;
    nameElement.textContent = user.name;
    emailElement.textContent = user.email;
  } catch (error) {
    window.location.href = "/";
  }
}

// Logout functionality
logoutBtn.addEventListener("click", async function () {
  try {
    const response = await fetch("/api/logout", {
      method: "POST",
    });

    if (response.ok) {
      window.location.href = "/";
    } else {
      alert("Unable to logout. Please try again.");
    }
  } catch (error) {
    alert("Server connection failed.");
  }
});

// Load user when dashboard opens
loadUser();
