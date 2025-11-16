import { Router } from "express";
import { pool } from "../db/connect.js";
import { requireAuth } from "./auth.js";
const router = Router();

router.get("/", requireAuth, async (req,res)=>{
  const [rows] = await pool.query("SELECT id, name, email, address, gender FROM patients_view ORDER BY name");
  res.json(rows);
});

router.post("/", requireAuth, async (req,res)=>{
  const { name, email, address, gender, password } = req.body;
  if(!name || !email || !password) return res.status(400).json({error:"name, email, password required"});
  const conn = await pool.getConnection();
  try{
    await conn.beginTransaction();
    const [u] = await conn.query("INSERT INTO users (name,email,password_hash,role) VALUES (?,?,SHA2(?,256),'patient')",[name,email,password]);
    const uid = u.insertId;
    await conn.query("INSERT INTO patients (id, address, gender) VALUES (?,?,?)",[uid,address||null,gender||'Other']);
    await conn.commit();
    res.json({ id: uid });
  }catch(e){
    await conn.rollback();
    res.status(500).json({error:"Failed to create patient"});
  } finally {
    conn.release();
  }
});

export default router;
