import { Router } from "express";
import { pool } from "../db/connect.js";
import { requireAuth } from "./auth.js";
const router = Router();

router.get("/", requireAuth, async (req,res)=>{
  const [rows] = await pool.query("SELECT id, name, email, specialty, gender FROM doctors_view ORDER BY name");
  res.json(rows);
});
export default router;
