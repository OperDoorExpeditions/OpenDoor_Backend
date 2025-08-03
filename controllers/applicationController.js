import Application from "../models/Application.js";

export const applyJob = async (req, res) => {
  try {
    const { job, name, email, phone, coverLetter } = req.body;
    let resumeUrl = null;
    if (req.file && req.file.path) {
      resumeUrl = req.file.path;
      console.log("Uploaded file info:", req.file);
    } else {
      console.log("No file uploaded or file path missing.", req.file);
    }

    const application = new Application({
      job,
      name,
      email,
      phone,
      coverLetter,
      resumeUrl,
    });

    await application.save();
    res.status(201).json({ success: true, data: application });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Admin: List all applications
export const listApplications = async (req, res) => {
  try {
    const applications = await Application.find().populate('job');
    res.json({ success: true, data: applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Admin: Update application status
export const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!application) return res.status(404).json({ success: false, message: "Application not found" });
    res.json({ success: true, data: application });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}; 