import express from "express";
import { pool } from "../db/connect.js";
const router = express.Router();

// Patient - View own appointment history
router.get("/:patientId/history", async (req, res) => {
  try {
    const patientId = req.params.patientId;
    const [history] = await pool.query(
      `SELECT a.id, d.name AS doctor_name, a.date, a.status
       FROM appointments a
       JOIN users d ON a.doctor_id = d.id
       WHERE a.patient_id = ?`, [patientId]
    );
    res.json(history);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
