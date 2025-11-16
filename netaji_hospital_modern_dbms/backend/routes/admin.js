import express from "express";
import { pool } from "../db/connect.js";
const router = express.Router();

// Admin - Get all doctors, patients, and appointments
router.get("/overview", async (req, res) => {
  try {
    const [doctors] = await pool.query("SELECT * FROM doctors");
    const [patients] = await pool.query("SELECT * FROM patients");
    const [appointments] = await pool.query("SELECT * FROM appointments");
    res.json({ doctors, patients, appointments });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
