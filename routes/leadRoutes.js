// routes/leadRoutes.js
import express from "express";
import { createLead, getAllLeads, deleteLead } from "../controllers/leadController.js";

const router = express.Router();

router.post("/create", createLead);
router.get("/", getAllLeads);

// Delete a lead
router.delete("/:id", deleteLead);

export default router;
