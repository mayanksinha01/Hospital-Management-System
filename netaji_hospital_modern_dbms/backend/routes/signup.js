import express from "express";
import { pool } from "../db/connect.js";
import crypto from "crypto";

const router = express.Router();

router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, role, extra } = req.body;

    if (!name || !email || !password || !role)
      return res.status(400).json({ success: false, message: "All fields are required" });

    const [exists] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
    if (exists.length > 0)
      return res.status(409).json({ success: false, message: "Email already registered" });

    const password_hash = crypto.createHash("sha256").update(password).digest("hex");

    const [result] = await pool.query(
      "INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)",
      [name, email, password_hash, role]
    );

    const userId = result.insertId;

    if (role === "doctor")
      await pool.query("INSERT INTO doctors (id,specialty,gender) VALUES (?,?,?)", [userId, extra || "General", "Male"]);
    else if (role === "patient")
      await pool.query("INSERT INTO patients (id,address,gender) VALUES (?,?,?)", [userId, extra || "Unknown", "Other"]);
    else if (role === "employee")
      await pool.query("INSERT INTO employees (id,department) VALUES (?,?)", [userId, extra || "General"]);

    res.json({ success: true, message: "Account created successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;
