const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const message = document.getElementById("message");

// Show Login Form
loginTab.addEventListener("click", function () {
  loginForm.classList.remove("hidden");
  registerForm.classList.add("hidden");

  loginTab.classList.add("active");
  registerTab.classList.remove("active");

  message.textContent = "";
});

// Show Registration Form
registerTab.addEventListener("click", function () {
  registerForm.classList.remove("hidden");
  loginForm.classList.add("hidden");

  registerTab.classList.add("active");
  loginTab.classList.remove("active");

  message.textContent = "";
});

// Registration
registerForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const name = document.getElementById("registerName").value.trim();
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value;

  if (password.length < 8 || !/\d/.test(password)) {
    message.textContent =
      "Password must contain at least 8 characters and 1 number.";
    message.style.color = "red";
    return;
  }

  try {
    const response = await fetch("/api/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await response.json();

    message.textContent = data.message;
    message.style.color = response.ok ? "green" : "red";

    if (response.ok) {
      registerForm.reset();

      setTimeout(function () {
        loginTab.click();
      }, 1200);
    }
  } catch (error) {
    message.textContent = "Unable to connect to server.";
    message.style.color = "red";
  }
});

// Login
loginForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      message.textContent = data.message;
      message.style.color = "green";

      window.location.href = "/dashboard";
    } else {
      message.textContent = data.message;
      message.style.color = "red";
    }
  } catch (error) {
    message.textContent = "Unable to connect to server.";
    message.style.color = "red";
  }
});
