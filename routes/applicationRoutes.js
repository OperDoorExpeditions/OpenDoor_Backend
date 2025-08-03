import express from "express";
import { applyJob, listApplications, updateApplicationStatus } from "../controllers/applicationController.js";
import upload from "../middleware/uploadResume.js";

const router = express.Router();

// User: Apply for a job with resume upload
router.post("/", upload.single('resume'), applyJob);

// Admin
router.get("/admin/all", listApplications);
router.patch("/:id/status", updateApplicationStatus);

export default router; 