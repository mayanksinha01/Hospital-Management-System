import express from "express";
const router = express.Router();

// Employee routes - limited actions
router.get("/tasks", (req, res) => {
  res.json([
    { id: 1, task: "Assist Dr. Sharma in OPD" },
    { id: 2, task: "Update patient discharge summary" },
    { id: 3, task: "Organize weekly staff meeting" }
  ]);
});

export default router;
