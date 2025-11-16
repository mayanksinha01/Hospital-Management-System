import { Router } from "express";
import { pool } from "../db/connect.js";
import { requireAuth } from "./auth.js";
const router = Router();
router.get("/", requireAuth, async (req,res)=>{
  const [[a]] = await pool.query("SELECT COUNT(*) AS total FROM appointments");
  const [[p]] = await pool.query("SELECT COUNT(*) AS total FROM patients");
  const [[d]] = await pool.query("SELECT COUNT(*) AS total FROM doctors");
  res.json({ appointments: a.total, patients: p.total, doctors: d.total });
});
export default router;
