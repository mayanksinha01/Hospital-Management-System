import express from "express";
import { pool } from "../db/connect.js";
const router = express.Router();

// Doctor - View own appointments
router.get("/:doctorId/appointments", async (req, res) => {
  try {
    const doctorId = req.params.doctorId;
    const [appointments] = await pool.query(
      `SELECT a.id, p.name AS patient_name, a.date, a.status
       FROM appointments a
       JOIN users p ON a.patient_id = p.id
       WHERE a.doctor_id = ?`, [doctorId]
    );
    res.json(appointments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;

