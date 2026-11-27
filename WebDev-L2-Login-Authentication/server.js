const express = require("express");
const bcrypt = require("bcryptjs");
const session = require("express-session");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

const usersFile = path.join(__dirname, "users.json");

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "login-project-secret-change-this",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
    },
  }),
);

app.use(express.static(path.join(__dirname, "public")));

// Read users from JSON file
function getUsers() {
  if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(usersFile, "[]");
  }

  return JSON.parse(fs.readFileSync(usersFile, "utf8"));
}

// Save users in JSON file
function saveUsers(users) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

// Check login session
function isAuthenticated(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({
      message: "Please login first.",
    });
  }

  next();
}

// Register API
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required.",
      });
    }

    if (password.length < 8 || !/\d/.test(password)) {
      return res.status(400).json({
        message: "Password must have at least 8 characters and 1 number.",
      });
    }

    const users = getUsers();
    const existingUser = users.find(
      (user) => user.email === email.trim().toLowerCase(),
    );

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      id: Date.now(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
    };

    users.push(newUser);
    saveUsers(users);

    res.status(201).json({
      message: "Registration successful. Please login.",
    });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong." });
  }
});

// Login API
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const users = getUsers();

    const user = users.find(
      (item) => item.email === email.trim().toLowerCase(),
    );

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
    };

    res.json({
      message: "Login successful.",
    });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong." });
  }
});

// Get logged-in user
app.get("/api/me", isAuthenticated, (req, res) => {
  res.json(req.session.user);
});

// Protected dashboard page
app.get("/dashboard", isAuthenticated, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "dashboard.html"));
});

// Logout API
app.post("/api/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        message: "Logout failed.",
      });
    }

    res.clearCookie("connect.sid");

    res.json({
      message: "Logged out successfully.",
    });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
