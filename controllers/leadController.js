// controllers/leadController.js
import Lead from "../models/leadModel.js";
import { getSocketIo } from "../utils/socketInstance.js";

export const createLead = async (req, res) => {
  try {
    console.log("📥 Incoming request to createLead");
    console.log("📝 Request Body:", req.body);

    // Directly create lead with all incoming data
    const newLead = await Lead.create(req.body);

    console.log("🎉 Lead successfully created in database");
    console.log("📦 Lead Data:", newLead);

    // Emit socket event for new lead
    getSocketIo().emit('newLead', newLead);

    return res.status(201).json({
      message: "✅ Lead created successfully",
      lead: newLead
    });

  } catch (error) {
    console.error("❌ Error occurred while creating lead:", error.message);
    console.error("🛠️ Full Error:", error);
    return res.status(500).json({
      message: "❌ Server error, please try again later"
    });
  }
};

export const getAllLeads = async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 }).lean();
    res.status(200).json(leads);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch leads" });
  }
};

// Delete a lead
export const deleteLead = async (req, res) => {
  try {
    const { id } = req.params;

    console.log("📥 Attempting to delete lead:", id);

    // Check if lead exists
    const lead = await Lead.findById(id);
    if (!lead) {
      console.log("❌ Lead not found:", id);
      return res.status(404).json({
        success: false,
        message: "Lead not found"
      });
    }

    // Delete the lead
    await Lead.findByIdAndDelete(id);

    // Emit socket event for lead deletion
    getSocketIo().emit('leadDeleted', id);

    console.log("✅ Lead successfully deleted:", id);
    return res.status(200).json({
      success: true,
      message: "Lead deleted successfully"
    });

  } catch (error) {
    console.error("❌ Error deleting lead:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete lead",
      error: error.message
    });
  }
};
