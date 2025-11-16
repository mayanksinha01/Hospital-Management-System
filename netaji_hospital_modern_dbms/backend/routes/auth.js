import { Router } from "express";
import { pool } from "../db/connect.js";
import crypto from "crypto";

const router = Router();
const sessions = new Map(); // In-memory session storage

// -------------------------------
// LOGIN
// -------------------------------
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: "Email and password required" });

  try {
    // Check user credentials
    const [rows] = await pool.query(
      "SELECT id, email, name, role FROM users WHERE email=? AND password_hash=SHA2(?,256)",
      [email, password]
    );

    if (!rows.length)
      return res.status(401).json({ error: "Invalid email or password" });

    const user = rows[0];

    // Generate token
    const token = crypto.randomBytes(16).toString("hex");
    sessions.set(token, user);

    res.json({
      message: "Login successful",
      token,
      user
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// -------------------------------
// LOGOUT
// -------------------------------
router.post("/logout", (req, res) => {
  const { token } = req.body;
  if (token && sessions.has(token)) {
    sessions.delete(token);
  }
  res.json({ ok: true, message: "Logged out successfully" });
});

// -------------------------------
// AUTH MIDDLEWARE
// -------------------------------
export function requireAuth(req, res, next) {
  const token = req.headers["x-auth-token"];
  if (!token || !sessions.has(token))
    return res.status(401).json({ error: "Unauthorized" });
  req.user = sessions.get(token);
  next();
}

// -------------------------------
// ROLE-BASED ACCESS MIDDLEWARE
// -------------------------------
export function requireRole(role) {
  return function (req, res, next) {
    const token = req.headers["x-auth-token"];
    if (!token || !sessions.has(token))
      return res.status(401).json({ error: "Unauthorized" });

    const user = sessions.get(token);
    if (user.role !== role)
      return res.status(403).json({ error: `Access denied for ${user.role}` });

    req.user = user;
    next();
  };
}

export default router;
