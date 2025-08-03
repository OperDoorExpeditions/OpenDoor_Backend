const Inquiry = require('../modal/Inquiry');

// 📌 Create Inquiry
exports.createInquiry = async (req, res) => {
  try {
    const { firstName, lastName, email, mobileNo, packageId, numOfTravellers, remark } = req.body;

    const newInquiry = new Inquiry({ firstName, lastName, email, mobileNo, packageId, numOfTravellers, remark });
    await newInquiry.save();

    res.status(201).json({ message: 'Inquiry submitted successfully', inquiry: newInquiry });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 📌 Get All Inquiries
exports.getAllInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find().populate('packageId');
    res.json({ inquiries });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 📌 Get Single Inquiry by ID
exports.getInquiryById = async (req, res) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id).populate('packageId');
    if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });

    res.json({ inquiry });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 📌 Update Inquiry (Adding Remarks)
exports.updateInquiry = async (req, res) => {
  try {
    const { remark } = req.body;
    const inquiry = await Inquiry.findById(req.params.id);
    
    if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });

    inquiry.remark = remark;
    await inquiry.save();

    res.json({ message: 'Inquiry updated successfully', inquiry });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 📌 Delete Inquiry
exports.deleteInquiry = async (req, res) => {
  try {
    await Inquiry.findByIdAndDelete(req.params.id);
    res.json({ message: 'Inquiry deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
