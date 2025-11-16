import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import authRouter from "./routes/auth.js";
import singleDoctorRouter from "./routes/doctor.js";
import doctorsRouter from "./routes/doctors.js";
import singlePatientRouter from "./routes/patient.js";
import patientsRouter from "./routes/patients.js";
import appointmentsRouter from "./routes/appointments.js";
import employeeRouter from "./routes/employee.js";
import adminRouter from "./routes/admin.js";
import statsRouter from "./routes/stats.js";
import signupRoutes from "./routes/signup.js";



dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.get("/health", async (req,res)=>{
  try{ const [[v]] = await pool.query("SELECT 1 as ok"); res.json({ ok: v.ok===1 }); }
  catch{ res.status(500).json({ ok:false }); }
});

app.use("/api/auth", authRouter);
app.use("/api/doctor", singleDoctorRouter);
app.use("/api/doctors", doctorsRouter);
app.use("/api/patient", singlePatientRouter);
app.use("/api/patients", patientsRouter);
app.use("/api/appointments", appointmentsRouter);
app.use("/api/employees", employeeRouter);
app.use("/api/admin", adminRouter);
app.use("/api/stats", statsRouter);
app.use("/api/signup", signupRoutes);



app.use(express.static(path.join(__dirname,"public")));
app.get("*", (req,res)=> res.sendFile(path.join(__dirname,"public","index.html")));

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log(`🚀 Netaji Hospital running at http://localhost:${PORT}`));
