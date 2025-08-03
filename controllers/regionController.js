const Region = require("../modal/regionModel");

// Create Region
exports.createRegion = async (req, res) => {
  try {
    const { name } = req.body;
    const region = new Region({ name });
    await region.save();
    res.status(201).json({ message: "Region created successfully", region });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get All Regions
exports.getRegions = async (req, res) => {
  try {
    const regions = await Region.find();
    res.json(regions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
