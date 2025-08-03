import express from "express";
import {
  createJob,
  getJobById,
  updateJob,
  deleteJob,
  listJobs,
  adminListJobs
} from "../controllers/jobController.js";

const router = express.Router();

// Public
router.get("/", listJobs);
router.get("/:id", getJobById);

// Admin
router.post("/", createJob);
router.put("/:id", updateJob);
router.delete("/:id", deleteJob);
router.get("/admin/all", adminListJobs);

export default router; 