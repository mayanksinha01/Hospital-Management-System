import { Router } from "express";
import { pool } from "../db/connect.js";
import { requireAuth } from "./auth.js";
const router = Router();

router.get("/", requireAuth, async (req,res)=>{
  const u = req.user;
  let rows;
  if(u.role === "doctor"){
    [rows] = await pool.query(`SELECT a.id,a.appt_date,a.status,p.name AS patient_name,d.name AS doctor_name,a.reason
      FROM appointments a JOIN users p ON p.id=a.patient_id JOIN users d ON d.id=a.doctor_id
      WHERE a.doctor_id=? ORDER BY a.appt_date DESC`, [u.id]);
  } else if(u.role === "patient"){
    [rows] = await pool.query(`SELECT a.id,a.appt_date,a.status,d.name AS doctor_name,a.reason
      FROM appointments a JOIN users d ON d.id=a.doctor_id
      WHERE a.patient_id=? ORDER BY a.appt_date DESC`, [u.id]);
  } else {
    [rows] = await pool.query(`SELECT a.id,a.appt_date,a.status,p.name AS patient_name,d.name AS doctor_name,a.reason
      FROM appointments a JOIN users p ON p.id=a.patient_id JOIN users d ON d.id=a.doctor_id
      ORDER BY a.appt_date DESC`);
  }
  res.json(rows);
});

router.post("/", requireAuth, async (req,res)=>{
  const { doctor_id, appt_date, reason } = req.body;
  if(!doctor_id || !appt_date) return res.status(400).json({error:"doctor_id and appt_date required"});
  try{
    const [r] = await pool.query("INSERT INTO appointments (patient_id, doctor_id, appt_date, reason) VALUES (?,?,?,?)",[req.user.id, doctor_id, appt_date, reason||null]);
    res.json({ id: r.insertId });
  }catch(e){
    if(e.code === "ER_DUP_ENTRY") return res.status(409).json({error:"Slot not available"});
    res.status(500).json({error:"Failed to book"});
  }
});

router.patch("/:id/status", requireAuth, async (req,res)=>{
  const { status } = req.body;
  if(!['scheduled','completed','cancelled'].includes(status)) return res.status(400).json({error:"bad status"});
  await pool.query("UPDATE appointments SET status=? WHERE id=?", [status, req.params.id]);
  res.json({ ok:true });
});

export default router;
